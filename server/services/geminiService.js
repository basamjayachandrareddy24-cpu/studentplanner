import { GoogleGenAI } from '@google/genai';
import {
  ROADMAP_RESPONSE_SCHEMA,
  QUIZ_RESPONSE_SCHEMA,
  INTERVIEW_FEEDBACK_SCHEMA,
  RESUME_ANALYSIS_SCHEMA,
  buildRoadmapSystemInstruction,
  buildRoadmapUserPrompt,
} from '../prompts/roadmapPrompt.js';
import { buildCourseUrl, buildInternshipUrl } from './platformLinks.js';
import { enrichYouTubeCourses } from './youtubeService.js';
import { generateDemoRoadmap } from './mockData.js';

const DEFAULT_MODEL = process.env.GEMINI_MODEL || 'gemini-3.8-flash';

function getClient() {
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey || apiKey === 'your_gemini_api_key_here') {
    return null;
  }
  return new GoogleGenAI({ apiKey });
}

function parseJsonText(rawText) {
  if (!rawText) throw new Error('Empty AI response');
  const trimmed = rawText.trim();
  const cleaned = trimmed
    .replace(/^```json\s*/i, '')
    .replace(/^```\s*/i, '')
    .replace(/```$/i, '')
    .trim();
  return JSON.parse(cleaned);
}

function extractInteractionText(interaction) {
  if (interaction?.output_text) return interaction.output_text;
  if (Array.isArray(interaction?.steps)) {
    const texts = [];
    for (const step of interaction.steps) {
      if (step?.type === 'model_output' && Array.isArray(step.content)) {
        for (const part of step.content) {
          if (part?.type === 'text' && part.text) texts.push(part.text);
        }
      }
    }
    return texts.join('');
  }
  return '';
}

async function runStructuredInteraction({ input, systemInstruction, schema }) {
  const client = getClient();
  if (!client) return null;

  const interaction = await client.interactions.create({
    model: DEFAULT_MODEL,
    input,
    system_instruction: systemInstruction,
    store: false,
    response_format: {
      type: 'text',
      mime_type: 'application/json',
      schema,
    },
  });

  return parseJsonText(extractInteractionText(interaction));
}

async function fetchLiveTrendsBrief(profile) {
  const client = getClient();
  if (!client) return { brief: '', grounded: false };

  const targetRole = profile.ambition?.dreamCareer || 'Software Engineer';
  const country = profile.basic?.country || 'Global';
  const today = new Date().toISOString().slice(0, 10);

  try {
    const interaction = await client.interactions.create({
      model: DEFAULT_MODEL,
      tools: [{ type: 'google_search' }],
      store: false,
      input: `Today is ${today}. Search the latest industry news, current AI generation tools/models, and 2026 hiring skill trends for "${targetRole}" in ${country}. Summarize 4 concrete, recent trends and fast-track skills/tools a candidate can use right now to reach this career goal faster.`,
    });
    const text = extractInteractionText(interaction);
    return { brief: text, grounded: Boolean(text) };
  } catch (err) {
    console.warn('[Gemini] Google Search grounding skipped:', err.message);
    return { brief: '', grounded: false };
  }
}

export async function generateRoadmapPlan(profile) {
  let result = null;
  let usedFallback = false;
  let isLiveSearchGrounded = false;

  try {
    const searchData = await fetchLiveTrendsBrief(profile);
    isLiveSearchGrounded = searchData.grounded;

    result = await runStructuredInteraction({
      input: buildRoadmapUserPrompt(profile, searchData.brief),
      systemInstruction: buildRoadmapSystemInstruction(profile.basic?.language || 'English'),
      schema: ROADMAP_RESPONSE_SCHEMA,
    });
  } catch (err) {
    console.warn('[Gemini] Roadmap generation fell back to Demo Mode:', err.message);
    usedFallback = true;
  }

  if (!result) {
    result = generateDemoRoadmap(profile);
    usedFallback = true;
  }

  // Enrich news items with verified Google News/Search links (zero hallucinated URLs)
  const latestNewsAndFastTrack = result.latestNewsAndFastTrack
    ? {
        ...result.latestNewsAndFastTrack,
        isLiveSearchGrounded,
        latestIndustryNews: (result.latestNewsAndFastTrack.latestIndustryNews || []).map((n) => ({
          ...n,
          url: `https://www.google.com/search?q=${encodeURIComponent(n.searchQuery || n.headline)}&tbm=nws`,
        })),
      }
    : null;

  // Enrich courses with verified platform search links and optional real YouTube Data API results
  const enrichedCourses = await enrichYouTubeCourses(
    (result.courses || []).map((course, idx) => ({
      ...course,
      id: course.id || `course-${idx + 1}`,
      url: buildCourseUrl(course.platform, course.searchQuery || course.title),
    })),
    result.meta?.targetRole || profile.ambition?.dreamCareer || ''
  );

  // Enrich internships with verified platform search URLs (no hallucinated listings)
  const enrichedInternships = (result.internships || []).map((item, idx) => ({
    ...item,
    id: item.id || `intern-${idx + 1}`,
    recommendedPlatforms: (item.recommendedPlatforms || []).map((p) => ({
      name: p.name,
      url: buildInternshipUrl(p.name, p.searchQuery || item.role, item.workMode || ''),
    })),
  }));

  return {
    ...result,
    latestNewsAndFastTrack,
    courses: enrichedCourses,
    internships: enrichedInternships,
    isDemoMode: usedFallback,
    generatedAt: new Date().toISOString(),
  };
}

export async function generateCareerChatReply({ message, history = [], roadmapContext }) {
  const client = getClient();
  const targetRole = roadmapContext?.meta?.targetRole || 'your target career';

  if (!client) {
    return {
      isDemoMode: true,
      reply: `Great question about **${targetRole}**! Here is a focused action plan:\n\n1. Prioritize the highest-impact gap in your Skill-Gap Matrix first (${roadmapContext?.skillGap?.skillsYouNeed?.[0]?.name || 'System Design'}).\n2. Dedicate your next 2 study blocks to completing a concrete milestone task and pushing a small demo to GitHub.\n3. Once your Phase 2 capstone is live, start applying to remote internships with a 75%+ match score.\n\n*(Tip: Add a \`GEMINI_API_KEY\` in \`.env\` to unlock live Gemini 3.8 Flash mentoring!)*`,
    };
  }

  try {
    const contextSummary = {
      targetRole,
      summary: roadmapContext?.meta?.summary,
      skillsYouHave: roadmapContext?.skillGap?.skillsYouHave?.map((s) => s.name),
      skillsYouNeed: roadmapContext?.skillGap?.skillsYouNeed?.map((s) => s.name),
      phases: roadmapContext?.roadmap?.map((p) => ({ title: p.title, duration: p.duration })),
    };

    const transcript = history
      .slice(-6)
      .map((m) => `${m.role === 'user' ? 'Student' : 'Mentor'}: ${m.text}`)
      .join('\n');

    const interaction = await client.interactions.create({
      model: DEFAULT_MODEL,
      system_instruction: `You are PathFinder AI's supportive Career Mentor. Give concise, practical, encouraging advice tailored to the user's roadmap context:\n${JSON.stringify(contextSummary)}`,
      input: `${transcript ? transcript + '\n' : ''}Student: ${message}`,
      store: false,
    });

    return {
      isDemoMode: false,
      reply: extractInteractionText(interaction) || 'Let me know what phase or skill you want to dive into next!',
    };
  } catch (err) {
    console.warn('[Gemini] Chat fallback:', err.message);
    return {
      isDemoMode: true,
      reply: `I'm temporarily operating in offline mentor mode. Focus on your next milestone in ${targetRole}, practice explaining one project tradeoff out loud, and check off completed tasks to keep your streak alive!`,
    };
  }
}

export async function generateSkillQuiz({ skills = [], targetRole = 'Software Engineer' }) {
  const skillList = skills.length ? skills : [{ name: 'Problem Solving', level: 'Beginner' }];

  try {
    const data = await runStructuredInteraction({
      systemInstruction:
        'Generate 4 concise multiple-choice skill validation questions (4 options each) tailored to the user skills and target role.',
      input: `Skills: ${JSON.stringify(skillList)}. Target role: ${targetRole}.`,
      schema: QUIZ_RESPONSE_SCHEMA,
    });
    if (data?.questions?.length) {
      return { ...data, isDemoMode: false };
    }
  } catch (err) {
    console.warn('[Gemini] Quiz fallback:', err.message);
  }

  const primary = skillList[0]?.name || 'Core Computing';
  return {
    isDemoMode: true,
    questions: [
      {
        id: 'q1',
        skill: primary,
        question: `When building a scalable ${targetRole} feature, which practice most reliably prevents silent regressions during refactoring?`,
        options: [
          'Automated unit and integration tests run in CI',
          'Commenting out old functions instead of deleting them',
          'Relying exclusively on manual testing once a month',
          'Increasing server RAM without profiling',
        ],
        correctIndex: 0,
        explanation: 'Automated tests in CI catch regressions immediately whenever modules change.',
      },
      {
        id: 'q2',
        skill: 'API & Data Flow',
        question: 'Why should third-party LLM API keys always live on a backend server rather than inside frontend React code?',
        options: [
          'Browsers cannot parse JSON responses from external APIs',
          'Frontend bundles are publicly inspectable, exposing secret keys to abuse',
          'React strips environment variables during development',
          'Backend servers automatically make AI models 10x faster',
        ],
        correctIndex: 1,
        explanation: 'Anything shipped to the client bundle can be inspected in DevTools, so secrets must stay server-side.',
      },
      {
        id: 'q3',
        skill: 'Performance',
        question: 'Which approach best protects Core Web Vitals when rendering a full-screen animated hero background?',
        options: [
          'Blocking initial render until a 40MB uncompressed video finishes downloading',
          'Using a lightweight canvas/gradient fallback, lazy video loading, and prefers-reduced-motion support',
          'Running synchronous DOM layout reads on every animation frame',
          'Disabling browser caching headers',
        ],
        correctIndex: 1,
        explanation: 'Progressive media loading + GPU-friendly animation + reduced-motion support keeps LCP and INP fast.',
      },
      {
        id: 'q4',
        skill: 'Career Strategy',
        question: 'What converts an internship application into an interview fastest when your experience is still growing?',
        options: [
          'Listing 30 buzzwords without evidence',
          'Showing 2–3 deployed projects with clear problem statements, metrics, and GitHub docs',
          'Sending identical generic resumes without tailoring keywords',
          'Waiting until you finish 15 passive video courses before applying',
        ],
        correctIndex: 1,
        explanation: 'Verifiable proof-of-work projects demonstrate practical readiness far better than unverified buzzwords.',
      },
    ],
  };
}

export async function evaluateMockInterview({ question, answer, targetRole }) {
  try {
    const data = await runStructuredInteraction({
      systemInstruction:
        'You are a constructive technical & behavioral interviewer. Evaluate the candidate answer fairly, score 0-100, give specific strengths, actionable improvements, a strong sample answer, and one follow-up question.',
      input: `Target Role: ${targetRole}\nQuestion: ${question}\nCandidate Answer: ${answer}`,
      schema: INTERVIEW_FEEDBACK_SCHEMA,
    });
    if (data) return { ...data, isDemoMode: false };
  } catch (err) {
    console.warn('[Gemini] Interview fallback:', err.message);
  }

  const wordCount = answer.trim().split(/\s+/).filter(Boolean).length;
  const hasMetrics = /\d+|%|ms|users|hours|reduced|improved/i.test(answer);
  const score = Math.min(92, Math.max(52, 48 + Math.min(25, Math.floor(wordCount / 3)) + (hasMetrics ? 15 : 0)));

  return {
    isDemoMode: true,
    score,
    strengths: [
      'Addressed the core intent of the prompt clearly.',
      hasMetrics ? 'Included concrete measurable outcomes or specifics.' : 'Structured the response cleanly.',
    ],
    improvements: [
      hasMetrics
        ? 'Connect your technical decision even more tightly to user or business impact.'
        : 'Add specific numbers (latency, time saved, scale, or test coverage) using the STAR method.',
      'Mention one tradeoff you considered and why you chose your final approach.',
    ],
    sampleStrongAnswer: `In my recent ${targetRole} project, I identified a bottleneck in data validation and state syncing. I evaluated two options and implemented schema-driven validation with caching, cutting invalid requests by 40% and improving perceived load speed. If I scaled it further, I would add background telemetry queues.`,
    followUpQuestion: 'What was the hardest edge case you encountered in that work, and how did you verify the fix?',
  };
}

export async function analyzeResumeText({ resumeText, targetRole }) {
  try {
    const data = await runStructuredInteraction({
      systemInstruction:
        'You are an ATS & technical hiring reviewer. Analyze the resume text for the target role, score 0-100, list matched/missing keywords, section feedback, and 3 rewritten impact-driven bullet points.',
      input: `Target Role: ${targetRole}\nResume Text:\n${resumeText}`,
      schema: RESUME_ANALYSIS_SCHEMA,
    });
    if (data) return { ...data, isDemoMode: false };
  } catch (err) {
    console.warn('[Gemini] Resume analysis fallback:', err.message);
  }

  const lower = resumeText.toLowerCase();
  const keywords = ['python', 'javascript', 'react', 'node', 'sql', 'git', 'docker', 'api', 'testing', 'cloud'];
  const matchedKeywords = keywords.filter((k) => lower.includes(k));
  const missingKeywords = keywords.filter((k) => !lower.includes(k)).slice(0, 5);
  const atsScore = Math.min(94, Math.max(45, 42 + matchedKeywords.length * 7));

  return {
    isDemoMode: true,
    atsScore,
    matchedKeywords: matchedKeywords.length ? matchedKeywords : ['Problem Solving', 'Project Work'],
    missingKeywords,
    sectionFeedback: [
      'Lead your Projects section with measurable impact (e.g., latency reduced, users served, accuracy gained).',
      `Align your summary headline explicitly with "${targetRole}" so ATS parsers classify your profile accurately.`,
      'Group technical skills into Languages, Frameworks, and Tools for rapid 6-second recruiter scanning.',
    ],
    improvedBullets: [
      `Architected a full-stack ${targetRole} web application with structured input validation and automated checks, cutting manual workflow time by 35%.`,
      'Designed responsive, keyboard-accessible UI components achieving 95+ Lighthouse performance and accessibility scores.',
      'Integrated RESTful backend services with rate limiting, error boundaries, and local persistence for seamless offline resilience.',
    ],
  };
}
