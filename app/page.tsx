"use client";

import { useState, useRef, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  UploadCloud,
  FileImage,
  Download,
  RefreshCw,
  AlertCircle,
  CheckCircle2,
} from "lucide-react";

const ACCEPTED_FORMATS = [
  "image/jpeg",
  "image/png",
  "image/gif",
  "image/webp",
  "image/bmp",
  "image/x-icon",
  "image/tiff",
  "image/avif",
  "image/heic",
  "image/heif",
];

export default function Home() {
  const [isDragging, setIsDragging] = useState(false);
  const [file, setFile] = useState<File | null>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [convertedUrl, setConvertedUrl] = useState<string | null>(null);
  const [isConverting, setIsConverting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  }, []);

  const handleDragLeave = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
  }, []);

  const processFile = (selectedFile: File) => {
    setError(null);
    if (!selectedFile.type.startsWith("image/") || selectedFile.type === "image/svg+xml") {
      setError("Please select a valid image format (SVG is not supported).");
      return;
    }

    setFile(selectedFile);
    setConvertedUrl(null);

    const reader = new FileReader();
    reader.onload = (e) => {
      setPreview(e.target?.result as string);
    };
    reader.readAsDataURL(selectedFile);
  };

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);

    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      processFile(e.dataTransfer.files[0]);
    }
  }, []);

  const handleFileInput = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      processFile(e.target.files[0]);
    }
  };

  const convertToWebp = async () => {
    if (!file) return;

    setIsConverting(true);
    setError(null);

    try {
      const formData = new FormData();
      formData.append("file", file);

      const response = await fetch("/api/convert", {
        method: "POST",
        body: formData,
      });

      if (!response.ok) {
        throw new Error("Server failed to convert the image");
      }

      const blob = await response.blob();
      const webpUrl = URL.createObjectURL(blob);
      setConvertedUrl(webpUrl);
    } catch (err) {
      console.error("Conversion error:", err);
      setError("Failed to convert image. Check server logs or ensure the format is supported.");
    } finally {
      setIsConverting(false);
    }
  };

  const reset = () => {
    setFile(null);
    setPreview(null);
    setConvertedUrl(null);
    setError(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  const triggerFileInput = () => {
    fileInputRef.current?.click();
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-indigo-50 via-white to-purple-50 dark:from-zinc-950 dark:via-zinc-900 dark:to-zinc-950 flex flex-col items-center justify-center p-6 font-sans selection:bg-indigo-200 dark:selection:bg-indigo-900">
      <main className="w-full max-w-3xl flex flex-col items-center">
        <div className="text-center mb-12">
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            className="inline-flex items-center justify-center p-3 bg-indigo-100 dark:bg-indigo-900/30 rounded-2xl mb-6 shadow-inner"
          >
            <RefreshCw className="w-8 h-8 text-indigo-600 dark:text-indigo-400" />
          </motion.div>
          <motion.h1
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="text-4xl md:text-5xl font-extrabold tracking-tight text-zinc-900 dark:text-white mb-4"
          >
            Transform to WebP
          </motion.h1>
          <motion.p
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.2 }}
            className="text-lg text-zinc-600 dark:text-zinc-400 max-w-xl mx-auto"
          >
            Fast, secure, and entirely in your browser. Drop any image to convert it instantly.
          </motion.p>
        </div>

        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.3, type: "spring", stiffness: 300, damping: 25 }}
          className="w-full bg-white/60 dark:bg-zinc-900/60 backdrop-blur-xl rounded-3xl p-8 border border-white/20 dark:border-zinc-700/30 shadow-2xl shadow-indigo-500/5 dark:shadow-indigo-500/10"
        >
          <AnimatePresence mode="wait">
            {!file ? (
              <motion.div
                key="upload-zone"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                onDragOver={handleDragOver}
                onDragLeave={handleDragLeave}
                onDrop={handleDrop}
                onClick={triggerFileInput}
                className={`relative group cursor-pointer flex flex-col items-center justify-center p-12 md:p-20 rounded-2xl border-2 border-dashed transition-all duration-300 ${
                  isDragging
                    ? "border-indigo-500 bg-indigo-50/50 dark:bg-indigo-500/10 dark:border-indigo-400 scale-[1.02]"
                    : "border-zinc-300 dark:border-zinc-700 hover:border-indigo-400 hover:bg-zinc-50/50 dark:hover:bg-zinc-800/50"
                }`}
              >
                <input
                  type="file"
                  className="hidden"
                  ref={fileInputRef}
                  onChange={handleFileInput}
                  accept={ACCEPTED_FORMATS.join(",")}
                />
                <div className="absolute inset-0 bg-gradient-to-b from-transparent to-black/5 dark:to-white/5 opacity-0 group-hover:opacity-100 transition-opacity rounded-2xl pointer-events-none" />

                <UploadCloud
                  className={`w-16 h-16 mb-6 transition-colors duration-300 ${isDragging ? "text-indigo-600 dark:text-indigo-400" : "text-zinc-400 dark:text-zinc-500 group-hover:text-indigo-500"}`}
                />
                <h3 className="text-xl font-bold text-zinc-800 dark:text-zinc-100 mb-2 text-center">
                  Drag & Drop your image here
                </h3>
                <p className="text-zinc-500 dark:text-zinc-400 text-center mb-6">
                  or click to browse files
                </p>
                <div className="flex flex-wrap justify-center gap-2 text-xs font-medium text-zinc-500 dark:text-zinc-500">
                  {["JPG", "PNG", "GIF", "BMP", "TIFF", "WEBP", "AVIF", "ICO", "HEIC"].map(
                    (ext) => (
                      <span key={ext} className="px-2 py-1 bg-zinc-100 dark:bg-zinc-800 rounded-md">
                        {ext}
                      </span>
                    )
                  )}
                </div>
              </motion.div>
            ) : (
              <motion.div
                key="preview-zone"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="flex flex-col items-center"
              >
                <div className="w-full flex flex-col md:flex-row gap-8 items-center justify-center">
                  {/* Original Image */}
                  <div className="flex flex-col items-center w-full max-w-xs">
                    <div className="text-sm font-semibold text-zinc-500 dark:text-zinc-400 mb-3 uppercase tracking-wider">
                      Original
                    </div>
                    <div className="relative w-full aspect-square rounded-2xl overflow-hidden bg-zinc-100 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 shadow-inner flex items-center justify-center">
                      {preview ? (
                        <img
                          src={preview}
                          alt="Original preview"
                          className="max-w-full max-h-full object-contain p-2"
                        />
                      ) : (
                        <FileImage className="w-12 h-12 text-zinc-300" />
                      )}
                    </div>
                    <div className="mt-4 text-sm font-medium text-zinc-700 dark:text-zinc-300 truncate w-full text-center px-4">
                      {file.name}
                    </div>
                  </div>

                  {/* Converter Action */}
                  <div className="flex flex-col items-center justify-center">
                    {!convertedUrl ? (
                      <button
                        onClick={convertToWebp}
                        disabled={isConverting}
                        className="group relative inline-flex items-center justify-center gap-2 px-8 py-4 font-bold text-white transition-all bg-indigo-600 rounded-full hover:bg-indigo-700 hover:scale-105 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2 disabled:opacity-70 disabled:hover:scale-100 disabled:cursor-not-allowed shadow-lg shadow-indigo-500/30"
                      >
                        {isConverting ? (
                          <>
                            <RefreshCw className="w-5 h-5 animate-spin" />
                            Converting...
                          </>
                        ) : (
                          <>
                            Convert
                            <RefreshCw className="w-5 h-5 group-hover:rotate-180 transition-transform duration-500" />
                          </>
                        )}
                      </button>
                    ) : (
                      <div className="w-16 h-16 rounded-full bg-emerald-100 dark:bg-emerald-900/30 flex items-center justify-center">
                        <CheckCircle2 className="w-8 h-8 text-emerald-600 dark:text-emerald-400" />
                      </div>
                    )}
                  </div>

                  {/* Converted Image placeholder / result */}
                  {convertedUrl && (
                    <div className="flex flex-col items-center w-full max-w-xs">
                      <div className="text-sm font-semibold text-emerald-600 dark:text-emerald-400 mb-3 uppercase tracking-wider">
                        WebP Ready
                      </div>
                      <div className="relative w-full aspect-square rounded-2xl overflow-hidden bg-zinc-100 dark:bg-zinc-800 border border-emerald-200 dark:border-emerald-900/50 shadow-inner flex items-center justify-center">
                        <img
                          src={convertedUrl}
                          alt="WebP result"
                          className="max-w-full max-h-full object-contain p-2"
                        />
                      </div>

                      <div className="mt-4 w-full flex justify-center">
                        <a
                          href={convertedUrl}
                          download={file.name.replace(/\.[^/.]+$/, "") + ".webp"}
                          className="inline-flex items-center justify-center gap-2 px-6 py-2.5 font-bold text-white transition-all bg-emerald-500 rounded-full hover:bg-emerald-600 hover:scale-105 shadow-lg shadow-emerald-500/30 w-full"
                        >
                          <Download className="w-4 h-4" />
                          Download WebP
                        </a>
                      </div>
                    </div>
                  )}
                </div>

                <div className="mt-12">
                  <button
                    onClick={reset}
                    className="text-sm font-medium text-zinc-500 hover:text-zinc-800 dark:text-zinc-400 dark:hover:text-zinc-200 transition-colors underline underline-offset-4"
                  >
                    Convert another image
                  </button>
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          {error && (
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className="mt-6 p-4 rounded-xl bg-red-50 dark:bg-red-500/10 border border-red-200 dark:border-red-500/20 flex items-start gap-3"
            >
              <AlertCircle className="w-5 h-5 text-red-500 shrink-0 mt-0.5" />
              <p className="text-sm text-red-700 dark:text-red-400">{error}</p>
            </motion.div>
          )}
        </motion.div>

        <p className="mt-12 text-sm text-zinc-400 dark:text-zinc-600 text-center">
          For internal office use. No images are uploaded to any server.
        </p>
      </main>
    </div>
  );
}
