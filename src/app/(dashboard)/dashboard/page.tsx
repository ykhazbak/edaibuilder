"use client";

import { useEffect, useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { XpBar } from "@/components/dashboard/xp-bar";
import { ProjectCard } from "@/components/dashboard/project-card";
import { QuickStart } from "@/components/dashboard/quick-start";
import { RecentActivity } from "@/components/dashboard/recent-activity";
import type { Project, User } from "@/types/database";

interface ActivityItem {
  id: string;
  type: "project_created" | "project_deployed" | "xp_earned";
  title: string;
  description: string;
  timestamp: string;
}

export default function DashboardPage() {
  const [user, setUser] = useState<User | null>(null);
  const [projects, setProjects] = useState<Project[]>([]);
  const [activities, setActivities] = useState<ActivityItem[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadData() {
      const supabase = createClient();
      const {
        data: { user: authUser },
      } = await supabase.auth.getUser();

      if (!authUser) return;

      const [userRes, projectsRes, journalRes] = await Promise.all([
        supabase.from("users").select("*").eq("id", authUser.id).single(),
        supabase
          .from("projects")
          .select("*")
          .eq("user_id", authUser.id)
          .order("updated_at", { ascending: false }),
        supabase
          .from("founder_journal")
          .select("*")
          .eq("user_id", authUser.id)
          .order("created_at", { ascending: false })
          .limit(20),
      ]);

      if (userRes.data) setUser(userRes.data);
      if (projectsRes.data) setProjects(projectsRes.data);

      // Build activity feed from projects + journal entries
      const items: ActivityItem[] = [];

      if (projectsRes.data) {
        for (const p of projectsRes.data) {
          items.push({
            id: `project-${p.id}`,
            type: "project_created",
            title: p.title,
            description: "Project created",
            timestamp: p.created_at,
          });
          if (p.published_url) {
            items.push({
              id: `deploy-${p.id}`,
              type: "project_deployed",
              title: p.title,
              description: "Site deployed",
              timestamp: p.updated_at,
            });
          }
        }
      }

      if (journalRes.data) {
        // Group journal entries by activity_type + project_id + day to avoid spam
        const grouped = new Map<string, { totalXp: number; count: number; latestTimestamp: string; activityType: string }>();
        for (const j of journalRes.data) {
          if (j.xp_awarded <= 0) continue;
          const day = j.created_at.slice(0, 10); // YYYY-MM-DD
          const key = `${j.activity_type}-${j.project_id}-${day}`;
          const existing = grouped.get(key);
          if (existing) {
            existing.totalXp += j.xp_awarded;
            existing.count += 1;
            if (j.created_at > existing.latestTimestamp) {
              existing.latestTimestamp = j.created_at;
            }
          } else {
            grouped.set(key, {
              totalXp: j.xp_awarded,
              count: 1,
              latestTimestamp: j.created_at,
              activityType: j.activity_type,
            });
          }
        }

        for (const [key, g] of grouped) {
          const label = g.activityType === "pivot_game" ? "Pivot Game" : "First 10 Users";
          items.push({
            id: `xp-${key}`,
            type: "xp_earned",
            title: `+${g.totalXp} XP`,
            description: g.count > 1 ? `${label} (${g.count} rounds)` : label,
            timestamp: g.latestTimestamp,
          });
        }
      }

      // Sort by timestamp desc and take top 15
      items.sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime());
      setActivities(items.slice(0, 15));

      setLoading(false);
    }

    loadData();
  }, []);

  if (loading) {
    return (
      <div className="flex items-center justify-center h-full">
        <div className="animate-pulse text-muted-foreground">Loading your dashboard...</div>
      </div>
    );
  }

  return (
    <div className="p-6 lg:p-8 max-w-6xl mx-auto space-y-8">
      {/* Welcome */}
      <div>
        <h1 className="text-2xl font-bold tracking-tight">
          Hey{user ? `, ${user.display_name}` : ""}!
        </h1>
        <p className="text-muted-foreground mt-1">
          Ready to build something awesome today?
        </p>
      </div>

      {/* XP Bar */}
      {user && <XpBar xp={user.founder_xp} />}

      {/* Projects grid */}
      <div>
        <h2 className="text-lg font-semibold mb-4">Your Projects</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          <QuickStart />
          {projects.map((project) => (
            <ProjectCard
              key={project.id}
              project={project}
              onDeleted={(id) => setProjects((prev) => prev.filter((p) => p.id !== id))}
            />
          ))}
        </div>
        {projects.length === 0 && (
          <p className="text-sm text-muted-foreground mt-2">
            No projects yet. Click above to create your first one!
          </p>
        )}
      </div>

      {/* Recent Activity */}
      <RecentActivity activities={activities} />
    </div>
  );
}
