import { useState, useRef, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Camera, Upload, X, CheckCircle, ImageIcon } from "lucide-react";
import { useListGuestPhotos, useCreateGuestPhoto, getListGuestPhotosQueryKey } from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";

function useUpload(opts: { onError?: (e: Error) => void } = {}) {
  const [isUploading, setIsUploading] = useState(false);
  const [progress, setProgress] = useState(0);

  const uploadFile = useCallback(async (file: File): Promise<{ objectPath: string } | null> => {
    setIsUploading(true);
    setProgress(10);
    try {
      const urlRes = await fetch("/api/storage/uploads/request-url", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: file.name, size: file.size, contentType: file.type || "application/octet-stream" }),
      });
      if (!urlRes.ok) throw new Error("Failed to get upload URL");
      const { uploadURL, objectPath } = await urlRes.json();

      setProgress(40);
      const putRes = await fetch(uploadURL, {
        method: "PUT",
        body: file,
        headers: { "Content-Type": file.type || "application/octet-stream" },
      });
      if (!putRes.ok) throw new Error("Failed to upload file");

      setProgress(100);
      return { objectPath };
    } catch (err) {
      const e = err instanceof Error ? err : new Error("Upload failed");
      opts.onError?.(e);
      return null;
    } finally {
      setIsUploading(false);
    }
  }, []);

  return { uploadFile, isUploading, progress };
}

interface PreviewFile {
  file: File;
  previewUrl: string;
}

export function GuestPhotos() {
  const queryClient = useQueryClient();
  const [uploaderName, setUploaderName] = useState("");
  const [previews, setPreviews] = useState<PreviewFile[]>([]);
  const [successCount, setSuccessCount] = useState(0);
  const [isSuccess, setIsSuccess] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const { data: photos = [] } = useListGuestPhotos();
  const createGuestPhoto = useCreateGuestPhoto();
  const { uploadFile, isUploading, progress } = useUpload();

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
    let count = 0;
    for (const { file } of previews) {
      const result = await uploadFile(file);
      if (result) {
        await createGuestPhoto.mutateAsync({
          data: {
            uploaderName: uploaderName.trim() || undefined,
            objectPath: result.objectPath,
          },
        });
        count++;
      }
    }
    await queryClient.invalidateQueries({ queryKey: getListGuestPhotosQueryKey() });
    setPreviews((prev) => { prev.forEach((p) => URL.revokeObjectURL(p.previewUrl)); return []; });
    setSuccessCount(count);
    setIsSuccess(true);
    setTimeout(() => setIsSuccess(false), 5000);
  };

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: { opacity: 1, transition: { staggerChildren: 0.1 } },
  };

  const itemVariants = {
    hidden: { opacity: 0, scale: 0.9 },
    visible: { opacity: 1, scale: 1, transition: { duration: 0.5 } },
  };

  return (
    <section id="share" className="pt-20 pb-24 px-6 md:px-12 bg-background min-h-[100dvh]">
      <div className="max-w-5xl mx-auto">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-100px" }}
          transition={{ duration: 0.8 }}
          className="text-center mb-16"
        >
          <h2 className="text-4xl md:text-5xl font-serif text-primary mb-4 tracking-wide">Share Your Moments</h2>
          <p className="text-muted-foreground font-sans max-w-md mx-auto text-sm leading-relaxed">
            Captured a special moment? Share it with us and it will appear in our shared wedding gallery.
          </p>
          <div className="w-12 h-[1px] bg-primary/40 mx-auto mt-6"></div>
        </motion.div>

        {/* Upload Card */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.7 }}
          className="bg-card border border-card-border rounded-2xl p-8 shadow-sm mb-16 max-w-2xl mx-auto"
        >
          <AnimatePresence mode="wait">
            {isSuccess ? (
              <motion.div
                key="success"
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0 }}
                className="flex flex-col items-center text-center py-6 gap-4"
              >
                <CheckCircle className="w-14 h-14 text-primary" strokeWidth={1.5} />
                <h3 className="text-2xl font-serif text-primary">
                  {successCount === 1 ? "Photo shared!" : `${successCount} photos shared!`}
                </h3>
                <p className="text-muted-foreground text-sm">Thank you for contributing to our memories.</p>
              </motion.div>
            ) : (
              <motion.div key="form" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
                {/* Name input */}
                <div className="mb-6">
                  <label className="text-xs uppercase tracking-widest text-muted-foreground block mb-2">
                    Your Name (optional)
                  </label>
                  <input
                    data-testid="input-uploader-name"
                    type="text"
                    placeholder="e.g. Sarah & Tom"
                    value={uploaderName}
                    onChange={(e) => setUploaderName(e.target.value)}
                    className="w-full border border-border rounded-xl px-4 py-3 text-sm bg-background focus:outline-none focus:ring-2 focus:ring-primary/30 placeholder:text-muted-foreground/50"
                  />
                </div>

                {/* Drop zone */}
                <div
                  data-testid="photo-dropzone"
                  onClick={() => fileInputRef.current?.click()}
                  className="border-2 border-dashed border-primary/20 rounded-xl p-10 text-center cursor-pointer hover:border-primary/40 hover:bg-secondary/30 transition-all duration-300"
                >
                  <Camera className="w-10 h-10 text-primary/40 mx-auto mb-3" strokeWidth={1.5} />
                  <p className="text-sm text-muted-foreground">Tap to select photos</p>
                  <p className="text-xs text-muted-foreground/60 mt-1">JPG, PNG, HEIC supported</p>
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

                {/* Previews */}
                {previews.length > 0 && (
                  <div className="mt-5 grid grid-cols-3 gap-3">
                    {previews.map((p, i) => (
                      <div key={i} className="relative group rounded-xl overflow-hidden aspect-square bg-secondary">
                        <img src={p.previewUrl} alt="preview" className="w-full h-full object-cover" />
                        <button
                          data-testid={`button-remove-preview-${i}`}
                          onClick={() => removePreview(i)}
                          className="absolute top-1 right-1 w-6 h-6 bg-foreground/70 rounded-full flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity"
                        >
                          <X className="w-3 h-3 text-background" />
                        </button>
                      </div>
                    ))}
                  </div>
                )}

                {/* Progress bar */}
                {isUploading && (
                  <div className="mt-5">
                    <div className="h-1 w-full bg-secondary rounded-full overflow-hidden">
                      <motion.div
                        className="h-full bg-primary rounded-full"
                        animate={{ width: `${progress}%` }}
                        transition={{ duration: 0.3 }}
                      />
                    </div>
                    <p className="text-xs text-muted-foreground text-center mt-2">Uploading…</p>
                  </div>
                )}

                {/* Upload button */}
                <button
                  data-testid="button-upload-photos"
                  onClick={handleUpload}
                  disabled={previews.length === 0 || isUploading || createGuestPhoto.isPending}
                  className="mt-6 w-full bg-primary text-primary-foreground py-3 rounded-xl font-sans text-sm tracking-wider uppercase flex items-center justify-center gap-2 disabled:opacity-50 hover:opacity-90 transition-opacity"
                >
                  <Upload className="w-4 h-4" />
                  {isUploading || createGuestPhoto.isPending
                    ? "Uploading…"
                    : previews.length === 0
                    ? "Select Photos First"
                    : `Share ${previews.length} ${previews.length === 1 ? "Photo" : "Photos"}`}
                </button>
              </motion.div>
            )}
          </AnimatePresence>
        </motion.div>

        {/* Guest Photo Gallery */}
        {photos.length > 0 && (
          <motion.div
            variants={containerVariants}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, margin: "-50px" }}
          >
            <h3 className="text-2xl font-serif text-primary text-center mb-8 tracking-wide">From Our Guests</h3>
            <div className="columns-2 md:columns-3 gap-4 space-y-4">
              {photos.map((photo) => (
                <motion.div
                  key={photo.id}
                  variants={itemVariants}
                  className="break-inside-avoid rounded-xl overflow-hidden shadow-sm group relative mb-4"
                  data-testid={`guest-photo-${photo.id}`}
                >
                  <img
                    src={`/api/storage${photo.objectPath}`}
                    alt={photo.uploaderName ? `Photo by ${photo.uploaderName}` : "Guest photo"}
                    className="w-full object-cover transition-transform duration-500 group-hover:scale-105"
                    loading="lazy"
                  />
                  {photo.uploaderName && (
                    <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/50 to-transparent px-3 py-2 opacity-0 group-hover:opacity-100 transition-opacity">
                      <p className="text-white text-xs font-sans">{photo.uploaderName}</p>
                    </div>
                  )}
                </motion.div>
              ))}
            </div>
          </motion.div>
        )}

        {photos.length === 0 && (
          <div className="text-center py-8 text-muted-foreground">
            <ImageIcon className="w-10 h-10 mx-auto mb-3 opacity-30" strokeWidth={1} />
            <p className="text-sm">Be the first to share a photo!</p>
          </div>
        )}
      </div>
    </section>
  );
}
