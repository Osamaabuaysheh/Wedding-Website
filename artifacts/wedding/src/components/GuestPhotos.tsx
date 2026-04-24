import { useState, useRef, useCallback, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Camera, Upload, X, CheckCircle, ImageIcon } from "lucide-react";

interface PreviewFile {
  file: File;
  previewUrl: string;
}

function usePhotoCount() {
  const [count, setCount] = useState<number | null>(null);

  const refresh = useCallback(async () => {
    try {
      const res = await fetch("/api/google-drive/photos/count");
      if (res.ok) {
        const data = await res.json() as { count: number };
        setCount(data.count);
      }
    } catch (e) {
      console.error("Failed to load count", e);
    }
  }, []);

  useEffect(() => { refresh(); }, [refresh]);

  return { count, loading: count === null, refresh };
}

async function uploadFileToDrive(
  file: File,
  uploaderName: string,
  onProgress: (pct: number) => void
): Promise<void> {
  // Step 1: Request a pre-authorized upload URL from our server
  const initRes = await fetch("/api/google-drive/request-upload", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      fileName: file.name,
      contentType: file.type || "image/jpeg",
      contentLength: file.size,
      uploaderName,
    }),
  });
  if (!initRes.ok) throw new Error("Could not start upload");
  const { uploadUrl } = await initRes.json() as { uploadUrl: string };

  onProgress(20);

  // Step 2: PUT file directly to Google Drive (bypasses our server — no size limits)
  // Content-Range tells Google this single request contains the entire file
  const uploadRes = await fetch(uploadUrl, {
    method: "PUT",
    headers: {
      "Content-Type": file.type || "image/jpeg",
      "Content-Range": `bytes 0-${file.size - 1}/${file.size}`,
    },
    body: file,
  });
  if (!uploadRes.ok) {
    const errText = await uploadRes.text().catch(() => "");
    throw new Error(`Upload PUT to Google failed: ${uploadRes.status} ${errText.slice(0, 200)}`);
  }
  const fileData = await uploadRes.json() as { id: string };

  onProgress(80);

  // Step 3: Tell our server the upload is done.
  // The file stays private to the wedding Google Drive — guests don't see each other's photos.
  // Note: uploaderName is passed during init (saved as Drive file description) for the couple to see later.
  void uploaderName;
  const completeRes = await fetch("/api/google-drive/complete-upload", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ fileId: fileData.id }),
  });
  if (!completeRes.ok) throw new Error("Could not finalize upload");

  onProgress(100);
}

export function GuestPhotos() {
  const [uploaderName, setUploaderName] = useState("");
  const [previews, setPreviews] = useState<PreviewFile[]>([]);
  const [isUploading, setIsUploading] = useState(false);
  const [progress, setProgress] = useState(0);
  const [successCount, setSuccessCount] = useState(0);
  const [isSuccess, setIsSuccess] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const { count, loading, refresh } = usePhotoCount();

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files ?? []);
    const imagePreviews = files
      .filter((f) => f.type.startsWith("image/"))
      .map((file) => ({ file, previewUrl: URL.createObjectURL(file) }));
    setPreviews((prev) => [...prev, ...imagePreviews]);
    if (fileInputRef.current) fileInputRef.current.value = "";
  };

  const removePreview = (index: number) => {
    setPreviews((prev) => {
      URL.revokeObjectURL(prev[index].previewUrl);
      return prev.filter((_, i) => i !== index);
    });
  };

  const handleUpload = async () => {
    if (previews.length === 0) return;
    setIsUploading(true);
    setProgress(0);
    setErrorMsg(null);
    let count = 0;

    for (let i = 0; i < previews.length; i++) {
      const baseProgress = Math.round((i / previews.length) * 100);
      try {
        await uploadFileToDrive(
          previews[i].file,
          uploaderName.trim(),
          (pct) => setProgress(baseProgress + Math.round(pct / previews.length))
        );
        count++;
      } catch (e) {
        console.error("Upload failed for file", previews[i].file.name, e);
        setErrorMsg("One or more photos failed to upload. Please try again.");
      }
    }

    previews.forEach((p) => URL.revokeObjectURL(p.previewUrl));
    setPreviews([]);
    setIsUploading(false);

    if (count > 0) {
      setSuccessCount(count);
      setIsSuccess(true);
      await refresh();
      setTimeout(() => setIsSuccess(false), 5000);
    }
  };

  return (
    <section id="share" className="pt-20 pb-24 px-6 md:px-12 bg-background min-h-[100dvh]">
      <div className="max-w-5xl mx-auto">
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="text-center mb-12"
        >
          <h2 className="text-4xl md:text-5xl font-serif text-primary mb-3 tracking-wide">Share Your Moments</h2>
          <p className="text-muted-foreground font-sans max-w-sm mx-auto text-sm leading-relaxed">
            Upload a photo and it'll appear in our shared wedding gallery — saved to our Drive.
          </p>
          <div className="w-10 h-[1px] bg-primary/40 mx-auto mt-5" />
        </motion.div>

        {/* Upload Card */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.1 }}
          className="bg-card border border-card-border rounded-2xl p-8 shadow-sm mb-12 max-w-xl mx-auto"
        >
          <AnimatePresence mode="wait">
            {isSuccess ? (
              <motion.div
                key="success"
                initial={{ opacity: 0, scale: 0.92 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0 }}
                className="flex flex-col items-center text-center py-6 gap-4"
              >
                <CheckCircle className="w-14 h-14 text-primary" strokeWidth={1.5} />
                <h3 className="text-2xl font-serif text-primary">
                  {successCount === 1 ? "Photo shared!" : `${successCount} photos shared!`}
                </h3>
                <p className="text-muted-foreground text-sm">Saved to the wedding Google Drive.</p>
              </motion.div>
            ) : (
              <motion.div key="form" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
                <div className="mb-5">
                  <label className="text-[10px] uppercase tracking-widest text-muted-foreground block mb-2">
                    Your Name (optional)
                  </label>
                  <input
                    data-testid="input-uploader-name"
                    type="text"
                    placeholder="e.g. Sarah & Tom"
                    value={uploaderName}
                    onChange={(e) => setUploaderName(e.target.value)}
                    className="w-full border border-border rounded-xl px-4 py-3 text-sm bg-background focus:outline-none focus:ring-2 focus:ring-primary/30 placeholder:text-muted-foreground/40"
                  />
                </div>

                <div
                  data-testid="photo-dropzone"
                  onClick={() => fileInputRef.current?.click()}
                  className="border-2 border-dashed border-primary/20 rounded-xl p-10 text-center cursor-pointer hover:border-primary/40 hover:bg-secondary/40 transition-all duration-300"
                >
                  <Camera className="w-9 h-9 text-primary/40 mx-auto mb-3" strokeWidth={1.5} />
                  <p className="text-sm text-muted-foreground">Tap to select photos</p>
                  <p className="text-xs text-muted-foreground/50 mt-1">JPG, PNG, HEIC supported</p>
                </div>
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/*"
                  multiple
                  className="hidden"
                  onChange={handleFileSelect}
                  data-testid="input-photo-file"
                />

                {previews.length > 0 && (
                  <div className="mt-4 grid grid-cols-3 gap-3">
                    {previews.map((p, i) => (
                      <div key={i} className="relative group rounded-xl overflow-hidden aspect-square bg-secondary">
                        <img src={p.previewUrl} alt="preview" className="w-full h-full object-cover" />
                        <button
                          onClick={() => removePreview(i)}
                          className="absolute top-1 right-1 w-6 h-6 bg-foreground/60 rounded-full flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity"
                        >
                          <X className="w-3 h-3 text-background" />
                        </button>
                      </div>
                    ))}
                  </div>
                )}

                {isUploading && (
                  <div className="mt-5">
                    <div className="h-1 w-full bg-secondary rounded-full overflow-hidden">
                      <motion.div
                        className="h-full bg-primary rounded-full"
                        animate={{ width: `${progress}%` }}
                        transition={{ duration: 0.3 }}
                      />
                    </div>
                    <p className="text-xs text-muted-foreground text-center mt-2">
                      Uploading to Google Drive…
                    </p>
                  </div>
                )}

                {errorMsg && (
                  <p className="mt-3 text-xs text-red-500 text-center">{errorMsg}</p>
                )}

                <button
                  data-testid="button-upload-photos"
                  onClick={handleUpload}
                  disabled={previews.length === 0 || isUploading}
                  className="mt-5 w-full bg-primary text-primary-foreground py-3 rounded-xl font-sans text-xs tracking-wider uppercase flex items-center justify-center gap-2 disabled:opacity-40 hover:opacity-90 transition-opacity"
                >
                  <Upload className="w-4 h-4" />
                  {isUploading
                    ? "Uploading…"
                    : previews.length === 0
                    ? "Select Photos First"
                    : `Share ${previews.length} ${previews.length === 1 ? "Photo" : "Photos"}`}
                </button>
              </motion.div>
            )}
          </AnimatePresence>
        </motion.div>

        {/* Counter — keeps photos private, just shows total shared */}
        {!loading && (
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.2 }}
            className="text-center mt-4"
          >
            <div className="inline-flex items-center gap-3 px-6 py-4 bg-card border border-card-border rounded-2xl shadow-sm">
              <ImageIcon className="w-5 h-5 text-primary/60" strokeWidth={1.5} />
              <p className="text-sm font-sans text-muted-foreground" data-testid="text-photo-counter">
                {count === 0 ? (
                  <>Be the first to share a memory</>
                ) : (
                  <>
                    <span className="font-serif text-xl text-primary mr-2">{count}</span>
                    {count === 1 ? "photo" : "photos"} shared so far
                  </>
                )}
              </p>
            </div>
          </motion.div>
        )}
      </div>
    </section>
  );
}
