"use client";

import { useState, useRef } from "react";
import { Rocket, ExternalLink, Copy, Check, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useBuildStore } from "@/stores/build-store";
import { toast } from "sonner";
import { QRCodeSVG } from "qrcode.react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";

const DEPLOY_STAGES = [
  { label: "Pushing code to GitHub...", progress: 20 },
  { label: "Enabling GitHub Pages...", progress: 40 },
  { label: "Building your site...", progress: 60 },
  { label: "Almost there...", progress: 80 },
  { label: "Verifying site is live...", progress: 90 },
];

interface DeployButtonProps {
  projectTitle: string;
}

export function DeployButton({ projectTitle }: DeployButtonProps) {
  const {
    generatedCode,
    deployStatus,
    publishedUrl,
    setDeployStatus,
    setPublishedUrl,
    setGithubRepoUrl,
  } = useBuildStore();
  const [showSuccess, setShowSuccess] = useState(false);
  const [copied, setCopied] = useState(false);
  const [deployStage, setDeployStage] = useState(0);
  const [deployProgress, setDeployProgress] = useState(0);
  const pollingRef = useRef<ReturnType<typeof setInterval> | null>(null);

  async function pollDeployStatus(repoFullName: string, maxWaitMs = 180000): Promise<boolean> {
    const start = Date.now();
    setDeployStage(2); // "Building your site..."
    setDeployProgress(50);

    return new Promise((resolve) => {
      pollingRef.current = setInterval(async () => {
        const elapsed = Date.now() - start;

        if (elapsed >= maxWaitMs) {
          if (pollingRef.current) clearInterval(pollingRef.current);
          resolve(false);
          return;
        }

        try {
          const res = await fetch(`/api/deploy/status?repo=${encodeURIComponent(repoFullName)}`);
          const data = await res.json();

          if (data.status === "built") {
            if (pollingRef.current) clearInterval(pollingRef.current);
            setDeployStage(4);
            setDeployProgress(100);
            resolve(true);
            return;
          }

          if (data.status === "errored") {
            if (pollingRef.current) clearInterval(pollingRef.current);
            resolve(false);
            return;
          }

          // Still building — advance progress slowly (50% → 90% over time)
          const buildProgress = Math.min(90, 50 + Math.floor(elapsed / 3000));
          setDeployProgress(buildProgress);

          if (elapsed > 60000) setDeployStage(3); // "Almost there..."
          if (elapsed > 90000) setDeployStage(4); // "Verifying..."
        } catch {
          // Network error, keep polling
        }
      }, 5000);
    });
  }

  async function handleDeploy() {
    if (!generatedCode) {
      toast.error("Nothing to deploy yet! Build your site first.");
      return;
    }

    setDeployStatus("deploying");
    setDeployStage(0);
    setDeployProgress(10);

    try {
      setDeployStage(0); // "Pushing code..."
      setDeployProgress(20);

      const response = await fetch("/api/deploy", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          projectTitle,
          htmlContent: generatedCode,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Deployment failed");
      }

      setDeployStage(1); // "Enabling Pages..."
      setDeployProgress(40);
      setPublishedUrl(data.pagesUrl);
      setGithubRepoUrl(data.repoUrl);

      // Poll GitHub API until Pages build is actually "built"
      const isLive = await pollDeployStatus(data.repoFullName);

      if (isLive) {
        setDeployProgress(100);
        setDeployStatus("deployed");
        setShowSuccess(true);
        toast.success("Your site is LIVE!");
      } else {
        setDeployStatus("error");
        toast.error("Deployment timed out — your site may still be building. Try the link in a minute.");
      }
    } catch (error) {
      if (pollingRef.current) clearInterval(pollingRef.current);
      setDeployStatus("error");
      setDeployProgress(0);
      toast.error(`Deployment failed: ${error}`);
    }
  }

  function handleCopy() {
    if (publishedUrl) {
      navigator.clipboard.writeText(publishedUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
      toast.success("URL copied!");
    }
  }

  return (
    <>
      <div className="flex flex-col gap-2">
        <Button
          variant="glow"
          onClick={handleDeploy}
          disabled={!generatedCode || deployStatus === "deploying"}
          className="gap-2"
        >
          {deployStatus === "deploying" ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" />
              Launching...
            </>
          ) : deployStatus === "deployed" ? (
            <>
              <Check className="h-4 w-4" />
              Launched!
            </>
          ) : (
            <>
              <Rocket className="h-4 w-4" />
              Launch My Site
            </>
          )}
        </Button>

        {/* Deploy progress bar */}
        {deployStatus === "deploying" && (
          <div className="space-y-1.5">
            <div className="h-2 w-full rounded-full bg-muted overflow-hidden">
              <div
                className="h-full rounded-full bg-gradient-to-r from-[#7C3AED] to-[#A855F7] transition-all duration-700 ease-out"
                style={{ width: `${deployProgress}%` }}
              />
            </div>
            <p className="text-[11px] text-muted-foreground text-center">
              {DEPLOY_STAGES[deployStage]?.label}
            </p>
          </div>
        )}
      </div>

      {/* Success dialog */}
      <Dialog open={showSuccess} onOpenChange={setShowSuccess}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="text-center text-2xl tracking-tight">
              Your Site is Live!
            </DialogTitle>
            <DialogDescription className="text-center">
              Share this link with your friends
            </DialogDescription>
          </DialogHeader>

          <div className="flex flex-col items-center gap-6 py-4">
            {/* QR Code */}
            {publishedUrl && (
              <div className="rounded-xl bg-white p-4 shadow-md">
                <QRCodeSVG value={publishedUrl} size={160} />
              </div>
            )}

            {/* URL */}
            <div className="flex w-full items-center gap-2">
              <div className="flex-1 rounded-lg border bg-muted px-3 py-2 text-sm font-mono truncate">
                {publishedUrl}
              </div>
              <Button variant="outline" size="icon" onClick={handleCopy}>
                {copied ? (
                  <Check className="h-4 w-4 text-green-500" />
                ) : (
                  <Copy className="h-4 w-4" />
                )}
              </Button>
            </div>

            {/* Open link */}
            <Button
              variant="glow"
              className="w-full"
              onClick={() => window.open(publishedUrl!, "_blank")}
            >
              <ExternalLink className="h-4 w-4" />
              Visit My Site
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
}
