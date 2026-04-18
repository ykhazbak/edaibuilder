"use client";

import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Loader2, CheckCircle2, ArrowRight, Trophy } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import type { PivotGameScenario } from "@/types/founders-lab";

const TOTAL_ROUNDS = 3;
const XP_PER_ROUND = 25;

interface RoundResult {
  scenario: string;
  choice: string;
  feedback: string;
}

interface PivotGameProps {
  projectId?: string;
  projectTitle: string;
  projectDescription: string;
  onXpEarned: (amount: number) => void;
}

export function PivotGame({
  projectId,
  projectTitle,
  projectDescription,
  onXpEarned,
}: PivotGameProps) {
  const [scenario, setScenario] = useState<PivotGameScenario | null>(null);
  const [selectedChoice, setSelectedChoice] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [loadingFeedback, setLoadingFeedback] = useState(false);
  const [round, setRound] = useState(1);
  const [totalXp, setTotalXp] = useState(0);
  const [results, setResults] = useState<RoundResult[]>([]);
  const [gameComplete, setGameComplete] = useState(false);

  // Auto-start when the component mounts
  useEffect(() => {
    loadScenario();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  async function loadScenario() {
    setLoading(true);
    setScenario(null);
    setSelectedChoice(null);
    setFeedback(null);

    // Build context of previous scenarios so the AI doesn't repeat
    const previousScenarios = results.map((r) => r.scenario).join("; ");

    try {
      const res = await fetch("/api/founders-lab", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          activity: "pivot_game_scenario",
          projectTitle,
          projectDescription,
          previousScenarios,
          round,
        }),
      });
      const data = await res.json();
      if (data.scenario) {
        setScenario(data.scenario);
      }
    } catch {
      setScenario({
        scenario: `A bigger company just launched a similar ${projectTitle} app. What do you do?`,
        options: [
          { label: "A", text: "Add unique features they don't have" },
          { label: "B", text: "Focus on a smaller, specific audience" },
          { label: "C", text: "Partner with local businesses for promotion" },
        ],
      });
    } finally {
      setLoading(false);
    }
  }

  async function handleChoice(choice: string) {
    setSelectedChoice(choice);
    setLoadingFeedback(true);

    let feedbackText = "Great choice! In the real startup world, there's rarely a single right answer — what matters is thinking through the tradeoffs, which you just did!";
    try {
      const res = await fetch("/api/founders-lab", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          activity: "pivot_game_feedback",
          projectTitle,
          projectDescription,
          userInput: scenario?.scenario,
          choice,
        }),
      });
      const data = await res.json();
      feedbackText = data.feedback || feedbackText;
    } catch {
      // Use default feedbackText
    } finally {
      setFeedback(feedbackText);
      setLoadingFeedback(false);

      const roundXp = XP_PER_ROUND;
      setTotalXp((prev) => prev + roundXp);
      onXpEarned(roundXp);

      setResults((prev) => [
        ...prev,
        { scenario: scenario?.scenario || "", choice, feedback: feedbackText },
      ]);

      // Persist to founder_journal
      try {
        const supabase = createClient();
        const { data: { user } } = await supabase.auth.getUser();
        if (user && projectId) {
          await supabase.from("founder_journal").insert({
            user_id: user.id,
            project_id: projectId,
            activity_type: "pivot_game",
            question: scenario?.scenario || "",
            answer: `Round ${round}: Chose option ${choice}`,
            ai_feedback: feedbackText,
            xp_awarded: roundXp,
          });
        }
      } catch {
        // Non-blocking
      }
    }
  }

  function handleNextRound() {
    if (round >= TOTAL_ROUNDS) {
      setGameComplete(true);
      return;
    }
    setRound((r) => r + 1);
    loadScenario();
  }

  // Game complete - show summary
  if (gameComplete) {
    return (
      <div className="space-y-4 animate-slide-up">
        <div className="flex items-center justify-center gap-2 text-amber-500">
          <Trophy className="h-6 w-6" />
          <span className="font-bold text-lg">Pivot Game Complete!</span>
        </div>
        <Card>
          <CardContent className="p-4 text-center">
            <p className="text-2xl font-bold text-primary mb-1">+{totalXp} XP</p>
            <p className="text-sm text-muted-foreground">
              You tackled {TOTAL_ROUNDS} real startup scenarios like a pro founder!
            </p>
          </CardContent>
        </Card>
        <div className="space-y-3">
          <p className="text-xs font-medium text-muted-foreground uppercase tracking-wider">Your decisions:</p>
          {results.map((r, i) => (
            <Card key={i} className="border-border/50">
              <CardContent className="p-3">
                <p className="text-xs font-medium text-muted-foreground mb-1">Round {i + 1} — Option {r.choice}</p>
                <p className="text-xs text-muted-foreground/80 line-clamp-2">{r.scenario}</p>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    );
  }

  // Show feedback for current round with "Next" button
  if (feedback) {
    return (
      <div className="space-y-4 animate-slide-up">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2 text-green-500">
            <CheckCircle2 className="h-5 w-5" />
            <span className="font-semibold text-sm">+{XP_PER_ROUND} XP earned!</span>
          </div>
          <span className="text-xs text-muted-foreground">Round {round}/{TOTAL_ROUNDS}</span>
        </div>
        <Card>
          <CardContent className="p-4">
            <p className="text-sm leading-relaxed">{feedback}</p>
          </CardContent>
        </Card>
        <Button onClick={handleNextRound} className="w-full gap-2">
          {round >= TOTAL_ROUNDS ? (
            <>
              <Trophy className="h-4 w-4" />
              See Results
            </>
          ) : (
            <>
              Next Scenario
              <ArrowRight className="h-4 w-4" />
            </>
          )}
        </Button>
      </div>
    );
  }

  // Loading state
  if (!scenario) {
    return (
      <div className="flex flex-col items-center justify-center py-6 gap-2">
        <Loader2 className="h-5 w-5 animate-spin text-muted-foreground" />
        <p className="text-sm text-muted-foreground">
          {round === 1 ? "Generating a scenario for your project..." : `Loading round ${round}...`}
        </p>
      </div>
    );
  }

  // Scenario display
  return (
    <div className="space-y-4 animate-slide-up">
      {/* Round indicator */}
      <div className="flex items-center justify-between">
        <div className="flex gap-1">
          {Array.from({ length: TOTAL_ROUNDS }).map((_, i) => (
            <div
              key={i}
              className={`h-1.5 w-8 rounded-full transition-colors ${
                i < round ? "bg-primary" : "bg-muted"
              }`}
            />
          ))}
        </div>
        <span className="text-xs text-muted-foreground">Round {round}/{TOTAL_ROUNDS}</span>
      </div>

      <Card>
        <CardContent className="p-4">
          <p className="text-sm font-medium mb-1">The Scenario:</p>
          <p className="text-sm text-muted-foreground">{scenario.scenario}</p>
        </CardContent>
      </Card>

      <div className="space-y-2">
        <p className="text-xs font-medium text-muted-foreground uppercase tracking-wider">
          What&apos;s your move?
        </p>
        {scenario.options.map((option) => (
          <button
            key={option.label}
            onClick={() => handleChoice(option.label)}
            disabled={loadingFeedback}
            className="w-full text-left rounded-lg border p-3 text-sm hover:bg-secondary/50 transition-colors disabled:opacity-50 flex items-start gap-3"
          >
            <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-primary/10 text-primary text-xs font-bold">
              {option.label}
            </span>
            <span>{option.text}</span>
          </button>
        ))}
      </div>

      {loadingFeedback && (
        <div className="flex items-center justify-center gap-2 text-muted-foreground">
          <Loader2 className="h-4 w-4 animate-spin" />
          <span className="text-sm">Analyzing your strategy...</span>
        </div>
      )}
    </div>
  );
}
