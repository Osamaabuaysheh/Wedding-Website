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

async function getOrCreateWeddingFolder(): Promise<string> {
  if (cachedFolderId) return cachedFolderId;

  const connectors = new ReplitConnectors();
  const searchRes = await connectors.proxy(
    "google-drive",
    `/drive/v3/files?q=${encodeURIComponent("name='Wedding Photos' and mimeType='application/vnd.google-apps.folder' and trashed=false")}&fields=files(id,name)`,
    { method: "GET" }
  );
  const searchData = (await searchRes.json()) as { files: { id: string }[] };

  if (searchData.files && searchData.files.length > 0) {
    cachedFolderId = searchData.files[0].id;
    return cachedFolderId!;
  }

  const createRes = await connectors.proxy("google-drive", "/drive/v3/files", {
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
 * Uploads to "Wedding Photos" folder in Google Drive and returns the file ID + thumbnail URL.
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
      const connectors = new ReplitConnectors();
      const folderId = await getOrCreateWeddingFolder();
      const uploaderName = (req.body.uploaderName as string | undefined) || "";

      const boundary = `WeddingBoundary${Date.now()}`;
      const metadata = JSON.stringify({
        name: req.file.originalname || `photo_${Date.now()}.jpg`,
        description: uploaderName,
        parents: [folderId],
      });
      const base64Data = req.file.buffer.toString("base64");

      const bodyStr = [
        `--${boundary}`,
        "Content-Type: application/json; charset=UTF-8",
        "",
        metadata,
        `--${boundary}`,
        `Content-Type: ${req.file.mimetype}`,
        "Content-Transfer-Encoding: base64",
        "",
        base64Data,
        `--${boundary}--`,
      ].join("\r\n");

      const uploadRes = await connectors.proxy(
        "google-drive",
        "/upload/drive/v3/files?uploadType=multipart&fields=id,name,description",
        {
          method: "POST",
          headers: {
            "Content-Type": `multipart/related; boundary=${boundary}`,
          },
          body: bodyStr,
        }
      );

      const fileData = (await uploadRes.json()) as {
        id: string;
        name: string;
        description: string;
      };

      // Make the file publicly viewable
      await connectors.proxy(
        "google-drive",
        `/drive/v3/files/${fileData.id}/permissions`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ role: "reader", type: "anyone" }),
        }
      );

      res.status(201).json({
        id: fileData.id,
        uploaderName: fileData.description || null,
        thumbnailUrl: `https://drive.google.com/thumbnail?id=${fileData.id}&sz=w800`,
      });
    } catch (error) {
      req.log.error({ err: error }, "Google Drive upload error");
      res.status(500).json({ error: "Upload failed" });
    }
  }
);

/**
 * GET /google-drive/photos
 * Lists all photos in the "Wedding Photos" folder.
 */
router.get("/google-drive/photos", async (req: Request, res: Response) => {
  try {
    const connectors = new ReplitConnectors();
    const folderId = await getOrCreateWeddingFolder();

    const listRes = await connectors.proxy(
      "google-drive",
      `/drive/v3/files?q=${encodeURIComponent(`'${folderId}' in parents and trashed=false`)}&fields=files(id,name,description,createdTime)&orderBy=createdTime%20desc`,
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
