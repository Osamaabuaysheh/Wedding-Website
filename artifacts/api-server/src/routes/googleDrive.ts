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

    // Pass the browser's Origin so Google enables CORS for the PUT request
    // that the browser will make directly to the upload URL.
    let browserOrigin = (req.headers.origin as string) || "";
    if (!browserOrigin && req.headers.referer) {
      try { browserOrigin = new URL(req.headers.referer as string).origin; } catch { /* ignore */ }
    }
    if (!browserOrigin && req.headers.host) {
      const proto = (req.headers["x-forwarded-proto"] as string)?.split(",")[0] || "https";
      browserOrigin = `${proto}://${req.headers.host}`;
    }

    const connectors = new ReplitConnectors();
    const initiateRes = await connectors.proxy(
      "google-drive",
      "/upload/drive/v3/files?uploadType=resumable&fields=id,name",
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "X-Upload-Content-Type": contentType,
          Origin: browserOrigin,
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
 * Files stay private to the connected Google account — only Osama & Maria can view them in Drive.
 * Body: { fileId }
 */
router.post("/google-drive/complete-upload", async (req: Request, res: Response) => {
  const { fileId } = req.body as { fileId: string };

  if (!fileId) {
    res.status(400).json({ error: "fileId is required" });
    return;
  }

  // No public permission is granted — file remains private inside the wedding Drive folder.
  res.json({ id: fileId, ok: true });
});

/**
 * GET /google-drive/photos/count
 * Returns ONLY the count of photos in the wedding folder.
 * No file IDs, names, or URLs are exposed publicly.
 */
router.get("/google-drive/photos/count", async (req: Request, res: Response) => {
  try {
    const folderId = await getOrCreateWeddingFolder();

    const { data } = await driveJson<{ files: { id: string }[] }>(
      `/drive/v3/files?q=${encodeURIComponent(
        `'${folderId}' in parents and trashed=false`
      )}&fields=files(id)&pageSize=1000`,
      { method: "GET" }
    );

    res.json({ count: (data.files || []).length });
  } catch (error) {
    req.log.error({ err: error }, "Google Drive count error");
    res.status(500).json({ error: "Failed to load count" });
  }
});

export default router;
