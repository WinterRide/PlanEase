"use client";
import React, { useEffect } from "react";

export function LoadingScreen() {
  // Prevent background scrolling while loading
  useEffect(() => {
    const originalStyle = window.getComputedStyle(document.body).overflow;
    // document.body.style.overflow = "hidden"; // disable scroll

    return () => {
      document.body.style.overflow = originalStyle; // restore scroll when unmounted
    };
  }, []);

  return (
    <div className="absolute w-full h-screen flex items-center justify-center bg-black bg-opacity-75 text-white z-[9999]">
      <div className="relative flex flex-col items-center">
        <div className="relative w-32 h-32">
          <img
            src="/loading.png"
            alt="Loading Image"
            className="absolute inset-0 m-auto w-full h-full animate-spin"
          />
          <img
            src="/logo.png"
            alt="Logo Image"
            className="absolute inset-0 m-auto w-14 h-14"
          />
        </div>
        <span className="mt-4 text-lg animate-pulse">Loading</span>
      </div>
    </div>
  );
}

export default LoadingScreen;
