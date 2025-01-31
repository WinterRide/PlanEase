import React from 'react'

export function LoadingScreen() {
  return (
    <div className='absolute left-0 top-0 flex w-[100vw] h-[100vh] text-white items-center justify-center z-50 opacity-50 bg-black'>
      <span>Loading Screen</span>
    </div>
  )
}

export default LoadingScreen