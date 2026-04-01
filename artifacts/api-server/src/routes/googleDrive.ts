// Google Drive integration via @replit/connectors-sdk
// Uses resumable uploads so large files go directly from the browser to Google Drive,
// bypassing the connector proxy's body size limit.
import { Router, type IRouter, type Request, type Response } from "express";
import { ReplitConnectors } from "@replit/connectors-sdk";

const router: IRouter = Router();

let cachedFolderId: string | null = null;

async function driveJson<T>(
  path: string,
  options: { method: string; headers?: Record<string, string>; body?: string }
): Promise<{ res: globalThis.Response; data: T }> {
  const connectors = new ReplitConnectors();
  const res = await connectors.proxy("google-drive", path, options as Parameters<typeof connectors.proxy>[2]);
  if (!res.ok) {
    const text = await res.text().catch(() => "(unreadable)");
    throw new Error(`Drive ${options.method} ${path} → ${res.status}: ${text.slice(0, 300)}`);
  }
  const data = (await res.json()) as T;
  return { res, data };
}

async function driveRaw(
  path: string,
  options: { method: string; headers?: Record<string, string>; body?: string }
): Promise<globalThis.Response> {
  const connectors = new ReplitConnectors();
  const res = await connectors.proxy("google-drive", path, options as Parameters<typeof connectors.proxy>[2]);
  if (!res.ok) {
    const text = await res.text().catch(() => "(unreadable)");
    throw new Error(`Drive ${options.method} ${path} → ${res.status}: ${text.slice(0, 300)}`);
  }
  return res;
}

async function getOrCreateWeddingFolder(): Promise<string> {
  if (cachedFolderId) return cachedFolderId;

  const { data: searchData } = await driveJson<{ files: { id: string }[] }>(
    `/drive/v3/files?q=${encodeURIComponent(
      "name='Wedding Photos' and mimeType='application/vnd.google-apps.folder' and trashed=false"
    )}&fields=files(id,name)`,
    { method: "GET" }
  );

  if (searchData.files && searchData.files.length > 0) {
    cachedFolderId = searchData.files[0].id;
    return cachedFolderId!;
  }

  const { data: folder } = await driveJson<{ id: string }>("/drive/v3/files", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      name: "Wedding Photos",
      mimeType: "application/vnd.google-apps.folder",
    }),
  });
  cachedFolderId = folder.id;
  return cachedFolderId!;
}

/**
 * POST /google-drive/request-upload
 * Initiates a Google Drive resumable upload session.
 * Returns an uploadUrl the frontend can PUT the file to directly (no auth needed on that URL).
 * Body: { fileName, contentType, contentLength, uploaderName? }
 */
router.post("/google-drive/request-upload", async (req: Request, res: Response) => {
  const { fileName, contentType, contentLength, uploaderName } = req.body as {
    fileName: string;
    contentType: string;
    contentLength: number;
    uploaderName?: string;
  };

  if (!fileName || !contentType) {
    res.status(400).json({ error: "fileName and contentType are required" });
    return;
  }

  try {
    const folderId = await getOrCreateWeddingFolder();

    const connectors = new ReplitConnectors();
    const initiateRes = await connectors.proxy(
      "google-drive",
      "/upload/drive/v3/files?uploadType=resumable&fields=id,name",
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "X-Upload-Content-Type": contentType,
          ...(contentLength ? { "X-Upload-Content-Length": String(contentLength) } : {}),
        },
        body: JSON.stringify({
          name: fileName,
          description: uploaderName || "",
          parents: [folderId],
          mimeType: contentType,
        }),
      } as Parameters<typeof connectors.proxy>[2]
    );

    if (!initiateRes.ok) {
      const text = await initiateRes.text().catch(() => "");
      throw new Error(`Resumable init failed ${initiateRes.status}: ${text.slice(0, 200)}`);
    }

    const uploadUrl = initiateRes.headers.get("location");
    if (!uploadUrl) throw new Error("Drive did not return an upload URL");

    res.json({ uploadUrl });
  } catch (error) {
    req.log.error({ err: error }, "Google Drive request-upload error");
    res.status(500).json({ error: "Could not start upload" });
  }
});

/**
 * POST /google-drive/complete-upload
 * Called after the frontend finishes uploading the file directly to Google.
 * Sets the file to publicly readable and returns the thumbnail URL.
 * Body: { fileId, uploaderName? }
 */
router.post("/google-drive/complete-upload", async (req: Request, res: Response) => {
  const { fileId, uploaderName } = req.body as { fileId: string; uploaderName?: string };

  if (!fileId) {
    res.status(400).json({ error: "fileId is required" });
    return;
  }

  try {
    await driveRaw(`/drive/v3/files/${fileId}/permissions`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ role: "reader", type: "anyone" }),
    });

    res.json({
      id: fileId,
      uploaderName: uploaderName || null,
      thumbnailUrl: `https://drive.google.com/thumbnail?id=${fileId}&sz=w800`,
    });
  } catch (error) {
    req.log.error({ err: error }, "Google Drive complete-upload error");
    res.status(500).json({ error: "Could not finalize upload" });
  }
});

/**
 * GET /google-drive/photos
 * Lists all photos in the "Wedding Photos" folder, newest first.
 */
router.get("/google-drive/photos", async (req: Request, res: Response) => {
  try {
    const folderId = await getOrCreateWeddingFolder();

    const { data } = await driveJson<{
      files: { id: string; name: string; description: string; createdTime: string }[];
    }>(
      `/drive/v3/files?q=${encodeURIComponent(
        `'${folderId}' in parents and trashed=false`
      )}&fields=files(id,name,description,createdTime)&orderBy=createdTime%20desc`,
      { method: "GET" }
    );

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
