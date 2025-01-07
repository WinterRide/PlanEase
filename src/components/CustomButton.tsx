import { Button, ButtonProps } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export function CustomButton({
    children,
    className,
    onClick,
    noAction,
    ...props
  }: {
    children: React.ReactNode;
    className?: string;
    onClick?: () => void;
    noAction?: boolean;
    props?: ButtonProps & HTMLButtonElement;
  }) {
    if (noAction) {
      return (
        <div
          {...props}
          className={cn(
            "!no-underline text-base sm:text-lg text-muted font-medium flex items-center justify-between px-1 py-2",
            className
          )}
        >
          {children}
        </div>
      );
    }
  
    return (
      <Button
        {...props}
        variant="link"
        onClick={onClick}
        type="button"
        className={cn(
          "!no-underline text-base sm:text-lg text-muted font-medium flex items-center justify-between px-1",
          className
        )}
      >
        {children}
      </Button>
    );
  }