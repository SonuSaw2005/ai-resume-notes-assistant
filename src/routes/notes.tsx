import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { Shell, StepRail } from "@/components/Shell";
import { FileDrop } from "@/components/FileDrop";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Input } from "@/components/ui/input";
import {
  BrainCircuit,
  ClipboardList,
  List,
  Loader2,
  Sparkles,
  Timer,
  Send,
  AlertCircle,
  Key,
  FileText,
  CheckCircle2,
  XCircle,
} from "lucide-react";
import { toast } from "sonner";

export const Route = createFileRoute("/notes")({
  head: () => ({
    meta: [
      { title: "Study Generator from Notes — Mentor AI" },
      {
        name: "description",
        content:
          "Upload your notes and generate practice quizzes, timed mock exams and bullet summaries instantly.",
      },
      { property: "og:title", content: "Study Generator from Notes — Mentor AI" },
      {
        property: "og:description",
        content: "Turn class notes into quizzes, exams and bullet summaries.",
      },
    ],
  }),
  component: NotesPage,
});

const DEFAULT_QUIZ = [
  {
    q: "Which data structure gives O(1) average lookup by key?",
    options: ["Linked list", "Hash table", "Binary heap", "Queue"],
    answer: 1,
  },
  {
    q: "Normalization in databases primarily reduces…",
    options: ["Query speed", "Redundancy", "Index size", "Disk cost"],
    answer: 1,
  },
  {
    q: "A process moves from Ready to Running when…",
    options: ["I/O completes", "It is scheduled on the CPU", "It calls exit()", "Its quantum ends"],
    answer: 1,
  },
];

const DEFAULT_EXAM = [
  { marks: 2, text: "Define time complexity and state the complexity of binary search." },
  { marks: 5, text: "Compare process and thread with respect to memory and scheduling." },
  { marks: 5, text: "Explain 3NF with an example table before and after normalization." },
  { marks: 8, text: "Design a caching layer for a read-heavy API. Justify eviction policy." },
];

const DEFAULT_BULLETS = [
  {
    heading: "Complexity basics",
    points: [
      "Big-O describes worst-case growth, not raw runtime.",
      "Binary search is O(log n) and requires a sorted input.",
      "Hash lookups average O(1) but degrade to O(n) with collisions.",
    ],
  },
  {
    heading: "Databases",
    points: [
      "Normalization removes redundancy; denormalization buys read speed.",
      "3NF: every non-key attribute depends only on the primary key.",
      "Indexes speed reads and slow writes.",
    ],
  },
  {
    heading: "Operating systems",
    points: [
      "Threads share address space; processes do not.",
      "Context switch cost is why thread pools exist.",
      "Deadlock needs all four Coffman conditions at once.",
    ],
  },
];

// Helper to dynamically load external scripts from CDN
const loadScript = (src: string): Promise<void> => {
  return new Promise((resolve, reject) => {
    if (document.querySelector(`script[src="${src}"]`)) {
      resolve();
      return;
    }
    const script = document.createElement("script");
    script.src = src;
    script.onload = () => resolve();
    script.onerror = () => reject(new Error(`Failed to load script ${src}`));
    document.head.appendChild(script);
  });
};

// Client-side text extraction supporting PDF, DOCX, TXT, and MD
async function extractTextFromFile(file: File): Promise<string> {
  const extension = file.name.split(".").pop()?.toLowerCase();

  if (extension === "txt" || extension === "md") {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = (e) => resolve((e.target?.result as string) || "");
      reader.onerror = (e) => reject(e);
      reader.readAsText(file);
    });
  }

  if (extension === "pdf") {
    await loadScript("https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.4.120/pdf.min.js");
    // @ts-ignore
    const pdfjsLib = window.pdfjsLib;
    pdfjsLib.GlobalWorkerOptions.workerSrc = "https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.4.120/pdf.worker.min.js";

    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = async (e) => {
        try {
          const typedarray = new Uint8Array(e.target?.result as ArrayBuffer);
          const pdf = await pdfjsLib.getDocument(typedarray).promise;
          let fullText = "";
          for (let i = 1; i <= pdf.numPages; i++) {
            const page = await pdf.getPage(i);
            const textContent = await page.getTextContent();
            // @ts-ignore
            const pageText = textContent.items.map((item: any) => item.str).join(" ");
            fullText += pageText + "\n";
          }
          resolve(fullText);
        } catch (err) {
          reject(err);
        }
      };
      reader.onerror = (err) => reject(err);
      reader.readAsArrayBuffer(file);
    });
  }

  if (extension === "docx") {
    await loadScript("https://cdnjs.cloudflare.com/ajax/libs/mammoth/1.6.0/mammoth.browser.min.js");
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = async (e) => {
        try {
          const arrayBuffer = e.target?.result as ArrayBuffer;
          // @ts-ignore
          const result = await window.mammoth.extractRawText({ arrayBuffer });
          resolve(result.value);
        } catch (err) {
          reject(err);
        }
      };
      reader.onerror = (err) => reject(err);
      reader.readAsArrayBuffer(file);
    });
  }

  throw new Error(`Unsupported file type: .${extension}`);
}

// Paste your Gemini API Key here (or set VITE_GEMINI_API_KEY in your .env file)
const HARDCODED_API_KEY = "";

// Helper to make API requests to Gemini model
async function callGemini(apiKey: string, prompt: string, jsonMode = false): Promise<string> {
  const url = `https://generativelanguage.googleapis.com/v1beta/models/gemini-3.6-flash:generateContent?key=${apiKey}`;
  const response = await fetch(url, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      contents: [{ parts: [{ text: prompt }] }],
      generationConfig: jsonMode ? { responseMimeType: "application/json" } : undefined,
    }),
  });

  if (!response.ok) {
    const errorData = await response.json().catch(() => ({}));
    throw new Error(errorData.error?.message || `API error: ${response.status}`);
  }

  const data = await response.json();
  const text = data.candidates?.[0]?.content?.parts?.[0]?.text;
  if (!text) {
    throw new Error("No response content from Gemini API");
  }
  return text;
}

function NotesPage() {
  const [file, setFile] = useState<File | null>(null);
  const [loading, setLoading] = useState(false);
  const [generated, setGenerated] = useState(false);
  const [picked, setPicked] = useState<Record<number, number>>({});
  const [extractedText, setExtractedText] = useState<string>("");
  const [apiKey, setApiKey] = useState<string>(() => {
    if (typeof window !== "undefined") {
      return (
        (import.meta.env["VITE_GEMINI_API_KEY"] as string) ||
        HARDCODED_API_KEY ||
        localStorage.getItem("gemini_api_key") ||
        ""
      );
    }
    return "";
  });

  const [quizData, setQuizData] = useState<typeof DEFAULT_QUIZ>(DEFAULT_QUIZ);
  const [examData, setExamData] = useState<typeof DEFAULT_EXAM>(DEFAULT_EXAM);
  const [bulletsData, setBulletsData] = useState<typeof DEFAULT_BULLETS>(DEFAULT_BULLETS);

  // Q&A states
  const [chatQuestion, setChatQuestion] = useState("");
  const [chatHistory, setChatHistory] = useState<Array<{
    question: string;
    answer: string;
    score: number;
    loading?: boolean;
  }>>([]);
  const [chatLoading, setChatLoading] = useState(false);

  const handleSaveApiKey = (key: string) => {
    setApiKey(key);
    if (typeof window !== "undefined") {
      localStorage.setItem("gemini_api_key", key);
    }
  };

  const generate = async () => {
    if (!file) return;
    setLoading(true);
    try {
      const text = await extractTextFromFile(file);
      setExtractedText(text);

      if (!apiKey) {
        toast.info("No Gemini API key provided. Using default study content.", {
          description: "Enter an API Key in the left panel to generate custom material based on your notes.",
        });
        setQuizData(DEFAULT_QUIZ);
        setExamData(DEFAULT_EXAM);
        setBulletsData(DEFAULT_BULLETS);
        setGenerated(true);
        return;
      }

      const prompt = `You are a study material generator. Based on the following uploaded study notes, generate three types of content:
1. A quiz with exactly 3 multiple choice questions. Each question must have a 'q' (string), 'options' (array of 4 strings), and 'answer' (number: 0-indexed index of correct option).
2. An exam paper with exactly 4 questions, each having a 'marks' (number) and 'text' (string). Marks should reflect the question complexity (e.g., 2, 5, or 8 marks).
3. A summary of revision bullets, grouped into 3 sections. Each section must have a 'heading' (string) and a list of 'points' (array of strings, 3 points per heading).

Format the output strictly as a JSON object matching this TypeScript interface:
{
  "quiz": Array<{ q: string; options: string[]; answer: number }>;
  "exam": Array<{ marks: number; text: string }>;
  "bullets": Array<{ heading: string; points: string[] }>;
}

Return ONLY the JSON. No explanation, no markdown formatting (other than the JSON object itself). Do not wrap the JSON in \`\`\`json \`\`\` blocks.

Notes content:
${text}`;

      const responseText = await callGemini(apiKey, prompt, true);
      const cleanedJson = responseText.replace(/```json/g, "").replace(/```/g, "").trim();
      const parsed = JSON.parse(cleanedJson);

      if (parsed.quiz) setQuizData(parsed.quiz);
      if (parsed.exam) setExamData(parsed.exam);
      if (parsed.bullets) setBulletsData(parsed.bullets);

      toast.success("Successfully generated customized study materials!");
      setGenerated(true);
    } catch (error: any) {
      console.error(error);
      toast.error("Failed to generate content: " + error.message, {
        description: "Falling back to default sample content.",
      });
      setQuizData(DEFAULT_QUIZ);
      setExamData(DEFAULT_EXAM);
      setBulletsData(DEFAULT_BULLETS);
      setGenerated(true);
    } finally {
      setLoading(false);
    }
  };

  const handleAskQuestion = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!chatQuestion.trim()) return;
    if (!extractedText) {
      toast.error("Please upload notes and generate content first.");
      return;
    }
    if (!apiKey) {
      toast.error("Gemini API key is required to ask questions about your notes.");
      return;
    }

    const question = chatQuestion.trim();
    setChatQuestion("");
    setChatLoading(true);

    // Add loading entry to history
    const tempIndex = chatHistory.length;
    setChatHistory((prev) => [
      ...prev,
      { question, answer: "", score: 0, loading: true },
    ]);

    try {
      const prompt = `You are a strict QA assistant. Answer the user's question based ONLY on the provided notes.
First, evaluate the semantic similarity and relevance of the question to the provided notes. Assign a relevance score between 0.00 and 1.00, where 1.00 is highly relevant and 0.00 is completely unrelated.
If the relevance score is 0.70 or higher, answer the question accurately and comprehensively using ONLY information explicitly stated in the notes. Do not make assumptions or use external knowledge.
If the relevance score is lower than 0.70, the answer MUST BE EXACTLY: "This information is not available in the uploaded notes."

Return the response strictly as a JSON object matching this structure:
{
  "score": number, // Relevance/similarity score between 0.00 and 1.00
  "answer": string // The answer based on the notes, or "This information is not available in the uploaded notes."
}

Do not wrap the JSON in \`\`\`json \`\`\` blocks.

Notes:
${extractedText}

Question:
${question}`;

      const responseText = await callGemini(apiKey, prompt, true);
      const cleanedJson = responseText.replace(/```json/g, "").replace(/```/g, "").trim();
      const parsed = JSON.parse(cleanedJson);

      setChatHistory((prev) => {
        const nextHistory = [...prev];
        nextHistory[tempIndex] = {
          question,
          answer: parsed.answer,
          score: parsed.score,
          loading: false,
        };
        return nextHistory;
      });
    } catch (error: any) {
      console.error(error);
      setChatHistory((prev) => {
        const nextHistory = [...prev];
        nextHistory[tempIndex] = {
          question,
          answer: "Failed to query Gemini API: " + error.message,
          score: 0,
          loading: false,
        };
        return nextHistory;
      });
      toast.error("Error asking question: " + error.message);
    } finally {
      setChatLoading(false);
    }
  };

  return (
    <Shell>
      <header className="mb-8">
        <h1 className="text-3xl font-bold sm:text-4xl">Notes track</h1>
        <p className="mt-2 max-w-xl text-sm text-muted-foreground">
          Drop your notes and turn them into a quiz, a timed exam paper, or a tight bullet summary.
        </p>
        <div className="mt-6">
          <StepRail
            steps={["Upload notes", "Generate", "Practice"]}
            current={generated ? 2 : file ? 1 : 0}
          />
        </div>
      </header>

      <div className="grid gap-6 lg:grid-cols-[minmax(0,340px)_minmax(0,1fr)]">
        <div className="space-y-6">
          <section className="surface-panel h-fit rounded-2xl p-6">
            <h2 className="mb-4 text-sm font-semibold uppercase tracking-widest text-muted-foreground">
              Upload notes
            </h2>
            <FileDrop
              accept=".pdf,.doc,.docx,.txt,.md"
              label="Drop lecture notes"
              hint="PDF, DOCX, TXT or Markdown"
              onFile={setFile}
            />
            <Button
              className="mt-5 w-full bg-gradient-accent font-semibold text-primary-foreground hover:opacity-90"
              disabled={!file || loading}
              onClick={generate}
            >
              {loading ? (
                <>
                  <Loader2 className="size-4 animate-spin" /> Generating…
                </>
              ) : (
                <>
                  <Sparkles className="size-4" /> Generate from notes
                </>
              )}
            </Button>
            <div className="mt-5 space-y-2 text-xs text-muted-foreground">
              <p className="flex items-center gap-2">
                <BrainCircuit className="size-3.5 text-primary" /> Quiz — quick recall MCQs
              </p>
              <p className="flex items-center gap-2">
                <ClipboardList className="size-3.5 text-primary" /> Exam — mock paper with marks
              </p>
              <p className="flex items-center gap-2">
                <List className="size-3.5 text-primary" /> Bullets — condensed revision sheet
              </p>
            </div>
          </section>
        </div>

        <section className="surface-panel min-h-[420px] rounded-2xl p-6">
          {!generated ? (
            <div className="flex h-full min-h-[360px] flex-col items-center justify-center rounded-xl border border-dashed border-border text-center">
              <Sparkles className="size-6 text-primary" />
              <p className="mt-3 text-sm font-medium">Nothing generated yet</p>
              <p className="mt-1 max-w-xs text-xs text-muted-foreground">
                Upload your notes on the left and pick a study format.
              </p>
            </div>
          ) : (
            <Tabs defaultValue="quiz">
              <TabsList className="bg-secondary">
                <TabsTrigger value="quiz">Quiz</TabsTrigger>
                <TabsTrigger value="exam">Exam</TabsTrigger>
                <TabsTrigger value="bullets">Bullets</TabsTrigger>
                <TabsTrigger value="qa">Ask Doubts</TabsTrigger>
              </TabsList>

              <TabsContent value="quiz" className="mt-6 space-y-5">
                {quizData.map((item, qi) => (
                  <div key={item.q} className="rounded-xl border border-border bg-card/40 p-4">
                    <p className="text-sm font-medium">
                      {qi + 1}. {item.q}
                    </p>
                    <div className="mt-3 grid gap-2 sm:grid-cols-2">
                      {item.options.map((opt, oi) => {
                        const chosen = picked[qi];
                        const isChosen = chosen === oi;
                        const correct = item.answer === oi;
                        const state =
                          chosen === undefined
                            ? "border-border hover:border-primary/50"
                            : correct
                              ? "border-primary bg-primary/10 text-foreground"
                              : isChosen
                                ? "border-destructive/60 bg-destructive/10"
                                : "border-border opacity-60";
                        return (
                          <button
                            key={opt}
                            onClick={() => setPicked((p) => ({ ...p, [qi]: oi }))}
                            className={`rounded-lg border px-3 py-2 text-left text-xs transition-colors ${state}`}
                          >
                            {opt}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                ))}
              </TabsContent>

              <TabsContent value="exam" className="mt-6">
                <div className="mb-4 flex flex-wrap items-center justify-between gap-2 rounded-xl border border-border bg-card/40 px-4 py-3">
                  <p className="text-sm font-semibold">Mock paper · Unit review</p>
                  <div className="flex items-center gap-3 text-xs text-muted-foreground">
                    <span className="flex items-center gap-1">
                      <Timer className="size-3.5" /> 60 min
                    </span>
                    <span>20 marks</span>
                  </div>
                </div>
                <ol className="space-y-3">
                  {examData.map((q, i) => (
                    <li
                      key={q.text}
                      className="flex gap-3 rounded-xl border border-border bg-card/40 p-4 text-sm"
                    >
                      <span className="text-muted-foreground">Q{i + 1}</span>
                      <span className="flex-1">{q.text}</span>
                      <Badge variant="outline" className="h-fit border-accent/50 text-accent">
                        {q.marks}m
                      </Badge>
                    </li>
                  ))}
                </ol>
              </TabsContent>

              <TabsContent value="bullets" className="mt-6 space-y-5">
                {bulletsData.map((b) => (
                  <div key={b.heading} className="rounded-xl border border-border bg-card/40 p-4">
                    <h3 className="text-sm font-semibold">{b.heading}</h3>
                    <ul className="mt-2 space-y-1.5">
                      {b.points.map((p) => (
                        <li key={p} className="flex gap-2 text-xs text-muted-foreground">
                          <span className="mt-1.5 size-1 shrink-0 rounded-full bg-primary" />
                          {p}
                        </li>
                      ))}
                    </ul>
                  </div>
                ))}
              </TabsContent>

              <TabsContent value="qa" className="mt-6 space-y-4">
                <div className="mb-4 rounded-xl border border-border bg-card/45 p-4 text-xs text-muted-foreground leading-relaxed flex items-start gap-2.5">
                  <BrainCircuit className="size-4 shrink-0 mt-0.5 text-primary" />
                  <div>
                    <span className="font-semibold text-foreground">Semantic Relevance Guard:</span> Ask questions about the uploaded notes. Gemini will only answer if the question has a relevance score of <span className="font-semibold text-primary">0.70</span> or higher to your notes content.
                  </div>
                </div>

                <div className="flex flex-col gap-4 max-h-[400px] overflow-y-auto pr-1">
                  {chatHistory.length === 0 ? (
                    <div className="flex flex-col items-center justify-center py-10 text-center text-xs text-muted-foreground border border-dashed border-border rounded-xl">
                      <FileText className="size-8 mb-2 text-muted-foreground/60 animate-pulse" />
                      <p className="font-medium">No questions asked yet</p>
                      <p>Ask a question about the notes content below.</p>
                    </div>
                  ) : (
                    chatHistory.map((chat, idx) => (
                      <div key={idx} className="space-y-2">
                        {/* Question */}
                        <div className="flex justify-end">
                          <div className="max-w-[85%] rounded-2xl bg-secondary/80 px-4 py-2.5 text-xs text-foreground">
                            {chat.question}
                          </div>
                        </div>

                        {/* Answer & Relevance Score */}
                        <div className="flex justify-start">
                          <div className="w-[90%] rounded-2xl border border-border bg-card/40 px-4 py-3 text-xs space-y-2">
                            {chat.loading ? (
                              <div className="flex items-center gap-2 text-muted-foreground">
                                <Loader2 className="size-3.5 animate-spin" />
                                <span>Evaluating relevance and answering...</span>
                              </div>
                            ) : (
                              <>
                                <div className="flex items-center justify-between gap-2 border-b border-border pb-1.5 text-[10px]">
                                  <div className="flex items-center gap-1">
                                    <span className="text-muted-foreground">Relevance match:</span>
                                    <span className={`font-semibold ${chat.score >= 0.7 ? "text-primary" : "text-destructive"}`}>
                                      {Math.round(chat.score * 100)}%
                                    </span>
                                  </div>
                                  <div className="flex items-center gap-1">
                                    {chat.score >= 0.7 ? (
                                      <span className="inline-flex items-center gap-1 rounded bg-primary/10 px-1.5 py-0.5 text-primary text-[9px] font-medium">
                                        <CheckCircle2 className="size-2.5" /> High Relevance
                                      </span>
                                    ) : (
                                      <span className="inline-flex items-center gap-1 rounded bg-destructive/10 px-1.5 py-0.5 text-destructive text-[9px] font-medium">
                                        <XCircle className="size-2.5" /> Low Relevance
                                      </span>
                                    )}
                                  </div>
                                </div>
                                <p className="leading-relaxed whitespace-pre-wrap mt-1 text-foreground">
                                  {chat.answer}
                                </p>
                              </>
                            )}
                          </div>
                        </div>
                      </div>
                    ))
                  )}
                </div>

                <form onSubmit={handleAskQuestion} className="flex gap-2 pt-2 border-t border-border">
                  <Input
                    placeholder={extractedText ? "Ask a question about the notes..." : "Upload notes to ask questions"}
                    value={chatQuestion}
                    onChange={(e) => setChatQuestion(e.target.value)}
                    disabled={!extractedText || chatLoading}
                    className="bg-background/60 text-xs flex-1"
                  />
                  <Button
                    type="submit"
                    size="icon"
                    disabled={!extractedText || chatLoading || !chatQuestion.trim()}
                    className="bg-gradient-accent text-primary-foreground hover:opacity-90 size-9 shrink-0"
                  >
                    {chatLoading ? <Loader2 className="size-4 animate-spin" /> : <Send className="size-4" />}
                  </Button>
                </form>
              </TabsContent>
            </Tabs>
          )}
        </section>
      </div>
    </Shell>
  );
}
