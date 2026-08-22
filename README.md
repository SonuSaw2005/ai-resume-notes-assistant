# 🤖 AI Resume & Notes Assistant

An AI-powered career and learning assistant built for the **FACE Prep AI-Native Build Sprint**.

## 🚀 Features

### 📄 Resume Analyzer

* Upload resume + enter target job role.
* AI analyzes skills and experience.
* Identifies strengths and skill gaps.
* Provides ATS/job-role relevant improvement suggestions.

### 📝 Notes Assistant

* Upload or provide study notes.
* Generate summaries, key points, quizzes and practice questions.
* Answers are generated from the provided notes.

## 🧠 AI Approach

AI is integrated into the core workflows instead of being used only as a chatbot.

**Resume:**
`Resume → AI Analysis → Skill Matching → Suggestions`

**Notes:**
`Notes → Context → AI → Summary / Quiz / Answers`

The notes workflow is designed to **stay grounded in the provided content**. If the required information is not present, the system should avoid confidently generating unrelated information.

## ⚠️ AI Limitations

AI can sometimes misinterpret resumes, poorly formatted notes, or generate incorrect results. Relevance checks and context-based prompting are used to reduce hallucinations, but AI output should still be reviewed by the user.

## 🛠️ Tech Stack

**React • TypeScript • TanStack Start • Tailwind CSS • Generative AI • GitHub • Lovable**

## ⚙️ Run Locally

```bash
git clone <YOUR_GITHUB_URL>
cd <PROJECT_FOLDER>
npm install
npm run dev
```

Configure the required AI API key using environment variables. **Never commit API keys.**

## 🔗 Links

**Live Demo:** https://ai-resume-notes-assistant.vercel.app/

**GitHub:** https://github.com/SonuSaw2005/ai-resume-notes-assistant

**Demo Video:** https://drive.google.com/file/d/1Y-jQI-kRRKWXaWv8qkLluMby2hNJRjuc/view?usp=drivesdk

## 🎯 Goal

Build a practical AI system for **career readiness and personalized learning**, while considering AI reliability, grounding, and hallucination risks.

**Built for FACE Prep AI-Native Build Sprint.**
