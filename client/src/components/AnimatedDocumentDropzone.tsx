import React, { useEffect, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { UploadCloud, FileText, X, CheckCircle2, AlertCircle, RotateCcw } from 'lucide-react';
import { spring } from '../lib/motionTokens';

interface AnimatedDocumentDropzoneProps {
  file: File | null;
  onFileSelect: (file: File | null) => void;
  status: 'idle' | 'uploading' | 'success' | 'error';
  progress?: number;
  errorMessage?: string;
  onRetry?: () => void;
}

const MAX_BYTES = 10 * 1024 * 1024;
const ALLOWED_EXT = /\.(pdf|jpe?g|png|webp)$/i;

function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

export function AnimatedDocumentDropzone({
  file,
  onFileSelect,
  status,
  progress = 0,
  errorMessage,
  onRetry,
}: AnimatedDocumentDropzoneProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [dragging, setDragging] = useState(false);
  const [localError, setLocalError] = useState('');
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);

  useEffect(() => {
    if (!file || !file.type.startsWith('image/')) {
      setPreviewUrl(null);
      return;
    }
    const url = URL.createObjectURL(file);
    setPreviewUrl(url);
    return () => URL.revokeObjectURL(url);
  }, [file]);

  const validateAndSet = (candidate: File | null) => {
    setLocalError('');
    if (!candidate) {
      onFileSelect(null);
      return;
    }
    if (!ALLOWED_EXT.test(candidate.name)) {
      setLocalError('Unsupported format. Please upload PDF, JPG, PNG, or WebP.');
      return;
    }
    if (candidate.size > MAX_BYTES) {
      setLocalError('File exceeds the 10 MB limit.');
      return;
    }
    onFileSelect(candidate);
  };

  const displayError = localError || errorMessage;

  return (
    <div className="space-y-3">
      <motion.div
        role="button"
        tabIndex={0}
        onClick={() => status !== 'uploading' && inputRef.current?.click()}
        onKeyDown={(e) => {
          if ((e.key === 'Enter' || e.key === ' ') && status !== 'uploading') {
            e.preventDefault();
            inputRef.current?.click();
          }
        }}
        onDragOver={(e) => {
          e.preventDefault();
          if (status !== 'uploading') setDragging(true);
        }}
        onDragLeave={() => setDragging(false)}
        onDrop={(e) => {
          e.preventDefault();
          setDragging(false);
          if (status === 'uploading') return;
          validateAndSet(e.dataTransfer.files?.[0] || null);
        }}
        animate={{
          scale: dragging ? 1.015 : 1,
          borderColor: dragging ? '#542B38' : displayError ? '#DC2626' : '#DED6C9',
        }}
        transition={spring.snappy}
        className={`relative cursor-pointer rounded-2xl border-2 border-dashed p-5 text-center transition-colors ${
          dragging ? 'bg-burgundy/5' : 'bg-ivory/70 hover:bg-cream/60'
        }`}
      >
        <input
          ref={inputRef}
          id="doc_file"
          type="file"
          accept=".pdf,.jpg,.jpeg,.png,.webp"
          onChange={(e) => validateAndSet(e.target.files?.[0] || null)}
          className="hidden"
        />

        <AnimatePresence mode="wait">
          {!file ? (
            <motion.div
              key="empty"
              initial={{ opacity: 0, y: 4 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -4 }}
              transition={spring.smooth}
              className="flex flex-col items-center gap-2 py-2"
            >
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-burgundy/10 text-burgundy">
                <UploadCloud className="h-5 w-5" />
              </div>
              <div className="text-sm font-medium text-charcoal">
                Drag &amp; drop or <span className="text-burgundy underline">browse file</span>
              </div>
              <div className="text-[11px] uppercase tracking-wider text-muted">
                PDF, JPG, PNG, WebP &bull; Max 10 MB
              </div>
            </motion.div>
          ) : (
            <motion.div
              key="selected"
              initial={{ opacity: 0, scale: 0.96 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.96 }}
              transition={spring.snappy}
              className="flex items-center gap-3 text-left"
              onClick={(e) => e.stopPropagation()}
            >
              {previewUrl ? (
                <img
                  src={previewUrl}
                  alt={file.name}
                  className="h-12 w-12 rounded-xl object-cover ring-1 ring-hairline shrink-0"
                />
              ) : (
                <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-burgundy/10 text-burgundy shrink-0">
                  <FileText className="h-5 w-5" />
                </div>
              )}

              <div className="min-w-0 flex-1">
                <div className="truncate text-sm font-medium text-charcoal">{file.name}</div>
                <div className="text-xs text-muted tabular-nums-ledger">
                  {formatBytes(file.size)}
                  {status === 'uploading' && ` • Uploading ${progress}%`}
                  {status === 'success' && ' • Encrypted & Saved'}
                </div>

                {status === 'uploading' && (
                  <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-hairline">
                    <motion.div
                      className="h-full bg-burgundy"
                      initial={{ width: 0 }}
                      animate={{ width: `${progress}%` }}
                      transition={spring.smooth}
                    />
                  </div>
                )}
              </div>

              {status === 'success' ? (
                <CheckCircle2 className="h-5 w-5 text-sage shrink-0" />
              ) : status !== 'uploading' ? (
                <button
                  type="button"
                  aria-label="Remove selected file"
                  onClick={() => validateAndSet(null)}
                  className="rounded-lg p-1.5 text-muted hover:bg-cream hover:text-charcoal"
                >
                  <X className="h-4 w-4" />
                </button>
              ) : null}
            </motion.div>
          )}
        </AnimatePresence>
      </motion.div>

      {displayError && (
        <div className="flex items-center justify-between gap-2 rounded-xl border border-red-300 bg-red-50 px-3 py-2 text-xs text-red-700">
          <span className="flex items-center gap-1.5">
            <AlertCircle className="h-3.5 w-3.5 shrink-0" />
            {displayError}
          </span>
          {status === 'error' && onRetry && file && (
            <button
              type="button"
              onClick={onRetry}
              className="inline-flex items-center gap-1 font-semibold underline hover:text-red-900"
            >
              <RotateCcw className="h-3 w-3" />
              Retry
            </button>
          )}
        </div>
      )}
    </div>
  );
}
