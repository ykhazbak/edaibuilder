"use client";

import { useBuildStore } from "@/stores/build-store";
import { Monitor, Smartphone, Code2, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useState, useRef, useEffect } from "react";
import { cn } from "@/lib/utils";

export function LivePreview() {
  const { generatedCode, isBuilding, currentStep } = useBuildStore();
  const [viewMode, setViewMode] = useState<"desktop" | "mobile">("desktop");
  const [showCode, setShowCode] = useState(false);

  // Debounce iframe updates during streaming to prevent blinking
  const [displayCode, setDisplayCode] = useState(generatedCode);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    if (!isBuilding) {
      // When build finishes, update immediately
      if (timerRef.current) clearTimeout(timerRef.current);
      setDisplayCode(generatedCode);
      return;
    }
    // During building, only update every 2 seconds
    if (!timerRef.current) {
      timerRef.current = setTimeout(() => {
        timerRef.current = null;
        setDisplayCode(useBuildStore.getState().generatedCode);
      }, 2000);
    }
  }, [generatedCode, isBuilding]);

  // Estimate progress based on code length (typical site is ~8000-15000 chars)
  const codeLength = generatedCode.length;
  const estimatedTotal = 12000;
  const progress = isBuilding && currentStep === "coding"
    ? Math.min(Math.round((codeLength / estimatedTotal) * 100), 95)
    : currentStep === "testing" ? 97
    : currentStep === "deploying" ? 99
    : !isBuilding && codeLength > 0 ? 100
    : 0;

  return (
    <div className="flex h-full flex-col bg-card border-l">
      {/* Toolbar */}
      <div className="flex items-center justify-between border-b px-3 py-2">
        <div className="flex items-center gap-1">
          <Button
            variant={viewMode === "desktop" ? "secondary" : "ghost"}
            size="icon"
            className="h-8 w-8"
            onClick={() => { setViewMode("desktop"); setShowCode(false); }}
          >
            <Monitor className="h-4 w-4" />
          </Button>
          <Button
            variant={viewMode === "mobile" ? "secondary" : "ghost"}
            size="icon"
            className="h-8 w-8"
            onClick={() => { setViewMode("mobile"); setShowCode(false); }}
          >
            <Smartphone className="h-4 w-4" />
          </Button>
          <div className="w-px h-5 bg-border mx-1" />
          <Button
            variant={showCode ? "secondary" : "ghost"}
            size="icon"
            className="h-8 w-8"
            onClick={() => setShowCode(!showCode)}
          >
            <Code2 className="h-4 w-4" />
          </Button>
        </div>
        <span className="text-xs text-muted-foreground">
          {isBuilding ? `Building... ${progress}%` : generatedCode ? "Live Preview" : "Preview will appear here"}
        </span>
      </div>

      {/* Progress bar */}
      {isBuilding && (
        <div className="px-3">
          <div className="h-1.5 w-full rounded-full bg-muted overflow-hidden">
            <div
              className="h-full rounded-full bg-gradient-to-r from-[#7C3AED] to-[#A855F7] transition-all duration-500 ease-out"
              style={{ width: `${progress}%` }}
            />
          </div>
          <div className="flex items-center justify-between mt-1.5 mb-1">
            <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
              <Loader2 className="h-3 w-3 animate-spin text-primary" />
              {currentStep === "planning" && "Planning your site..."}
              {currentStep === "coding" && `Writing code (${Math.round(codeLength / 1000)}k chars)...`}
              {currentStep === "testing" && "Verifying everything works..."}
              {currentStep === "deploying" && "Almost done..."}
            </div>
            <span className="text-xs font-medium text-primary">{progress}%</span>
          </div>
        </div>
      )}

      {/* Preview area */}
      <div className="flex-1 overflow-auto bg-muted/30 p-4 flex items-start justify-center">
        {showCode ? (
          <pre className="w-full max-h-full overflow-auto bg-card border rounded-lg p-4 text-xs font-mono text-foreground whitespace-pre-wrap">
            {generatedCode || "// Code will appear here as the AI writes it..."}
          </pre>
        ) : displayCode ? (
          <div
            className={cn(
              "bg-white rounded-lg shadow-lg overflow-hidden transition-all duration-300",
              viewMode === "mobile" ? "w-[375px]" : "w-full"
            )}
            style={{ height: viewMode === "mobile" ? "667px" : "100%" }}
          >
            <iframe
              srcDoc={displayCode}
              className="w-full h-full"
              sandbox="allow-scripts"
              title="Live Preview"
            />
          </div>
        ) : (
          <div className="flex flex-col items-center justify-center h-full text-muted-foreground">
            <Monitor className="h-12 w-12 mb-3 opacity-20" />
            <p className="text-sm">Your website will appear here</p>
            <p className="text-xs mt-1">Start chatting to begin building</p>
          </div>
        )}
      </div>
    </div>
  );
}
