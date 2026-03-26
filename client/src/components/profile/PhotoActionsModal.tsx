import React from 'react';
import { Camera, Image, Trash2, X } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

interface Props {
  isOpen: boolean;
  onClose: () => void;
  onUpload: (file: File) => void;
  onCapture: () => void;
  onRemove: () => void;
  hasImage: boolean;
}

export const PhotoActionsModal = ({ isOpen, onClose, onUpload, onCapture, onRemove, hasImage }: Props) => {
  const fileInputRef = React.useRef<HTMLInputElement>(null);

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/40 backdrop-blur-sm">
          <motion.div
            initial={{ opacity: 0, scale: 0.9, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.9, y: 20 }}
            className="w-full max-w-xs bg-white dark:bg-slate-900 rounded-[2rem] overflow-hidden shadow-2xl border border-white/10"
          >
            <div className="p-6">
              <div className="flex justify-between items-center mb-6">
                <h3 className="text-lg font-bold text-gray-900 dark:text-white">Profile Photo</h3>
                <button onClick={onClose} className="p-2 hover:bg-gray-100 dark:hover:bg-white/5 rounded-full">
                  <X size={20} className="text-gray-400" />
                </button>
              </div>

              <div className="grid gap-3">
                <button
                  onClick={onCapture}
                  className="w-full flex items-center gap-4 p-4 hover:bg-blue-50 dark:hover:bg-blue-500/10 rounded-2xl group transition-all"
                >
                  <div className="p-2 bg-blue-100 dark:bg-blue-500/20 text-blue-500 rounded-xl group-hover:scale-110 transition-transform">
                    <Camera size={20} />
                  </div>
                  <span className="font-semibold text-gray-700 dark:text-gray-200">Take Photo</span>
                </button>

                <button
                  onClick={() => fileInputRef.current?.click()}
                  className="w-full flex items-center gap-4 p-4 hover:bg-emerald-50 dark:hover:bg-emerald-500/10 rounded-2xl group transition-all"
                >
                  <div className="p-2 bg-emerald-100 dark:bg-emerald-500/20 text-emerald-500 rounded-xl group-hover:scale-110 transition-transform">
                    <Image size={20} />
                  </div>
                  <span className="font-semibold text-gray-700 dark:text-gray-200">Upload from Gallery</span>
                </button>

                {hasImage && (
                  <button
                    onClick={onRemove}
                    className="w-full flex items-center gap-4 p-4 hover:bg-red-50 dark:hover:bg-red-500/10 rounded-2xl group transition-all"
                  >
                    <div className="p-2 bg-red-100 dark:bg-red-500/20 text-red-500 rounded-xl group-hover:scale-110 transition-transform">
                      <Trash2 size={20} />
                    </div>
                    <span className="font-semibold text-red-500">Remove Photo</span>
                  </button>
                )}
              </div>
            </div>

            <input
              type="file"
              ref={fileInputRef}
              className="hidden"
              accept="image/*"
              onChange={(e) => {
                if (e.target.files?.[0]) {
                  onUpload(e.target.files[0]);
                  onClose();
                }
              }}
            />
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
};
