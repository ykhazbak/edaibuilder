"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { BuildWorkspace } from "@/components/builder/build-workspace";
import { useBuildStore } from "@/stores/build-store";
import { useChatStore } from "@/stores/chat-store";
import type { Project } from "@/types/database";

export default function ProjectPage() {
  const params = useParams();
  const projectId = params.id as string;
  const [project, setProject] = useState<Project | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Reset stores when switching projects
    useChatStore.getState().reset();
    useBuildStore.getState().reset();

    async function loadProject() {
      const supabase = createClient();

      // Load project
      const { data } = await supabase
        .from("projects")
        .select("*")
        .eq("id", projectId)
        .single();

      if (data) {
        setProject(data);
        // Restore generated HTML if it exists
        if (data.generated_html) {
          useBuildStore.getState().setGeneratedCode(data.generated_html);
        }
      }

      // Load conversation history
      const { data: convo } = await supabase
        .from("conversations")
        .select("messages")
        .eq("project_id", projectId)
        .single();

      if (convo?.messages && Array.isArray(convo.messages) && convo.messages.length > 0) {
        const chatStore = useChatStore.getState();
        for (const msg of convo.messages) {
          chatStore.addMessage({
            id: crypto.randomUUID(),
            role: msg.role,
            content: msg.content,
            timestamp: new Date(msg.timestamp || Date.now()),
          });
        }
      }

      setLoading(false);
    }

    if (projectId) loadProject();
  }, [projectId]);

  if (loading) {
    return (
      <div className="flex items-center justify-center h-full">
        <div className="animate-pulse text-muted-foreground">
          Loading project...
        </div>
      </div>
    );
  }

  if (!project) {
    return (
      <div className="flex items-center justify-center h-full">
        <div className="text-center">
          <h2 className="text-lg font-semibold mb-2">Project not found</h2>
          <p className="text-sm text-muted-foreground">
            This project doesn&apos;t exist or you don&apos;t have access.
          </p>
        </div>
      </div>
    );
  }

  return (
    <BuildWorkspace projectId={project.id} projectTitle={project.title} />
  );
}
