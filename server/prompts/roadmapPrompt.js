/**
 * Prompt templates and JSON schemas for Gemini 3.8 Flash structured outputs.
 */

export const ROADMAP_RESPONSE_SCHEMA = {
  type: 'object',
  required: [
    'meta',
    'latestNewsAndFastTrack',
    'skillGap',
    'roadmap',
    'courses',
    'internships',
    'marketInsights',
    'portfolioProjects',
    'weeklyPlan',
  ],
  properties: {
    meta: {
      type: 'object',
      required: ['targetRole', 'summary', 'estimatedTotalDuration', 'difficultyLevel'],
      properties: {
        targetRole: { type: 'string' },
        summary: { type: 'string' },
        estimatedTotalDuration: { type: 'string' },
        difficultyLevel: { type: 'string' },
        motivationalNote: { type: 'string' },
      },
    },
    latestNewsAndFastTrack: {
      type: 'object',
      required: [
        'currentDateContext',
        'fastTrackStrategy',
        'latestIndustryNews',
        'aiEraAccelerators',
      ],
      properties: {
        currentDateContext: { type: 'string' },
        fastTrackStrategy: { type: 'string' },
        latestIndustryNews: {
          type: 'array',
          items: {
            type: 'object',
            required: ['headline', 'dateLabel', 'impactOnUser', 'actionToTake', 'searchQuery'],
            properties: {
              headline: { type: 'string' },
              dateLabel: { type: 'string' },
              impactOnUser: { type: 'string' },
              actionToTake: { type: 'string' },
              searchQuery: { type: 'string' },
            },
          },
        },
        aiEraAccelerators: {
          type: 'array',
          items: {
            type: 'object',
            required: ['toolOrSkill', 'whyNow', 'timeSavedOrBoost'],
            properties: {
              toolOrSkill: { type: 'string' },
              whyNow: { type: 'string' },
              timeSavedOrBoost: { type: 'string' },
            },
          },
        },
      },
    },
    skillGap: {
      type: 'object',
      required: ['skillsYouHave', 'skillsYouNeed'],
      properties: {
        skillsYouHave: {
          type: 'array',
          items: {
            type: 'object',
            required: ['name', 'level', 'relevance'],
            properties: {
              name: { type: 'string' },
              level: { type: 'string' },
              relevance: { type: 'string' },
            },
          },
        },
        skillsYouNeed: {
          type: 'array',
          items: {
            type: 'object',
            required: ['name', 'priority', 'targetLevel', 'reason'],
            properties: {
              name: { type: 'string' },
              priority: { type: 'string', enum: ['High', 'Medium', 'Nice-to-have'] },
              currentLevel: { type: 'string' },
              targetLevel: { type: 'string' },
              reason: { type: 'string' },
            },
          },
        },
      },
    },
    roadmap: {
      type: 'array',
      items: {
        type: 'object',
        required: ['id', 'phaseNumber', 'title', 'duration', 'objective', 'milestones'],
        properties: {
          id: { type: 'string' },
          phaseNumber: { type: 'integer' },
          title: { type: 'string' },
          duration: { type: 'string' },
          objective: { type: 'string' },
          milestones: {
            type: 'array',
            items: {
              type: 'object',
              required: ['id', 'title', 'duration', 'outcome', 'tasks'],
              properties: {
                id: { type: 'string' },
                title: { type: 'string' },
                duration: { type: 'string' },
                outcome: { type: 'string' },
                tasks: {
                  type: 'array',
                  items: {
                    type: 'object',
                    required: ['id', 'title', 'duration', 'type'],
                    properties: {
                      id: { type: 'string' },
                      title: { type: 'string' },
                      duration: { type: 'string' },
                      type: { type: 'string', enum: ['learn', 'build', 'practice', 'career'] },
                    },
                  },
                },
              },
            },
          },
        },
      },
    },
    courses: {
      type: 'array',
      items: {
        type: 'object',
        required: [
          'id',
          'title',
          'platform',
          'category',
          'priceLabel',
          'priceNumeric',
          'durationLabel',
          'durationHours',
          'level',
          'relevanceScore',
          'whyItFits',
          'searchQuery',
        ],
        properties: {
          id: { type: 'string' },
          title: { type: 'string' },
          platform: { type: 'string' },
          category: { type: 'string', enum: ['free', 'paid', 'youtube'] },
          priceLabel: { type: 'string' },
          priceNumeric: { type: 'number' },
          durationLabel: { type: 'string' },
          durationHours: { type: 'number' },
          level: { type: 'string', enum: ['Beginner', 'Intermediate', 'Advanced'] },
          relevanceScore: { type: 'integer' },
          whyItFits: { type: 'string' },
          searchQuery: { type: 'string' },
        },
      },
    },
    internships: {
      type: 'array',
      items: {
        type: 'object',
        required: [
          'id',
          'role',
          'organizationType',
          'workMode',
          'matchScore',
          'skillsMatched',
          'skillsToAdd',
          'recommendedPlatforms',
          'whyGoodFit',
        ],
        properties: {
          id: { type: 'string' },
          role: { type: 'string' },
          organizationType: { type: 'string' },
          workMode: { type: 'string', enum: ['Remote', 'Hybrid', 'Onsite'] },
          matchScore: { type: 'integer' },
          skillsMatched: { type: 'array', items: { type: 'string' } },
          skillsToAdd: { type: 'array', items: { type: 'string' } },
          stipendOrRange: { type: 'string' },
          whyGoodFit: { type: 'string' },
          recommendedPlatforms: {
            type: 'array',
            items: {
              type: 'object',
              required: ['name', 'searchQuery'],
              properties: {
                name: { type: 'string' },
                searchQuery: { type: 'string' },
              },
            },
          },
        },
      },
    },
    marketInsights: {
      type: 'object',
      required: ['salaryRange', 'demandGrowth', 'topLocations', 'topHiringIndustries', 'keyTrends'],
      properties: {
        salaryRange: {
          type: 'object',
          required: ['entry', 'mid', 'senior', 'currency'],
          properties: {
            entry: { type: 'string' },
            mid: { type: 'string' },
            senior: { type: 'string' },
            currency: { type: 'string' },
          },
        },
        demandGrowth: { type: 'string' },
        topLocations: { type: 'array', items: { type: 'string' } },
        topHiringIndustries: { type: 'array', items: { type: 'string' } },
        keyTrends: { type: 'array', items: { type: 'string' } },
      },
    },
    portfolioProjects: {
      type: 'array',
      items: {
        type: 'object',
        required: ['id', 'title', 'difficulty', 'estimatedHours', 'techStack', 'description', 'resumeImpact'],
        properties: {
          id: { type: 'string' },
          title: { type: 'string' },
          difficulty: { type: 'string', enum: ['Starter', 'Intermediate', 'Capstone'] },
          estimatedHours: { type: 'integer' },
          techStack: { type: 'array', items: { type: 'string' } },
          description: { type: 'string' },
          resumeImpact: { type: 'string' },
        },
      },
    },
    weeklyPlan: {
      type: 'array',
      items: {
        type: 'object',
        required: ['day', 'focus', 'durationHours', 'tasks'],
        properties: {
          day: { type: 'string' },
          focus: { type: 'string' },
          durationHours: { type: 'number' },
          tasks: { type: 'array', items: { type: 'string' } },
        },
      },
    },
  },
};

export function buildRoadmapSystemInstruction(language = 'English') {
  const today = new Date().toISOString().slice(0, 10);
  return `You are PathFinder AI, an expert career architect, curriculum designer, and technical mentor. Today's date is ${today}.
Your task is to generate a deeply personalized, actionable, fast-track career roadmap and opportunity plan in JSON matching the requested schema.

Critical rules:
1. NEVER invent or hallucinate specific external URLs. Only provide clean searchQuery strings and platform names (e.g., Coursera, Udemy, NPTEL, freeCodeCamp, edX, Khan Academy, YouTube, Internshala, LinkedIn, Unstop, AICTE).
2. Observe the CURRENT AI generation landscape, modern agentic/AI-assisted tooling, and the LATEST industry & hiring news provided in the context. Explain specifically how the user can leverage these current shifts to reach their goal FASTER.
3. If the user uploaded a PDF resume, inspect their resume text carefully: credit skills/experience already demonstrated on the resume, avoid redundant beginner steps, and target the shortest high-leverage bridge to their dream career.
4. Tailor durations and weeklyPlan strictly to the user's available weekly hours, timeframe, budget, and learning style.
5. Respect the user's country/state for salary currency, hiring hubs, and platform relevance (e.g. include NPTEL, Internshala, Unstop for India; global/regional options elsewhere).
6. Write clear, encouraging, concrete text in ${language} (keep technical skill names in standard English alongside explanations).
7. Produce 4 rich roadmap phases, each with 2 milestones, each milestone with 3 concrete tasks.
8. Produce 9 diverse courses covering free, paid, and youtube categories (at least 3 free, 3 youtube, 3 paid or budget-appropriate).
9. Produce 5 realistic internship/entry-level opportunities with honest matchScore (0-100) based on the user's current skills and resume.`;
}

export function buildRoadmapUserPrompt(profile, liveNewsBrief = '') {
  const resumeSection = profile.resume?.text
    ? `\nUploaded Resume PDF (${profile.resume.fileName || 'resume.pdf'}) Extracted Text:\n"""\n${profile.resume.text.slice(0, 6000)}\n"""\n`
    : '\nNo PDF resume uploaded.\n';

  const newsSection = liveNewsBrief
    ? `\nLive Industry & AI Generation News Brief (from Google Search grounding):\n"""\n${liveNewsBrief}\n"""\n`
    : '\nNo live search brief available; reason from current late-2026 AI generation engineering & hiring trends.\n';

  return `Generate a complete personalized, fast-track career & learning roadmap for this student/professional profile:
${JSON.stringify({ ...profile, resume: profile.resume ? { fileName: profile.resume.fileName, included: true } : null }, null, 2)}
${resumeSection}
${newsSection}
Ensure:
- latestNewsAndFastTrack highlights concrete current AI-generation workflows, recent industry trends, and fast-track shortcuts to reach "${profile.ambition?.dreamCareer}" quicker.
- Budget preference ("${profile.preferences?.budget || 'free'}") is strongly respected in course recommendations.
- Learning style ("${profile.preferences?.learningStyle || 'projects'}") shapes the roadmap tasks and courses.
- Weekly hours (${profile.preferences?.weeklyHours || 10} hrs/week) sum accurately across the 7-day weeklyPlan.
- Target timeframe ("${profile.ambition?.timeframe || '1 year'}") matches the total duration across roadmap phases.`;
}

export const QUIZ_RESPONSE_SCHEMA = {
  type: 'object',
  required: ['questions'],
  properties: {
    questions: {
      type: 'array',
      items: {
        type: 'object',
        required: ['id', 'skill', 'question', 'options', 'correctIndex', 'explanation'],
        properties: {
          id: { type: 'string' },
          skill: { type: 'string' },
          question: { type: 'string' },
          options: { type: 'array', items: { type: 'string' } },
          correctIndex: { type: 'integer' },
          explanation: { type: 'string' },
        },
      },
    },
  },
};

export const INTERVIEW_FEEDBACK_SCHEMA = {
  type: 'object',
  required: ['score', 'strengths', 'improvements', 'sampleStrongAnswer', 'followUpQuestion'],
  properties: {
    score: { type: 'integer' },
    strengths: { type: 'array', items: { type: 'string' } },
    improvements: { type: 'array', items: { type: 'string' } },
    sampleStrongAnswer: { type: 'string' },
    followUpQuestion: { type: 'string' },
  },
};

export const RESUME_ANALYSIS_SCHEMA = {
  type: 'object',
  required: ['atsScore', 'matchedKeywords', 'missingKeywords', 'sectionFeedback', 'improvedBullets'],
  properties: {
    atsScore: { type: 'integer' },
    matchedKeywords: { type: 'array', items: { type: 'string' } },
    missingKeywords: { type: 'array', items: { type: 'string' } },
    sectionFeedback: { type: 'array', items: { type: 'string' } },
    improvedBullets: { type: 'array', items: { type: 'string' } },
  },
};
