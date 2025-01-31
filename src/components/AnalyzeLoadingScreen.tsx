"use client";

import { useState, useEffect } from "react";

export function AnalyzeLoadingScreen() {
  const [currentStep, setCurrentStep] = useState(0);
  const steps = ["Create project", "Create Firebase", "Create ERD", "Sketch in canvas"];

  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentStep((prev) => {
        if (prev < steps.length - 1) return prev + 1;
        clearInterval(interval);
        return prev;
      });
    }, 400); 

    return () => clearInterval(interval);
  }, []);

  return (
    <div className='absolute left-0 top-0 flex w-full h-full text-white items-center justify-center z-50 bg-black bg-opacity-70'>
      <div className='relative flex flex-col items-center p-4 bg-white rounded shadow-lg w-[500px] h-[40]'> {/* Increased width here */}
        <h2 className='text-gray-700 font-semibold mb-2'>Analyzing Task Completion Time....</h2>
        <div className='w-full flex flex-col justify-center items-center p-2 text-black'>
          {steps.slice(0, currentStep + 1).map((step, index) => (
            <p key={index} className='text-gray-600'>{step}</p>
          ))}
        </div>
        <div className='absolute left-0 top-0 w-full h-full bg-blue-500 opacity-10 animate-scan'></div>
      </div>
    </div>
  );
}

export default AnalyzeLoadingScreen;
