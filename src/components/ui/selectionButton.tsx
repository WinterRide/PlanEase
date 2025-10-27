import * as React from "react";

const SelectionButton = React.forwardRef<
  HTMLButtonElement,
  React.ButtonHTMLAttributes<HTMLButtonElement>
>(({ className, children, ...props }, ref) => {
  return (
    <button
      ref={ref}
      className={`flex items-center border-2 rounded-md px-2 ${className}`}
      {...props}
    >
      <div className="flex">{children}</div>
      <img src="./icons/keyboard_arrow_down_black.png" alt="arrow down" className="w-6"/>
    </button>
  )
})

SelectionButton.displayName = "SelectionButton"

export { SelectionButton }
