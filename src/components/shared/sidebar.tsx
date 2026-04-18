"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useState } from "react";
import {
  LayoutDashboard,
  FolderOpen,
  BookOpen,
  Settings,
  Sparkles,
  LogOut,
  Plus,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { ThemeToggle } from "@/components/shared/theme-toggle";
import { Tooltip } from "@/components/ui/tooltip";
import { createClient } from "@/lib/supabase/client";
import { toast } from "sonner";
import { useChatStore } from "@/stores/chat-store";
import { useBuildStore } from "@/stores/build-store";

const navigation = [
  { name: "Dashboard", href: "/dashboard", icon: LayoutDashboard },
  { name: "My Projects", href: "/dashboard?tab=projects", icon: FolderOpen },
  { name: "Founder's Journal", href: "/journal", icon: BookOpen },
  { name: "Settings", href: "/settings", icon: Settings },
];

export function Sidebar() {
  const pathname = usePathname();
  const router = useRouter();
  const [expanded, setExpanded] = useState(false);

  async function handleNewProject() {
    try {
      const supabase = createClient();
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) { router.push("/login"); return; }

      const { data: project, error } = await supabase
        .from("projects")
        .insert({
          user_id: user.id,
          title: "Untitled Project",
          description: "",
          phase: 1,
          deploy_target: "github_pages",
          status: "drafting",
        })
        .select()
        .single();

      if (error || !project) {
        toast.error("Couldn't create project. Try again!");
        return;
      }

      await supabase.from("conversations").insert({
        project_id: project.id,
        user_id: user.id,
        messages: [],
      });

      useChatStore.getState().reset();
      useBuildStore.getState().reset();
      router.push(`/projects/${project.id}`);
    } catch {
      toast.error("Something went wrong!");
    }
  }

  async function handleSignOut() {
    const supabase = createClient();
    await supabase.auth.signOut();
    toast.success("Signed out. See you next time!");
    router.push("/");
  }

  return (
    <aside
      onMouseEnter={() => setExpanded(true)}
      onMouseLeave={() => setExpanded(false)}
      className={cn(
        "flex h-screen flex-col border-r bg-card transition-[width] duration-200 ease-out",
        expanded ? "w-56" : "w-14"
      )}
    >
      {/* Logo */}
      <div className="flex h-16 items-center gap-2 border-b px-3 overflow-hidden">
        <Link href="/dashboard" className="flex items-center gap-2 group shrink-0">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-gradient-to-br from-[#7C3AED] to-[#A855F7] shadow group-hover:shadow-lg transition-shadow shrink-0">
            <Sparkles className="h-4 w-4 text-white" />
          </div>
          {expanded && (
            <span className="text-lg font-bold tracking-tight whitespace-nowrap">
              <span className="gradient-text">EdAI</span>
              <span className="text-foreground">Builder</span>
            </span>
          )}
        </Link>
      </div>

      {/* New project button */}
      <div className="p-2">
        {expanded ? (
          <Button variant="glow" size="sm" onClick={handleNewProject} className="w-full">
            <Plus className="h-4 w-4" />
            <span className="ml-1">New Project</span>
          </Button>
        ) : (
          <Tooltip content="New Project" side="right">
            <Button variant="glow" size="icon" onClick={handleNewProject} className="w-10 h-10 mx-auto">
              <Plus className="h-4 w-4" />
            </Button>
          </Tooltip>
        )}
      </div>

      {/* Nav links */}
      <nav className="flex-1 px-2 space-y-1">
        {navigation.map((item) => {
          const isActive =
            pathname === item.href || pathname.startsWith(item.href.split("?")[0]);

          const linkInner = (
            <Link
              href={item.href}
              className={cn(
                "flex items-center gap-3 rounded-lg py-2.5 text-sm font-medium transition-colors overflow-hidden",
                expanded ? "px-2.5 w-full" : "px-2 w-10 justify-center mx-auto",
                isActive
                  ? "bg-primary/10 text-primary"
                  : "text-muted-foreground hover:bg-secondary hover:text-foreground"
              )}
            >
              <item.icon className="h-4 w-4 shrink-0" />
              {expanded && (
                <span className="whitespace-nowrap">{item.name}</span>
              )}
            </Link>
          );

          return expanded ? (
            <div key={item.name}>{linkInner}</div>
          ) : (
            <Tooltip key={item.name} content={item.name} side="right">
              {linkInner}
            </Tooltip>
          );
        })}
      </nav>

      {/* Bottom section */}
      <div className="border-t p-2 space-y-2">
        <div className={cn("flex items-center", expanded ? "justify-between" : "flex-col gap-1")}>
          <ThemeToggle />
          {expanded ? (
            <Button variant="ghost" size="icon" onClick={handleSignOut} className="h-9 w-9">
              <LogOut className="h-4 w-4" />
            </Button>
          ) : (
            <Tooltip content="Sign Out" side="right">
              <Button variant="ghost" size="icon" onClick={handleSignOut} className="h-9 w-9">
                <LogOut className="h-4 w-4" />
              </Button>
            </Tooltip>
          )}
        </div>
      </div>
    </aside>
  );
}
