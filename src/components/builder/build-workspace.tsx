"use client";

import { useState, useCallback, useEffect } from "react";
import { ChatPanel } from "@/components/chat/chat-panel";
import { LivePreview } from "@/components/builder/live-preview";
import { DeployButton } from "@/components/builder/deploy-button";
import { PipelineView } from "@/components/visualizer/pipeline-view";
import { CodeLab } from "@/components/learn/code-lab";
import { useBuildStore } from "@/stores/build-store";
import { useChatStore } from "@/stores/chat-store";
import { createClient } from "@/lib/supabase/client";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { MessageSquare, Monitor, GraduationCap } from "lucide-react";
import { Button } from "@/components/ui/button";

interface BuildWorkspaceProps {
  projectId: string;
  projectTitle: string;
}

export function BuildWorkspace({ projectId, projectTitle }: BuildWorkspaceProps) {
  const { isBuilding, setBuilding, setCurrentStep, appendCode, setGeneratedCode, setDeployStatus, generatedCode } =
    useBuildStore();
  const [showCodeLab, setShowCodeLab] = useState(false);
  const [completedLessonIds, setCompletedLessonIds] = useState<Set<string>>(new Set());

  // Load previously completed lessons
  useEffect(() => {
    async function loadCompleted() {
      try {
        const supabase = createClient();
        const { data } = await supabase
          .from("founder_journal")
          .select("activity_type, question")
          .eq("project_id", projectId)
          .like("activity_type", "lesson_%");
        if (data) {
          // We track completion by lesson title (stored in `question`).
          // Build a set of lesson IDs from titles by matching against modules.
          const ids = new Set<string>();
          const { MODULES } = await import("@/lib/learn/modules");
          for (const entry of data) {
            for (const module of MODULES) {
              for (const lesson of module.lessons) {
                if (lesson.title === entry.question) ids.add(lesson.id);
              }
            }
          }
          setCompletedLessonIds(ids);
        }
      } catch {
        // Non-blocking
      }
    }
    loadCompleted();
  }, [projectId]);

  const handleReadyToBuild = useCallback(async () => {
    // Read directly from store to get the latest value
    const currentSpec = useChatStore.getState().projectSpec;
    const currentMessages = useChatStore.getState().messages;
    if (!currentSpec) return;

    setBuilding(true);
    setCurrentStep("planning");
    setGeneratedCode("");
    setDeployStatus("idle");

    // Brief pause to show planning step
    await new Promise((r) => setTimeout(r, 1000));
    setCurrentStep("coding");

    try {
      const response = await fetch("/api/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          projectSpec: currentSpec,
          conversationHistory: currentMessages
            .filter((m) => m.content)
            .map((m) => ({ role: m.role, content: m.content })),
        }),
      });

      if (!response.ok) throw new Error("Generation failed");

      const reader = response.body?.getReader();
      if (!reader) throw new Error("No reader");

      const decoder = new TextDecoder();

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;

        const chunk = decoder.decode(value);
        const lines = chunk.split("\n");

        for (const line of lines) {
          if (line.startsWith("data: ")) {
            const data = line.slice(6);
            if (data === "[DONE]") break;
            try {
              const parsed = JSON.parse(data);
              if (parsed.text) {
                appendCode(parsed.text);
              }
            } catch {
              // Skip
            }
          }
        }
      }

      setCurrentStep("testing");
      await new Promise((r) => setTimeout(r, 1500));
      setCurrentStep("deploying");
      await new Promise((r) => setTimeout(r, 500));
      setCurrentStep(null);

      // Persist generated HTML and update project title in DB
      try {
        const supabase = createClient();
        const finalCode = useBuildStore.getState().generatedCode;
        await supabase
          .from("projects")
          .update({
            generated_html: finalCode,
            title: currentSpec.title || projectTitle,
            description: currentSpec.description || "",
            status: "building",
          })
          .eq("id", projectId);
      } catch {
        // Non-blocking
      }
    } catch (error) {
      console.error("Build error:", error);
    } finally {
      setBuilding(false);
    }
  }, [projectId, projectTitle, setBuilding, setCurrentStep, appendCode, setGeneratedCode, setDeployStatus]);

  const handleEditRequest = useCallback(async (changeRequest: string) => {
    const currentCode = useBuildStore.getState().generatedCode;
    if (!currentCode) return;

    setBuilding(true);
    setCurrentStep("coding");
    // Don't clear the code — we keep the existing preview visible
    setGeneratedCode("");
    setDeployStatus("idle");

    try {
      const response = await fetch("/api/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          existingHtml: currentCode,
          changeRequest,
        }),
      });

      if (!response.ok) throw new Error("Generation failed");

      const reader = response.body?.getReader();
      if (!reader) throw new Error("No reader");

      const decoder = new TextDecoder();

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;

        const chunk = decoder.decode(value);
        const lines = chunk.split("\n");

        for (const line of lines) {
          if (line.startsWith("data: ")) {
            const data = line.slice(6);
            if (data === "[DONE]") break;
            try {
              const parsed = JSON.parse(data);
              if (parsed.text) {
                appendCode(parsed.text);
              }
            } catch {
              // Skip
            }
          }
        }
      }

      setCurrentStep(null);

      // Persist updated HTML to DB
      try {
        const supabase = createClient();
        const finalCode = useBuildStore.getState().generatedCode;
        await supabase
          .from("projects")
          .update({ generated_html: finalCode, status: "building" })
          .eq("id", projectId);
      } catch {
        // Non-blocking
      }
    } catch (error) {
      console.error("Edit build error:", error);
    } finally {
      setBuilding(false);
    }
  }, [projectId, setBuilding, setCurrentStep, appendCode, setGeneratedCode, setDeployStatus]);

  return (
    <div className="flex h-full flex-col">
      {/* Pipeline Visualizer */}
      <PipelineView />

      {/* Desktop: split pane */}
      <div className="hidden md:flex flex-1 overflow-hidden">
        <div className="w-[40%] min-w-[320px] border-r flex flex-col">
          <ChatPanel projectId={projectId} onReadyToBuild={handleReadyToBuild} onEditRequest={handleEditRequest} />
        </div>
        <div className="flex-1 flex flex-col relative">
          <LivePreview />
          {/* Learn button (top-right) */}
          {generatedCode && (
            <div className="absolute top-3 right-4 z-10">
              <Button
                variant="outline"
                size="sm"
                onClick={() => setShowCodeLab(true)}
                className="gap-2 backdrop-blur-sm bg-card/80 border-primary/30 hover:bg-primary/10"
              >
                <GraduationCap className="h-4 w-4 text-primary" />
                <span>Code Lab</span>
              </Button>
            </div>
          )}
          {/* Deploy button */}
          <div className="absolute bottom-4 right-4 z-10">
            <DeployButton projectTitle={projectTitle} />
          </div>
        </div>
      </div>

      {/* Mobile: tabs */}
      <div className="md:hidden flex-1 flex flex-col overflow-hidden">
        <Tabs defaultValue="chat" className="flex-1 flex flex-col">
          <TabsList className="mx-4 mt-2">
            <TabsTrigger value="chat" className="flex-1 gap-1.5">
              <MessageSquare className="h-3.5 w-3.5" />
              Chat
            </TabsTrigger>
            <TabsTrigger value="preview" className="flex-1 gap-1.5">
              <Monitor className="h-3.5 w-3.5" />
              Preview
            </TabsTrigger>
            <TabsTrigger value="learn" className="flex-1 gap-1.5">
              <GraduationCap className="h-3.5 w-3.5" />
              Learn
            </TabsTrigger>
          </TabsList>
          <TabsContent value="chat" className="flex-1 overflow-hidden">
            <ChatPanel projectId={projectId} onReadyToBuild={handleReadyToBuild} onEditRequest={handleEditRequest} />
          </TabsContent>
          <TabsContent value="preview" className="flex-1 overflow-hidden relative">
            <LivePreview />
            <div className="absolute bottom-4 right-4 z-10">
              <DeployButton projectTitle={projectTitle} />
            </div>
          </TabsContent>
          <TabsContent value="learn" className="flex-1 overflow-hidden flex items-center justify-center p-6">
            <Button variant="glow" size="lg" onClick={() => setShowCodeLab(true)} className="gap-2">
              <GraduationCap className="h-5 w-5" />
              Open Code Lab
            </Button>
          </TabsContent>
        </Tabs>
      </div>

      {/* Code Lab full-screen overlay */}
      {showCodeLab && (
        <CodeLab
          projectId={projectId}
          generatedCode={generatedCode}
          completedLessonIds={completedLessonIds}
          onClose={() => setShowCodeLab(false)}
          onLessonCompleted={(lessonId) =>
            setCompletedLessonIds((prev) => new Set(prev).add(lessonId))
          }
        />
      )}

    </div>
  );
}
