# PathFinder AI — Orbital Career & Learning Roadmap Architect

PathFinder AI is a full-stack AI career and learning roadmap generator built with **React + Vite + Tailwind CSS + Framer Motion + GSAP** on the frontend and **Node.js + Express + Google Gemini (`@google/genai`)** on the backend.

## Features
- **5-Step Animated Onboarding Wizard**: Collects personal info, education, tagged & self-rated skills, **PDF Resume Upload** (auto-parses text & detects skills), projects/certifications, dream career, timeframe, work type, budget, weekly hours, and learning style.
- **Structured Gemini 3.8 Flash Output + Live News Grounding**: Enforces strict JSON schemas via the official `@google/genai` Interactions API and uses Google Search grounding (`tools: [{ type: 'google_search' }]`) to observe current AI generation & latest hiring news for fast-track shortcuts (with a Demo Engine fallback when no API key is configured).
- **Interactive Roadmap & Skill-Gap Matrix**: Expandable phases -> milestones -> checkable tasks saved in `localStorage`, live completion %, "Skills You Have" vs "Skills You Need", **Current AI Generation & Fast-Track News** panel, direct **PDF download (`jspdf`)**, print view, and shareable URL links.
- **Verified Course & Internship Finder**: Filterable courses (All, Free, Paid, YouTube) sorted by relevance/price/duration, optional live **YouTube Data API v3** lookup, and verified search links (Coursera, Udemy, NPTEL, freeCodeCamp, edX, Internshala, LinkedIn, Unstop) with zero hallucinated URLs.
- **Extra Career Lab Tools**:
  - Floating **AI Career Mentor** chatbot
  - **Weekly Study Planner** with `.ics` calendar reminder export
  - **Salary & Job Market Insights** + matched portfolio project ideas
  - **Skill Validation Mini-Quiz**, **Mock Interview Coach**, and **ATS Resume Analyzer & Builder**
  - **Gamification**: Daily streaks, XP levels, and unlockable badges
  - **Multi-language UI**: English, Hindi (`हिन्दी`), and Telugu (`తెలుగు`)
  - **Dark / Light / System Theme** without FOUC + **Privacy & Data Wipe** modal

## Project Structure
```text
├── server/
│   ├── index.js                 # Express server, Zod validation, rate limiting
│   ├── prompts/roadmapPrompt.js # Gemini system prompts & JSON schemas
│   └── services/
│       ├── geminiService.js     # @google/genai Interactions API + fallback
│       ├── mockData.js          # Profile-aware Demo Mode generator
│       ├── platformLinks.js     # Verified platform search URL builders
│       └── youtubeService.js    # Optional YouTube Data API v3 integration
├── src/
│   ├── components/
│   │   ├── dashboard/           # Timeline, Courses, Internships, Planner, Insights, Tools
│   │   ├── AuroraCanvas.jsx     # Optional hero video + Canvas 2D aurora particle mesh
│   │   ├── CareerChatWidget.jsx # Floating AI mentor chat
│   │   ├── CursorSpotlight.jsx  # Subtle pointer spotlight
│   │   ├── HeroLanding.jsx      # Typewriter, animated counters, GSAP scroll sections
│   │   ├── Modals.jsx           # Privacy wipe & profile sync modals
│   │   ├── Navbar.jsx           # Sticky glass nav, theme/lang/saved switcher
│   │   ├── OnboardingWizard.jsx # 5-step validated wizard
│   │   ├── ResultsDashboard.jsx # Main results container & exports
│   │   └── ThinkingLoader.jsx   # Orbital AI loader + skeleton preview
│   ├── context/AppContext.jsx   # Persistent state, theme, gamification
│   ├── i18n/translations.js     # EN / HI / TE dictionary
│   └── styles/design-system.css # CSS variables, light-dark(), print & reduced motion
├── .env.example
├── Dockerfile
├── package.json
└── vite.config.js
```

## Setup & Running Locally

1. **Install dependencies**:
   ```bash
   npm install
   ```
2. **Configure environment variables**:
   Copy `.env.example` to `.env` and add your keys:
   ```env
   PORT=5000
   GEMINI_API_KEY=your_actual_gemini_api_key
   GEMINI_MODEL=gemini-3.8-flash
   YOUTUBE_API_KEY=optional_youtube_data_api_key
   ```
   *(If `GEMINI_API_KEY` is omitted, the app automatically runs in Interactive Demo Mode so every feature still works out of the box.)*
3. **Optional Background Video**:
   Place a looping `.mp4` video at `public/videos/hero-bg.mp4`. If omitted, the animated Canvas Aurora + Particle Constellation renders automatically.
4. **Run in development** (starts both Express API on `:5000` and Vite on `:5173`):
   ```bash
   npm run dev
   ```
5. **Production build & start**:
   ```bash
   npm run build
   NODE_ENV=production npm start
   ```

## Docker Deployment
```bash
docker build -t pathfinder-ai .
docker run -p 5000:5000 --env-file .env pathfinder-ai
```
