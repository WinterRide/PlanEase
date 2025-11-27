"use client";

import { useEffect, useState } from "react";
import { X } from "lucide-react";
import { cn } from "@/lib/utils";

export default function InfoPopupWithProgress({message, show, duration = 3000, onClose}: {
  message: string;
  show: boolean;
  duration?: number;
  onClose: () => void;
}) {
  const [progress, setProgress] = useState(0);
  useEffect(() => {
    if (show) {
      setProgress(0);
      const start = setTimeout(() => setProgress(100), 50);
      const timer = setTimeout(() => {
        onClose();
      }, duration);
      return () => {
        clearTimeout(timer);
        clearTimeout(start);
      };
    }
  }, [show, duration, onClose]);

  return (
    <div
      className={cn(
        "fixed top-20 left-1/2 -translate-x-1/2 z-50 px-5 py-3 rounded-lg shadow-lg bg-[var(--primary-background)] flex flex-col gap-2 transition-all duration-300 w-[350px]",
        show
          ? "opacity-100 translate-y-0"
          : "opacity-0 -translate-y-5 pointer-events-none"
      )}
    >
      <div className="flex items-center justify-between">
        <span>{message}</span>
        <button onClick={onClose}>
          <X size={18} className="text-white" />
        </button>
      </div>

      {/* Progress Bar */}
      <div className="w-full h-[4px] bg-white/30 rounded overflow-hidden">
        <div
          className="h-full bg-white transition-all ease-linear"
          style={{
            width: `${progress}%`,
            transitionDuration: `${duration}ms`,
          }}
        />
      </div>
    </div>
  );
}