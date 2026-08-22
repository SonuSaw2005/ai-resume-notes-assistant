import { createFileRoute, Link } from "@tanstack/react-router";
import { FileText, GraduationCap, ArrowRight, Target, ListChecks, PenLine } from "lucide-react";
import { Shell } from "@/components/Shell";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Mentor AI — Resume ATS Analysis & Study Generator" },
      {
        name: "description",
        content:
          "Two tracks, one assistant: score your resume against a job role, or turn notes into quizzes, exams and bullet summaries.",
      },
      { property: "og:title", content: "Mentor AI — Career & Study Assistant" },
      {
        property: "og:description",
        content: "Resume ATS analysis and study material generation in one place.",
      },
    ],
  }),
  component: Index,
});

function Index() {
  return (
    <Shell>
      <section className="pb-16 pt-6 text-center">
        <span className="inline-flex items-center gap-2 rounded-full border border-border bg-card/60 px-3 py-1 text-xs text-muted-foreground">
          <span className="size-1.5 rounded-full bg-primary" />
          AI career & study assistant
        </span>
        <h1 className="mx-auto mt-6 max-w-3xl text-4xl font-bold leading-[1.05] sm:text-6xl">
          Land the role. <span className="text-gradient">Ace the exam.</span>
        </h1>
        <p className="mx-auto mt-5 max-w-xl text-base text-muted-foreground">
          Pick a track. Upload your resume for an ATS breakdown against a target role, or drop your
          notes and generate quizzes, mock exams and bullet summaries.
        </p>
      </section>

      <section className="grid gap-6 md:grid-cols-2">
        <TrackCard
          to="/resume"
          icon={<FileText className="size-5" />}
          eyebrow="Track 01"
          title="Resume"
          body="Upload resume → select job role → ATS analysis → edit → improved resume."
          steps={["Upload resume", "Select job role", "ATS analysis", "Edit & export"]}
        />
        <TrackCard
          to="/notes"
          icon={<GraduationCap className="size-5" />}
          eyebrow="Track 02"
          title="Notes"
          body="Upload notes → generate quizzes, practice exams or bullet summaries."
          steps={["Upload notes", "Quiz", "Exam", "Bullet summary"]}
        />
      </section>

      <section className="mt-16 grid gap-4 sm:grid-cols-3">
        <Feature icon={<Target className="size-4" />} title="Role-matched scoring" body="Keyword gaps and section-level scores for the exact job you want." />
        <Feature icon={<PenLine className="size-4" />} title="Inline rewriting" body="Edit weak bullets with suggested, impact-first phrasing." />
        <Feature icon={<ListChecks className="size-4" />} title="Study on demand" body="Turn any set of notes into practice material in seconds." />
      </section>
    </Shell>
  );
}

function TrackCard({
  to,
  icon,
  eyebrow,
  title,
  body,
  steps,
}: {
  to: string;
  icon: React.ReactNode;
  eyebrow: string;
  title: string;
  body: string;
  steps: string[];
}) {
  return (
    <Link
      to={to}
      className="surface-panel group relative flex flex-col rounded-2xl p-7 transition-transform hover:-translate-y-1"
    >
      <div className="flex items-center gap-3">
        <span className="flex size-10 items-center justify-center rounded-xl bg-gradient-accent text-primary-foreground">
          {icon}
        </span>
        <span className="text-xs uppercase tracking-widest text-muted-foreground">{eyebrow}</span>
      </div>
      <h2 className="mt-5 text-2xl font-semibold">{title}</h2>
      <p className="mt-2 text-sm text-muted-foreground">{body}</p>
      <ul className="mt-5 space-y-2 text-sm">
        {steps.map((s) => (
          <li key={s} className="flex items-center gap-2 text-muted-foreground">
            <span className="size-1.5 rounded-full bg-primary" />
            {s}
          </li>
        ))}
      </ul>
      <span className="mt-6 inline-flex items-center gap-2 text-sm font-medium text-primary">
        Start <ArrowRight className="size-4 transition-transform group-hover:translate-x-1" />
      </span>
    </Link>
  );
}

function Feature({ icon, title, body }: { icon: React.ReactNode; title: string; body: string }) {
  return (
    <div className="rounded-xl border border-border bg-card/50 p-5">
      <span className="flex size-8 items-center justify-center rounded-lg bg-secondary text-primary">
        {icon}
      </span>
      <h3 className="mt-3 text-sm font-semibold">{title}</h3>
      <p className="mt-1 text-xs text-muted-foreground">{body}</p>
    </div>
  );
}
