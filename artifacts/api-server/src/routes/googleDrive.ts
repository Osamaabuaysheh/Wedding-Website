// Google Drive integration via @replit/connectors-sdk
// Uploads guest photos to a "Wedding Photos" folder in the connected Google Drive account.
import { Router, type IRouter, type Request, type Response } from "express";
import multer from "multer";
import { ReplitConnectors } from "@replit/connectors-sdk";

const router: IRouter = Router();
const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 20 * 1024 * 1024 },
});

let cachedFolderId: string | null = null;

async function driveRequest(
  path: string,
  options: { method: string; headers?: Record<string, string>; body?: BodyInit }
) {
  const connectors = new ReplitConnectors();
  const res = await connectors.proxy("google-drive", path, options as Parameters<typeof connectors.proxy>[2]);
  if (!res.ok) {
    const text = await res.text().catch(() => "(unreadable)");
    throw new Error(`Drive API ${options.method} ${path} → ${res.status}: ${text.slice(0, 400)}`);
  }
  return res;
}

async function getOrCreateWeddingFolder(): Promise<string> {
  if (cachedFolderId) return cachedFolderId;

  const searchRes = await driveRequest(
    `/drive/v3/files?q=${encodeURIComponent(
      "name='Wedding Photos' and mimeType='application/vnd.google-apps.folder' and trashed=false"
    )}&fields=files(id,name)`,
    { method: "GET" }
  );
  const searchData = (await searchRes.json()) as { files: { id: string }[] };

  if (searchData.files && searchData.files.length > 0) {
    cachedFolderId = searchData.files[0].id;
    return cachedFolderId!;
  }

  const createRes = await driveRequest("/drive/v3/files", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      name: "Wedding Photos",
      mimeType: "application/vnd.google-apps.folder",
    }),
  });
  const folder = (await createRes.json()) as { id: string };
  cachedFolderId = folder.id;
  return cachedFolderId!;
}

/**
 * POST /google-drive/upload
 * Accepts a photo (multipart/form-data field "photo") and optional uploaderName.
 * Step 1: Create file metadata in Drive.
 * Step 2: Upload binary content via simple media upload.
 * Step 3: Share publicly so thumbnails load for all guests.
 */
router.post(
  "/google-drive/upload",
  upload.single("photo"),
  async (req: Request, res: Response) => {
    if (!req.file) {
      res.status(400).json({ error: "No file provided" });
      return;
    }

    try {
      const folderId = await getOrCreateWeddingFolder();
      const uploaderName = (req.body.uploaderName as string | undefined) || "";
      const fileName = req.file.originalname || `photo_${Date.now()}.jpg`;

      // Step 1: Create file metadata (no content yet)
      const metaRes = await driveRequest("/drive/v3/files?fields=id,name", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: fileName,
          description: uploaderName,
          parents: [folderId],
          mimeType: req.file.mimetype,
        }),
      });
      const fileMeta = (await metaRes.json()) as { id: string; name: string };

      // Step 2: Upload binary content via simple media upload
      const uploadRes = await driveRequest(
        `/upload/drive/v3/files/${fileMeta.id}?uploadType=media&fields=id,name,description`,
        {
          method: "PATCH",
          headers: { "Content-Type": req.file.mimetype },
          body: req.file.buffer as unknown as BodyInit,
        }
      );
      const fileData = (await uploadRes.json()) as { id: string; name: string; description: string };

      // Step 3: Make publicly viewable so thumbnails work
      await driveRequest(`/drive/v3/files/${fileData.id}/permissions`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ role: "reader", type: "anyone" }),
      });

      res.status(201).json({
        id: fileData.id,
        uploaderName: uploaderName || null,
        thumbnailUrl: `https://drive.google.com/thumbnail?id=${fileData.id}&sz=w800`,
      });
    } catch (error) {
      req.log.error({ err: error }, "Google Drive upload error");
      res.status(500).json({ error: "Upload failed. Please try again." });
    }
  }
);

/**
 * GET /google-drive/photos
 * Lists all photos in the "Wedding Photos" folder, newest first.
 */
router.get("/google-drive/photos", async (req: Request, res: Response) => {
  try {
    const folderId = await getOrCreateWeddingFolder();

    const listRes = await driveRequest(
      `/drive/v3/files?q=${encodeURIComponent(
        `'${folderId}' in parents and trashed=false`
      )}&fields=files(id,name,description,createdTime)&orderBy=createdTime%20desc`,
      { method: "GET" }
    );
    const data = (await listRes.json()) as {
      files: { id: string; name: string; description: string; createdTime: string }[];
    };

    const photos = (data.files || []).map((f) => ({
      id: f.id,
      uploaderName: f.description || null,
      thumbnailUrl: `https://drive.google.com/thumbnail?id=${f.id}&sz=w800`,
      createdAt: f.createdTime,
    }));

    res.json(photos);
  } catch (error) {
    req.log.error({ err: error }, "Google Drive list error");
    res.status(500).json({ error: "Failed to list photos" });
  }
});

export default router;
