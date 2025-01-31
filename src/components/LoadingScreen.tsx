import React, { useState, useEffect } from "react";

export function LoadingScreen() {
  const [dots, setDots] = useState(".");

  useEffect(() => {
    const interval = setInterval(() => {
      setDots((prevDots) => {
        if (prevDots.length === 3) {
          return "."; // Reset to one dot
        }
        return prevDots + "."; // Add another dot
      });
    }, 500); // Add a new dot every 500ms

    return () => clearInterval(interval); // Clean up interval on component unmount
  }, []);

  return (
    <div className="absolute left-0 top-0 flex w-[100vw] h-[100vh] text-white items-center justify-center z-50 bg-black bg-opacity-50">
      
      <div className="relative flex flex-col items-center">
        
       
        <div className="relative w-32 h-32 border-8 border-blue-500 border-solid rounded-full animate-pulse">
          
          <img
            src="/logo.png"
            alt="Logo Image"
            className="absolute inset-0 m-auto w-16 h-16"
          />
        </div>
        
        
        <span className="mt-4 text-lg">Loading{dots}</span>
      </div>
    </div>
  );
}

export default LoadingScreen;
