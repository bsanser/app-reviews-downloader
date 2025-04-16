
import React from "react";
import { Progress } from "@/components/ui/progress";
import { Loader2 } from "lucide-react";

interface ProcessingIndicatorProps {
  progress: number;
  status: string;
}

export function ProcessingIndicator({ progress, status }: ProcessingIndicatorProps) {
  return (
    <div className="flex flex-col items-center space-y-4 py-8 animate-fade-in">
      <div className="relative flex items-center justify-center w-16 h-16">
        <Loader2 className="w-16 h-16 text-harvest animate-spin" />
        <div className="absolute inset-0 flex items-center justify-center">
          <span className="text-sm font-bold text-harvest">{progress}%</span>
        </div>
      </div>

      <div className="w-full max-w-xs">
        <Progress value={progress} className="h-2" />
      </div>
      
      <p className="text-center text-muted-foreground">
        {status || "Harvesting app reviews from around the world..."}
      </p>
    </div>
  );
}
