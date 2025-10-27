import React, { useState, useEffect } from "react";

export function AnalyzeLoadingScreen() {
  const [dots, setDots] = useState(0);

  useEffect(() => {
    const interval = setInterval(() => {
      setDots((prev) => (prev + 1) % 4); // Cycle between 0, 1, 2, 3
    }, 500);

    return () => clearInterval(interval);
  }, []);

  return (
    <div className="absolute left-0 top-0 flex w-full h-full text-white items-center justify-center z-50 bg-black bg-opacity-70">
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
        <span className="mt-4 text-lg animate-pulse">
          Analyzing your task details{".".repeat(dots)}
        </span>
      </div>
    </div>
  );
}

export default AnalyzeLoadingScreen;