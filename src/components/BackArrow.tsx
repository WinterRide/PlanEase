import React from "react";
import { Button } from "./ui/button";
import { ArrowLeft } from "lucide-react";
import { useRouter } from "next/navigation";

export default function BackArrow({fallback}:{fallback?: string}) {
  const router = useRouter();

  return (
    <Button
      variant="ghost"
      onClick={() => {
        if (window.history.length > 1) router.back();
        router.push(fallback || "/");
      }}
      className="w-fit aspect-square p-0 sm:hidden"
    >
      <ArrowLeft size={24} absoluteStrokeWidth />
    </Button>
  );
}
