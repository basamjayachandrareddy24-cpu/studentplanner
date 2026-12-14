import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import rateLimit from 'express-rate-limit';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import multer from 'multer';
import { PDFParse } from 'pdf-parse';
import { z } from 'zod';
import {
  generateRoadmapPlan,
  generateCareerChatReply,
  generateSkillQuiz,
  evaluateMockInterview,
  analyzeResumeText,
} from './services/geminiService.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const rootDir = path.resolve(__dirname, '..');

const app = express();
const PORT = Number(process.env.PORT) || 5000;

app.use(
  cors({
    origin: process.env.CLIENT_URL || true,
  })
);
app.use(express.json({ limit: '1mb' }));

const apiLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 80,
  standardHeaders: true,
  legacyHeaders: false,
  message: { error: 'Too many AI requests from this IP. Please wait a few minutes and try again.' },
});

app.use('/api/', apiLimiter);

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 5 * 1024 * 1024 },
  fileFilter: (_req, file, cb) => {
    const isPdf =
      file.mimetype === 'application/pdf' ||
      file.originalname.toLowerCase().endsWith('.pdf');
    if (!isPdf) {
      return cb(new Error('Only PDF files (.pdf) are allowed for resume upload.'));
    }
    cb(null, true);
  },
});

const KNOWN_SKILLS = [
  'Python',
  'JavaScript',
  'TypeScript',
  'React',
  'Node.js',
  'SQL',
  'Java',
  'C++',
  'HTML/CSS',
  'Git',
  'Machine Learning',
  'Data Analysis',
  'Figma',
  'Docker',
  'AWS',
  'GCP',
  'Excel',
  'Power BI',
  'Next.js',
  'Tailwind',
  'Kubernetes',
  'TensorFlow',
  'PyTorch',
];

const profileSchema = z.object({
  basic: z.object({
    name: z.string().min(1).max(100),
    age: z.union([z.string(), z.number()]).optional(),
    country: z.string().min(1).max(100),
    language: z.string().min(1).max(40),
  }),
  education: z.object({
    level: z.string().min(1),
    institution: z.string().max(150).optional().default(''),
    courseBranch: z.string().max(150).optional().default(''),
    yearOfStudy: z.string().max(40).optional().default(''),
    score: z.string().max(40).optional().default(''),
  }),
  skills: z.object({
    selected: z
      .array(
        z.object({
          name: z.string().min(1),
          level: z.enum(['Beginner', 'Intermediate', 'Advanced']),
        })
      )
      .default([]),
    projects: z.string().max(1200).optional().default(''),
    certifications: z.string().max(800).optional().default(''),
  }),
  resume: z
    .object({
      fileName: z.string().max(255).optional().default('resume.pdf'),
      text: z.string().max(15000).optional().default(''),
    })
    .optional()
    .nullable(),
  ambition: z.object({
    dreamCareer: z.string().min(2).max(200),
    timeframe: z.string().min(1),
    workType: z.string().min(1),
  }),
  preferences: z.object({
    budget: z.string().min(1),
    weeklyHours: z.coerce.number().min(1).max(80),
    learningStyle: z.string().min(1),
  }),
});

app.get('/api/health', (_req, res) => {
  const hasGeminiKey = Boolean(
    process.env.GEMINI_API_KEY && process.env.GEMINI_API_KEY !== 'your_gemini_api_key_here'
  );
  const hasYouTubeKey = Boolean(process.env.YOUTUBE_API_KEY?.trim());
  res.json({
    ok: true,
    aiConfigured: hasGeminiKey,
    youtubeConfigured: hasYouTubeKey,
    model: process.env.GEMINI_MODEL || 'gemini-3.8-flash',
  });
});

app.post('/api/resume/parse-pdf', (req, res) => {
  upload.single('resume')(req, res, async (uploadErr) => {
    if (uploadErr) {
      return res.status(400).json({ error: uploadErr.message || 'Invalid PDF upload.' });
    }
    if (!req.file?.buffer) {
      return res.status(400).json({ error: 'Please select a PDF resume file.' });
    }

    let parser;
    try {
      parser = new PDFParse({ data: req.file.buffer });
      const result = await parser.getText();
      const extractedText = (result?.text || '').replace(/\s+\n/g, '\n').trim();
      if (!extractedText) {
        return res.status(422).json({
          error: 'Could not extract readable text from this PDF (it may be scanned as an image).',
        });
      }

      const lower = extractedText.toLowerCase();
      const detectedSkills = KNOWN_SKILLS.filter((skill) => {
        if (skill === 'HTML/CSS') return lower.includes('html') || lower.includes('css');
        if (skill === 'C++') return lower.includes('c++');
        return lower.includes(skill.toLowerCase());
      });

      return res.json({
        fileName: req.file.originalname,
        pageCount: result?.total || 1,
        extractedText: extractedText.slice(0, 12000),
        detectedSkills,
      });
    } catch (err) {
      console.error('[API /resume/parse-pdf]', err);
      return res.status(400).json({ error: 'Failed to parse PDF file. Ensure it is a valid, unencrypted PDF.' });
    } finally {
      if (parser) {
        try {
          await parser.destroy();
        } catch {}
      }
    }
  });
});

app.post('/api/roadmap/generate', async (req, res) => {
  try {
    const parsed = profileSchema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({
        error: 'Invalid onboarding profile data.',
        details: parsed.error.flatten(),
      });
    }

    const roadmapData = await generateRoadmapPlan(parsed.data);
    return res.json(roadmapData);
  } catch (err) {
    console.error('[API /roadmap/generate]', err);
    return res.status(500).json({ error: 'Failed to generate career roadmap.' });
  }
});

app.post('/api/chat', async (req, res) => {
  try {
    const schema = z.object({
      message: z.string().min(1).max(1500),
      history: z
        .array(z.object({ role: z.enum(['user', 'assistant']), text: z.string() }))
        .optional()
        .default([]),
      roadmapContext: z.any().optional(),
    });
    const parsed = schema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({ error: 'Please enter a valid message.' });
    }
    const result = await generateCareerChatReply(parsed.data);
    return res.json(result);
  } catch (err) {
    console.error('[API /chat]', err);
    return res.status(500).json({ error: 'Chat assistant failed to respond.' });
  }
});

app.post('/api/quiz', async (req, res) => {
  try {
    const schema = z.object({
      skills: z.array(z.object({ name: z.string(), level: z.string() })).default([]),
      targetRole: z.string().min(1).max(150),
    });
    const parsed = schema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({ error: 'Invalid quiz request.' });
    }
    const result = await generateSkillQuiz(parsed.data);
    return res.json(result);
  } catch (err) {
    console.error('[API /quiz]', err);
    return res.status(500).json({ error: 'Failed to generate skill quiz.' });
  }
});

app.post('/api/interview/evaluate', async (req, res) => {
  try {
    const schema = z.object({
      question: z.string().min(3),
      answer: z.string().min(10).max(4000),
      targetRole: z.string().min(1),
    });
    const parsed = schema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({ error: 'Please provide an answer of at least 10 characters.' });
    }
    const result = await evaluateMockInterview(parsed.data);
    return res.json(result);
  } catch (err) {
    console.error('[API /interview/evaluate]', err);
    return res.status(500).json({ error: 'Failed to evaluate interview answer.' });
  }
});

app.post('/api/resume/analyze', async (req, res) => {
  try {
    const schema = z.object({
      resumeText: z.string().min(30).max(15000),
      targetRole: z.string().min(1),
    });
    const parsed = schema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({ error: 'Please paste at least 30 characters of your resume.' });
    }
    const result = await analyzeResumeText(parsed.data);
    return res.json(result);
  } catch (err) {
    console.error('[API /resume/analyze]', err);
    return res.status(500).json({ error: 'Failed to analyze resume.' });
  }
});

// Production static asset serving
if (process.env.NODE_ENV === 'production') {
  const distPath = path.join(rootDir, 'dist');
  app.use(express.static(distPath));
  app.get('*', (_req, res) => {
    res.sendFile(path.join(distPath, 'index.html'));
  });
}

app.listen(PORT, () => {
  console.log(`PathFinder AI server running on http://localhost:${PORT}`);
});
