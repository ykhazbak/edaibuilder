"use client";

import { useState } from "react";
import { ArrowLeft, ArrowRight, Trophy, X, Lightbulb, Search, Code2, CircleHelp, Sparkles, CheckCircle2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { cn } from "@/lib/utils";
import { createClient } from "@/lib/supabase/client";
import { toast } from "sonner";
import {
  MODULES,
  type Module,
  type Lesson,
  type LessonStep,
} from "@/lib/learn/modules";

interface CodeLabProps {
  projectId: string;
  generatedCode: string;
  completedLessonIds: Set<string>;
  onClose: () => void;
  onLessonCompleted: (lessonId: string, xp: number) => void;
}

type View =
  | { type: "modules" }
  | { type: "module"; moduleId: string }
  | { type: "lesson"; moduleId: string; lessonId: string };

export function CodeLab({ projectId, generatedCode, completedLessonIds, onClose, onLessonCompleted }: CodeLabProps) {
  const [view, setView] = useState<View>({ type: "modules" });

  function openModule(moduleId: string) {
    setView({ type: "module", moduleId });
  }

  function openLesson(moduleId: string, lessonId: string) {
    setView({ type: "lesson", moduleId, lessonId });
  }

  function backToModules() {
    setView({ type: "modules" });
  }

  function backToModule() {
    if (view.type === "lesson") {
      setView({ type: "module", moduleId: view.moduleId });
    }
  }

  return (
    <div className="fixed inset-0 z-50 bg-background flex flex-col">
      {/* Top bar */}
      <header className="flex items-center justify-between border-b px-6 py-3 bg-card">
        <div className="flex items-center gap-3">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-[#7C3AED] to-[#A855F7]">
            <Sparkles className="h-5 w-5 text-white" />
          </div>
          <div>
            <h1 className="text-base font-bold">Code Lab</h1>
            <p className="text-xs text-muted-foreground">Learn how YOUR site works</p>
          </div>
        </div>
        <Button variant="ghost" size="sm" onClick={onClose} className="gap-2">
          <ArrowLeft className="h-4 w-4" />
          Back to Builder
        </Button>
      </header>

      {/* Content */}
      <div className="flex-1 overflow-y-auto">
        {view.type === "modules" && (
          <ModulesView
            modules={MODULES}
            completedLessonIds={completedLessonIds}
            onSelect={openModule}
          />
        )}
        {view.type === "module" && (
          <ModuleView
            module={MODULES.find((m) => m.id === view.moduleId)!}
            completedLessonIds={completedLessonIds}
            onBack={backToModules}
            onSelectLesson={(lessonId) => openLesson(view.moduleId, lessonId)}
          />
        )}
        {view.type === "lesson" && (
          <LessonView
            key={`${view.moduleId}-${view.lessonId}`}
            projectId={projectId}
            module={MODULES.find((m) => m.id === view.moduleId)!}
            lesson={MODULES.find((m) => m.id === view.moduleId)!.lessons.find((l) => l.id === view.lessonId)!}
            generatedCode={generatedCode}
            alreadyCompleted={completedLessonIds.has(view.lessonId)}
            onBack={backToModule}
            onCompleted={(xp) => onLessonCompleted(view.lessonId, xp)}
            onNextLesson={() => {
              const module = MODULES.find((m) => m.id === view.moduleId)!;
              const idx = module.lessons.findIndex((l) => l.id === view.lessonId);
              const next = module.lessons[idx + 1];
              if (next) openLesson(view.moduleId, next.id);
              else backToModule();
            }}
          />
        )}
      </div>
    </div>
  );
}

// ============================================
// MODULES LIST VIEW
// ============================================
function ModulesView({
  modules,
  completedLessonIds,
  onSelect,
}: {
  modules: Module[];
  completedLessonIds: Set<string>;
  onSelect: (id: string) => void;
}) {
  return (
    <div className="max-w-4xl mx-auto px-6 py-8">
      <div className="mb-8 text-center">
        <h2 className="text-3xl font-bold tracking-tight mb-2">
          Welcome to Code Lab! 🚀
        </h2>
        <p className="text-muted-foreground max-w-xl mx-auto">
          Pick a topic and learn how your website actually works. Each lesson uses examples from YOUR own code!
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {modules.map((module) => {
          const totalLessons = module.lessons.length;
          const completed = module.lessons.filter((l) => completedLessonIds.has(l.id)).length;
          const totalXp = module.lessons.reduce((sum, l) => sum + l.xp, 0);
          const isComplete = completed === totalLessons && totalLessons > 0;
          return (
            <button
              key={module.id}
              onClick={() => onSelect(module.id)}
              className="text-left group"
            >
              <Card className="h-full hover:shadow-lg transition-all duration-300 hover:-translate-y-1 overflow-hidden">
                <div
                  className="h-2"
                  style={{ background: module.color }}
                />
                <CardContent className="p-5">
                  <div className="flex items-start gap-3 mb-3">
                    <div
                      className="flex h-12 w-12 items-center justify-center rounded-xl text-2xl shrink-0"
                      style={{ background: `${module.color}15` }}
                    >
                      {module.emoji}
                    </div>
                    <div className="flex-1 min-w-0">
                      <h3 className="font-semibold text-base mb-1 flex items-center gap-2">
                        {module.title}
                        {isComplete && <CheckCircle2 className="h-4 w-4 text-green-500" />}
                      </h3>
                      <p className="text-xs text-muted-foreground line-clamp-2">
                        {module.description}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center justify-between text-xs text-muted-foreground">
                    <span>
                      {completed}/{totalLessons} lessons
                    </span>
                    <span className="flex items-center gap-1 font-medium" style={{ color: module.color }}>
                      <Trophy className="h-3 w-3" />
                      {totalXp} XP
                    </span>
                  </div>
                  {/* Progress bar */}
                  <div className="mt-2 h-1.5 w-full rounded-full bg-muted overflow-hidden">
                    <div
                      className="h-full rounded-full transition-all"
                      style={{
                        width: `${totalLessons > 0 ? (completed / totalLessons) * 100 : 0}%`,
                        background: module.color,
                      }}
                    />
                  </div>
                </CardContent>
              </Card>
            </button>
          );
        })}
      </div>
    </div>
  );
}

// ============================================
// MODULE DETAIL VIEW
// ============================================
function ModuleView({
  module,
  completedLessonIds,
  onBack,
  onSelectLesson,
}: {
  module: Module;
  completedLessonIds: Set<string>;
  onBack: () => void;
  onSelectLesson: (id: string) => void;
}) {
  return (
    <div className="max-w-3xl mx-auto px-6 py-8">
      <Button variant="ghost" size="sm" onClick={onBack} className="mb-4 gap-2">
        <ArrowLeft className="h-4 w-4" />
        All Modules
      </Button>

      <div className="flex items-center gap-4 mb-2">
        <div
          className="flex h-16 w-16 items-center justify-center rounded-2xl text-3xl shrink-0"
          style={{ background: `${module.color}15` }}
        >
          {module.emoji}
        </div>
        <div>
          <h2 className="text-2xl font-bold">{module.title}</h2>
          <p className="text-sm text-muted-foreground">{module.description}</p>
        </div>
      </div>

      <div className="space-y-3 mt-8">
        <p className="text-xs uppercase tracking-wider text-muted-foreground font-medium">
          Lessons
        </p>
        {module.lessons.map((lesson, i) => {
          const isComplete = completedLessonIds.has(lesson.id);
          return (
            <button
              key={lesson.id}
              onClick={() => onSelectLesson(lesson.id)}
              className="w-full text-left"
            >
              <Card className="hover:shadow-md transition-all hover:border-primary/40">
                <CardContent className="p-4 flex items-center gap-4">
                  <div
                    className={cn(
                      "flex h-10 w-10 items-center justify-center rounded-full text-sm font-bold shrink-0",
                      isComplete
                        ? "bg-green-500 text-white"
                        : "bg-muted text-muted-foreground"
                    )}
                  >
                    {isComplete ? <CheckCircle2 className="h-5 w-5" /> : i + 1}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-0.5">
                      <span className="text-base">{lesson.emoji}</span>
                      <h3 className="font-medium text-sm">{lesson.title}</h3>
                    </div>
                    <p className="text-xs text-muted-foreground">
                      ~{lesson.estimatedMinutes} min · {lesson.xp} XP · {lesson.steps.length} steps
                    </p>
                  </div>
                  <ArrowRight className="h-4 w-4 text-muted-foreground shrink-0" />
                </CardContent>
              </Card>
            </button>
          );
        })}
      </div>
    </div>
  );
}

// ============================================
// LESSON PLAYER
// ============================================
function LessonView({
  projectId,
  module,
  lesson,
  generatedCode,
  alreadyCompleted,
  onBack,
  onCompleted,
  onNextLesson,
}: {
  projectId: string;
  module: Module;
  lesson: Lesson;
  generatedCode: string;
  alreadyCompleted: boolean;
  onBack: () => void;
  onCompleted: (xp: number) => void;
  onNextLesson: () => void;
}) {
  const [stepIndex, setStepIndex] = useState(0);
  const [completed, setCompleted] = useState(alreadyCompleted);
  const [xpGained, setXpGained] = useState(0);

  const totalSteps = lesson.steps.length;
  const step = lesson.steps[stepIndex];
  const progress = ((stepIndex + 1) / totalSteps) * 100;
  const isLastStep = stepIndex === totalSteps - 1;

  async function handleNext(stepXp = 0) {
    if (isLastStep) {
      // Lesson complete
      setCompleted(true);
      setXpGained(lesson.xp);

      if (!alreadyCompleted) {
        // Persist to founder_journal
        try {
          const supabase = createClient();
          const { data: { user } } = await supabase.auth.getUser();
          if (user) {
            await supabase.from("founder_journal").insert({
              user_id: user.id,
              project_id: projectId,
              activity_type: `lesson_${module.id}`,
              question: lesson.title,
              answer: `Completed ${lesson.steps.length} steps`,
              ai_feedback: "",
              xp_awarded: lesson.xp,
            });
          }
          onCompleted(lesson.xp);
          toast.success(`+${lesson.xp} XP earned!`);
        } catch {
          // Non-blocking
        }
      }
    } else {
      setStepIndex(stepIndex + 1);
    }
  }

  function handlePrev() {
    if (stepIndex > 0) setStepIndex(stepIndex - 1);
  }

  if (completed) {
    return (
      <div className="max-w-2xl mx-auto px-6 py-12 text-center">
        <div className="inline-flex h-20 w-20 items-center justify-center rounded-full mb-6" style={{ background: `${module.color}20` }}>
          <Trophy className="h-10 w-10" style={{ color: module.color }} />
        </div>
        <h2 className="text-3xl font-bold mb-3">Lesson Complete! 🎉</h2>
        <p className="text-muted-foreground mb-2">
          You finished <span className="font-semibold text-foreground">{lesson.title}</span>
        </p>
        {xpGained > 0 && (
          <p className="text-2xl font-bold mb-8" style={{ color: module.color }}>
            +{xpGained} XP
          </p>
        )}
        <div className="flex items-center justify-center gap-3">
          <Button variant="outline" onClick={onBack}>
            <ArrowLeft className="h-4 w-4" />
            Back to module
          </Button>
          <Button variant="glow" onClick={onNextLesson}>
            Next lesson
            <ArrowRight className="h-4 w-4" />
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-3xl mx-auto px-6 py-6">
      {/* Header */}
      <div className="flex items-center justify-between mb-2">
        <Button variant="ghost" size="sm" onClick={onBack} className="gap-2 -ml-3">
          <ArrowLeft className="h-4 w-4" />
          {module.title}
        </Button>
        <span className="text-xs text-muted-foreground">
          Step {stepIndex + 1} / {totalSteps}
        </span>
      </div>

      {/* Lesson title */}
      <div className="flex items-center gap-2 mb-3">
        <span className="text-2xl">{lesson.emoji}</span>
        <h2 className="text-xl font-bold">{lesson.title}</h2>
      </div>

      {/* Progress bar */}
      <div className="h-1.5 w-full rounded-full bg-muted overflow-hidden mb-8">
        <div
          className="h-full rounded-full transition-all duration-500"
          style={{ width: `${progress}%`, background: module.color }}
        />
      </div>

      {/* Step content */}
      <div className="mb-8 min-h-[300px]">
        <StepContent step={step} generatedCode={generatedCode} moduleColor={module.color} />
      </div>

      {/* Navigation */}
      <div className="flex items-center justify-between">
        <Button
          variant="outline"
          onClick={handlePrev}
          disabled={stepIndex === 0}
          className="gap-2"
        >
          <ArrowLeft className="h-4 w-4" />
          Back
        </Button>
        <Button variant="glow" onClick={() => handleNext()} className="gap-2">
          {isLastStep ? "Finish lesson" : "Continue"}
          <ArrowRight className="h-4 w-4" />
        </Button>
      </div>
    </div>
  );
}

// ============================================
// STEP CONTENT (one of: explain, spot, try, quiz)
// ============================================
function StepContent({
  step,
  generatedCode,
  moduleColor,
}: {
  step: LessonStep;
  generatedCode: string;
  moduleColor: string;
}) {
  if (step.type === "explain") return <ExplainStep step={step} color={moduleColor} />;
  if (step.type === "spot") return <SpotStep step={step} generatedCode={generatedCode} color={moduleColor} />;
  if (step.type === "try") return <TryStep step={step} color={moduleColor} />;
  if (step.type === "quiz") return <QuizStep step={step} color={moduleColor} />;
  return null;
}

// --- Explain step ---
function ExplainStep({
  step,
  color,
}: {
  step: Extract<LessonStep, { type: "explain" }>;
  color: string;
}) {
  return (
    <div className="space-y-5 animate-slide-up">
      <div className="flex items-center gap-2 text-xs uppercase tracking-wider font-semibold" style={{ color }}>
        <Lightbulb className="h-3.5 w-3.5" />
        Concept
      </div>
      <h3 className="text-2xl font-bold leading-tight">{step.title}</h3>
      {step.analogy && (
        <Card style={{ borderColor: `${color}40`, background: `${color}08` }}>
          <CardContent className="p-4">
            <p className="text-sm italic">{step.analogy}</p>
          </CardContent>
        </Card>
      )}
      <p className="text-base leading-relaxed whitespace-pre-line">{renderMarkdownLite(step.body)}</p>
    </div>
  );
}

// --- Spot step (find this in your code) ---
function SpotStep({
  step,
  generatedCode,
  color,
}: {
  step: Extract<LessonStep, { type: "spot" }>;
  generatedCode: string;
  color: string;
}) {
  const matches = findInCode(generatedCode, step.lookFor);
  const [showCode, setShowCode] = useState(false);

  return (
    <div className="space-y-5 animate-slide-up">
      <div className="flex items-center gap-2 text-xs uppercase tracking-wider font-semibold" style={{ color }}>
        <Search className="h-3.5 w-3.5" />
        Spot it in YOUR code
      </div>
      <h3 className="text-2xl font-bold leading-tight">{step.title}</h3>
      <p className="text-base leading-relaxed">{renderMarkdownLite(step.body)}</p>

      <Card>
        <CardContent className="p-4">
          {!generatedCode ? (
            <p className="text-sm text-muted-foreground italic">
              Once you build your site, real examples from your code will appear here!
            </p>
          ) : matches.length === 0 ? (
            <p className="text-sm text-muted-foreground">
              We couldn&apos;t find <code className="px-1.5 py-0.5 rounded bg-muted text-xs">{step.lookFor}</code> in your site yet — but it&apos;s usually in similar projects!
            </p>
          ) : (
            <>
              <p className="text-xs font-semibold mb-2" style={{ color }}>
                ✓ Found {matches.length} example{matches.length === 1 ? "" : "s"} in YOUR code!
              </p>
              <div className="space-y-2 max-h-60 overflow-y-auto">
                {matches.slice(0, 3).map((m, i) => (
                  <pre
                    key={i}
                    className="text-xs font-mono bg-muted/50 rounded p-3 overflow-x-auto whitespace-pre-wrap break-all"
                  >
                    <span className="text-muted-foreground">…</span>
                    {highlightMatch(m, step.lookFor)}
                    <span className="text-muted-foreground">…</span>
                  </pre>
                ))}
              </div>
              {matches.length > 3 && (
                <button
                  onClick={() => setShowCode(!showCode)}
                  className="text-xs text-primary mt-2 hover:underline"
                >
                  {showCode ? "Show fewer" : `+ ${matches.length - 3} more matches`}
                </button>
              )}
              {showCode && matches.length > 3 && (
                <div className="space-y-2 max-h-60 overflow-y-auto mt-2">
                  {matches.slice(3).map((m, i) => (
                    <pre
                      key={i}
                      className="text-xs font-mono bg-muted/50 rounded p-3 overflow-x-auto whitespace-pre-wrap break-all"
                    >
                      <span className="text-muted-foreground">…</span>
                      {highlightMatch(m, step.lookFor)}
                      <span className="text-muted-foreground">…</span>
                    </pre>
                  ))}
                </div>
              )}
            </>
          )}
        </CardContent>
      </Card>

      {step.hint && (
        <div className="flex items-start gap-2 text-xs text-muted-foreground">
          <Lightbulb className="h-3.5 w-3.5 shrink-0 mt-0.5" />
          <span>{step.hint}</span>
        </div>
      )}
    </div>
  );
}

// --- Try step (interactive code editor) ---
function TryStep({
  step,
  color,
}: {
  step: Extract<LessonStep, { type: "try" }>;
  color: string;
}) {
  const [code, setCode] = useState(step.startingCode);
  const [previewCode, setPreviewCode] = useState(step.startingCode);

  return (
    <div className="space-y-4 animate-slide-up">
      <div className="flex items-center gap-2 text-xs uppercase tracking-wider font-semibold" style={{ color }}>
        <Code2 className="h-3.5 w-3.5" />
        Try it yourself
      </div>
      <h3 className="text-2xl font-bold leading-tight">{step.title}</h3>
      <p className="text-base leading-relaxed">{step.body}</p>

      <Card style={{ borderColor: `${color}40`, background: `${color}08` }}>
        <CardContent className="p-3">
          <p className="text-xs font-semibold mb-1" style={{ color }}>🎯 Goal:</p>
          <p className="text-sm">{step.goal}</p>
        </CardContent>
      </Card>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
        <div>
          <p className="text-xs font-semibold mb-1.5 text-muted-foreground">CODE</p>
          <textarea
            value={code}
            onChange={(e) => setCode(e.target.value)}
            className="w-full h-64 font-mono text-xs p-3 rounded-lg border bg-card resize-none focus:outline-none focus:ring-2 focus:ring-primary/50"
            spellCheck={false}
          />
          <Button onClick={() => setPreviewCode(code)} className="mt-2 w-full gap-2" variant="glow" size="sm">
            <Sparkles className="h-3.5 w-3.5" />
            Run code
          </Button>
        </div>
        <div>
          <p className="text-xs font-semibold mb-1.5 text-muted-foreground">PREVIEW</p>
          <div className="w-full h-64 rounded-lg border bg-white overflow-hidden">
            <iframe
              srcDoc={previewCode}
              className="w-full h-full"
              sandbox="allow-scripts"
              title="Try it preview"
            />
          </div>
        </div>
      </div>
    </div>
  );
}

// --- Quiz step ---
function QuizStep({
  step,
  color,
}: {
  step: Extract<LessonStep, { type: "quiz" }>;
  color: string;
}) {
  const [selected, setSelected] = useState<number | null>(null);
  const isCorrect = selected === step.correctIndex;

  return (
    <div className="space-y-5 animate-slide-up">
      <div className="flex items-center gap-2 text-xs uppercase tracking-wider font-semibold" style={{ color }}>
        <CircleHelp className="h-3.5 w-3.5" />
        Quick check
      </div>
      <h3 className="text-2xl font-bold leading-tight">{step.question}</h3>

      <div className="space-y-2">
        {step.options.map((option, i) => {
          const isSelected = selected === i;
          const isThisCorrect = i === step.correctIndex;
          const showResult = selected !== null;

          return (
            <button
              key={i}
              onClick={() => selected === null && setSelected(i)}
              disabled={selected !== null}
              className={cn(
                "w-full text-left rounded-lg border p-3 text-sm transition-all flex items-center gap-3",
                showResult && isThisCorrect && "border-green-500 bg-green-500/10",
                showResult && isSelected && !isThisCorrect && "border-red-500 bg-red-500/10",
                !showResult && "hover:bg-secondary/50 hover:border-primary/40",
                selected !== null && !isSelected && !isThisCorrect && "opacity-50"
              )}
            >
              <span className={cn(
                "flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-xs font-bold",
                showResult && isThisCorrect && "bg-green-500 text-white",
                showResult && isSelected && !isThisCorrect && "bg-red-500 text-white",
                !showResult && "bg-primary/10 text-primary"
              )}>
                {String.fromCharCode(65 + i)}
              </span>
              <span>{option}</span>
            </button>
          );
        })}
      </div>

      {selected !== null && (
        <Card className={cn(
          "animate-slide-up",
          isCorrect ? "border-green-500/40 bg-green-500/5" : "border-amber-500/40 bg-amber-500/5"
        )}>
          <CardContent className="p-4">
            <p className="text-sm font-semibold mb-1">
              {isCorrect ? "✓ Correct!" : "Not quite — here's why:"}
            </p>
            <p className="text-sm">{step.explanation}</p>
          </CardContent>
        </Card>
      )}
    </div>
  );
}

// ============================================
// HELPERS
// ============================================
function findInCode(code: string, needle: string): string[] {
  if (!code || !needle) return [];
  const lower = code.toLowerCase();
  const lowerNeedle = needle.toLowerCase();
  const matches: string[] = [];
  let pos = 0;
  while ((pos = lower.indexOf(lowerNeedle, pos)) !== -1 && matches.length < 8) {
    // Grab ~80 chars of context around the match
    const start = Math.max(0, pos - 30);
    const end = Math.min(code.length, pos + needle.length + 50);
    matches.push(code.slice(start, end).trim());
    pos += needle.length;
  }
  return matches;
}

function highlightMatch(snippet: string, needle: string) {
  const lowerSnippet = snippet.toLowerCase();
  const lowerNeedle = needle.toLowerCase();
  const idx = lowerSnippet.indexOf(lowerNeedle);
  if (idx === -1) return snippet;
  return (
    <>
      {snippet.slice(0, idx)}
      <mark className="bg-yellow-300 dark:bg-yellow-500/40 text-foreground px-0.5 rounded">
        {snippet.slice(idx, idx + needle.length)}
      </mark>
      {snippet.slice(idx + needle.length)}
    </>
  );
}

// Tiny markdown-ish renderer for **bold** and `code`
function renderMarkdownLite(text: string) {
  const parts: (string | React.ReactNode)[] = [];
  const regex = /(\*\*([^*]+)\*\*|`([^`]+)`)/g;
  let lastIdx = 0;
  let match: RegExpExecArray | null;
  let key = 0;
  while ((match = regex.exec(text)) !== null) {
    if (match.index > lastIdx) parts.push(text.slice(lastIdx, match.index));
    if (match[2]) parts.push(<strong key={key++}>{match[2]}</strong>);
    else if (match[3]) parts.push(<code key={key++} className="px-1.5 py-0.5 rounded bg-muted text-sm font-mono">{match[3]}</code>);
    lastIdx = match.index + match[0].length;
  }
  if (lastIdx < text.length) parts.push(text.slice(lastIdx));
  return <>{parts}</>;
}
