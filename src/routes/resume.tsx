import { createFileRoute } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import { Shell, StepRail } from "@/components/Shell";
import { FileDrop } from "@/components/FileDrop";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Progress } from "@/components/ui/progress";
import { Badge } from "@/components/ui/badge";
import { Check, Download, Loader2, Sparkles } from "lucide-react";

export const Route = createFileRoute("/resume")({
  head: () => ({
    meta: [
      { title: "Resume ATS Analysis — Mentor AI" },
      {
        name: "description",
        content:
          "Upload a resume, choose a target job role, and get an ATS score with keyword gaps and rewritten bullets.",
      },
      { property: "og:title", content: "Resume ATS Analysis — Mentor AI" },
      {
        property: "og:description",
        content: "ATS scoring, keyword gaps and inline resume rewriting.",
      },
    ],
  }),
  component: ResumePage,
});

const ROLES = [
  "Frontend Engineer",
  "Backend Engineer",
  "Data Analyst",
  "Product Manager",
  "ML Engineer",
  "UX Designer",
];

const SECTIONS = [
  { label: "Keyword match", score: 62 },
  { label: "Formatting & parsing", score: 88 },
  { label: "Impact & metrics", score: 54 },
  { label: "Experience relevance", score: 76 },
];

const MISSING = ["TypeScript", "accessibility", "CI/CD", "unit testing", "design systems"];
const PRESENT = ["React", "REST APIs", "Git", "Agile"];

const DRAFT = `SUMMARY
Frontend developer with 3 years building web apps.

EXPERIENCE
• Worked on the company dashboard using React.
• Helped improve page speed.
• Was responsible for fixing bugs reported by users.`;

const IMPROVED = `SUMMARY
Frontend engineer (3 yrs) shipping accessible, typed React interfaces used by 40k+ monthly users.

EXPERIENCE
• Rebuilt the analytics dashboard in React + TypeScript, cutting render time 42% for 12k daily users.
• Reduced LCP from 4.1s to 1.6s via code-splitting and image pipeline work, lifting activation 9%.
• Introduced unit tests and CI checks, dropping user-reported regressions 35% quarter over quarter.`;

function ResumePage() {
  const [file, setFile] = useState<File | null>(null);
  const [role, setRole] = useState<string | null>(null);
  const [analyzing, setAnalyzing] = useState(false);
  const [analyzed, setAnalyzed] = useState(false);
  const [draft, setDraft] = useState(DRAFT);
  const [improved, setImproved] = useState(false);

  const overall = useMemo(
    () => Math.round(SECTIONS.reduce((a, s) => a + s.score, 0) / SECTIONS.length),
    [],
  );

  const step = improved ? 4 : analyzed ? 2 : role ? 1 : 0;

  const analyze = () => {
    setAnalyzing(true);
    setTimeout(() => {
      setAnalyzing(false);
      setAnalyzed(true);
    }, 1200);
  };

  return (
    <Shell>
      <header className="mb-8">
        <h1 className="text-3xl font-bold sm:text-4xl">Resume track</h1>
        <p className="mt-2 max-w-xl text-sm text-muted-foreground">
          Upload, target a role, review the ATS breakdown, then rewrite what's dragging you down.
        </p>
        <div className="mt-6">
          <StepRail
            steps={["Upload", "Job role", "ATS analysis", "Edit", "Improved"]}
            current={step}
          />
        </div>
      </header>

      <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.15fr)]">
        <div className="space-y-6">
          <Panel title="1 · Upload resume">
            <FileDrop
              accept=".pdf,.doc,.docx,.txt"
              label="Drop your resume here"
              hint="PDF, DOCX or TXT · up to 5 MB"
              onFile={setFile}
            />
          </Panel>

          <Panel title="2 · Select job role">
            <div className="flex flex-wrap gap-2">
              {ROLES.map((r) => (
                <button
                  key={r}
                  onClick={() => setRole(r)}
                  className={
                    "rounded-full border px-3.5 py-1.5 text-sm transition-colors " +
                    (role === r
                      ? "border-primary bg-primary/15 text-foreground"
                      : "border-border text-muted-foreground hover:border-primary/50 hover:text-foreground")
                  }
                >
                  {r}
                </button>
              ))}
            </div>
            <Button
              className="mt-5 w-full bg-gradient-accent font-semibold text-primary-foreground hover:opacity-90"
              disabled={!file || !role || analyzing}
              onClick={analyze}
            >
              {analyzing ? (
                <>
                  <Loader2 className="size-4 animate-spin" /> Analyzing…
                </>
              ) : (
                <>
                  <Sparkles className="size-4" /> Run ATS analysis
                </>
              )}
            </Button>
            {(!file || !role) && (
              <p className="mt-2 text-center text-xs text-muted-foreground">
                Add a resume and pick a role to continue.
              </p>
            )}
          </Panel>
        </div>

        <div className="space-y-6">
          <Panel title="3 · ATS analysis">
            {!analyzed ? (
              <EmptyState text="Your score, keyword gaps and section breakdown appear here." />
            ) : (
              <div className="space-y-6">
                <div className="flex items-center gap-5">
                  <div className="relative flex size-24 items-center justify-center rounded-full border-4 border-primary/25">
                    <span className="font-display text-2xl font-bold text-gradient">{overall}</span>
                  </div>
                  <div>
                    <p className="text-sm font-medium">ATS match for {role}</p>
                    <p className="mt-1 text-xs text-muted-foreground">
                      Above average parsing, weak on measurable impact.
                    </p>
                  </div>
                </div>

                <div className="space-y-3">
                  {SECTIONS.map((s) => (
                    <div key={s.label}>
                      <div className="mb-1 flex justify-between text-xs">
                        <span className="text-muted-foreground">{s.label}</span>
                        <span className="font-medium">{s.score}%</span>
                      </div>
                      <Progress value={s.score} className="h-1.5" />
                    </div>
                  ))}
                </div>

                <div className="grid gap-4 sm:grid-cols-2">
                  <KeywordList title="Missing keywords" items={MISSING} tone="missing" />
                  <KeywordList title="Detected" items={PRESENT} tone="present" />
                </div>
              </div>
            )}
          </Panel>

          <Panel title="4 · Edit resume">
            {!analyzed ? (
              <EmptyState text="Editing unlocks after the analysis." />
            ) : (
              <>
                <Textarea
                  value={draft}
                  onChange={(e) => setDraft(e.target.value)}
                  rows={10}
                  className="resize-none bg-background/60 font-mono text-xs leading-relaxed"
                />
                <div className="mt-4 flex flex-wrap gap-2">
                  <Button
                    className="bg-gradient-accent font-semibold text-primary-foreground hover:opacity-90"
                    onClick={() => {
                      setDraft(IMPROVED);
                      setImproved(true);
                    }}
                  >
                    <Sparkles className="size-4" /> Rewrite with AI
                  </Button>
                  <Button variant="outline" disabled={!improved}>
                    <Download className="size-4" /> Download improved resume
                  </Button>
                </div>
                {improved && (
                  <p className="mt-3 flex items-center gap-2 text-xs text-primary">
                    <Check className="size-3.5" /> Bullets rewritten with metrics and role keywords.
                  </p>
                )}
              </>
            )}
          </Panel>
        </div>
      </div>
    </Shell>
  );
}

function Panel({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="surface-panel rounded-2xl p-6">
      <h2 className="mb-4 text-sm font-semibold uppercase tracking-widest text-muted-foreground">
        {title}
      </h2>
      {children}
    </section>
  );
}

function EmptyState({ text }: { text: string }) {
  return (
    <div className="rounded-xl border border-dashed border-border px-6 py-10 text-center text-xs text-muted-foreground">
      {text}
    </div>
  );
}

function KeywordList({
  title,
  items,
  tone,
}: {
  title: string;
  items: string[];
  tone: "missing" | "present";
}) {
  return (
    <div>
      <p className="mb-2 text-xs font-medium text-muted-foreground">{title}</p>
      <div className="flex flex-wrap gap-1.5">
        {items.map((i) => (
          <Badge
            key={i}
            variant="outline"
            className={
              tone === "missing"
                ? "border-accent/50 bg-accent/10 text-accent"
                : "border-primary/50 bg-primary/10 text-primary"
            }
          >
            {i}
          </Badge>
        ))}
      </div>
    </div>
  );
}
