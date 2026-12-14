/**
 * Profile-aware mock generator so PathFinder AI works smoothly in Demo Mode
 * when GEMINI_API_KEY is not configured or rate-limited.
 */

export function generateDemoRoadmap(profile) {
  const name = profile.basic?.name || 'Explorer';
  const targetRole = profile.ambition?.dreamCareer?.trim() || 'Full-Stack AI Engineer';
  const timeframe = profile.ambition?.timeframe || '1 year';
  const weeklyHours = Number(profile.preferences?.weeklyHours) || 12;
  const country = profile.basic?.country || 'India';
  const isIndia = country.toLowerCase().includes('india');
  const userSkills = profile.skills?.selected || [
    { name: 'Python', level: 'Intermediate' },
    { name: 'HTML/CSS', level: 'Intermediate' },
    { name: 'Git', level: 'Beginner' },
  ];

  const userSkillNames = new Set(userSkills.map((s) => s.name.toLowerCase()));

  const candidateMissingSkills = [
    {
      name: 'System Design & API Architecture',
      priority: 'High',
      targetLevel: 'Intermediate',
      reason: `Core requirement for scaling ${targetRole} applications in production.`,
    },
    {
      name: 'TypeScript & Modern Frontend Patterns',
      priority: 'High',
      targetLevel: 'Intermediate',
      reason: 'Improves code reliability and is requested in over 70% of modern engineering roles.',
    },
    {
      name: 'Cloud Deployment (Docker & CI/CD)',
      priority: 'Medium',
      targetLevel: 'Intermediate',
      reason: 'Demonstrates end-to-end ownership from code to live deployment.',
    },
    {
      name: 'Applied AI / LLM Integration',
      priority: 'High',
      targetLevel: 'Intermediate',
      reason: 'Differentiates your portfolio with practical intelligent workflows.',
    },
    {
      name: 'Automated Testing & Performance Profiling',
      priority: 'Nice-to-have',
      targetLevel: 'Beginner',
      reason: 'Signals engineering maturity during internship and job code reviews.',
    },
  ].filter((s) => !userSkillNames.has(s.name.toLowerCase()));

  const skillsYouHave = userSkills.map((s) => ({
    name: s.name,
    level: s.level,
    relevance: `Strong foundation to accelerate your transition into ${targetRole}.`,
  }));

  const skillsYouNeed = candidateMissingSkills.slice(0, 4);

  const roadmap = [
    {
      id: 'phase-1',
      phaseNumber: 1,
      title: 'Core Foundations & Mental Models',
      duration: timeframe === '6 months' ? '4 Weeks' : '8 Weeks',
      objective: `Bridge foundational gaps and align your existing skills with ${targetRole} standards.`,
      milestones: [
        {
          id: 'm-1-1',
          title: 'Tooling, Language Mastery & Clean Code',
          duration: '2–4 Weeks',
          outcome: 'Comfortable solving medium problems and structuring modular repositories.',
          tasks: [
            {
              id: 't-1-1-1',
              title: `Audit existing ${userSkills[0]?.name || 'programming'} fundamentals with 15 timed exercises`,
              duration: '4 hrs',
              type: 'practice',
            },
            {
              id: 't-1-1-2',
              title: 'Master Git branching, pull requests, and conventional commits',
              duration: '3 hrs',
              type: 'learn',
            },
            {
              id: 't-1-1-3',
              title: 'Build a CLI utility or automation script with unit tests',
              duration: '6 hrs',
              type: 'build',
            },
          ],
        },
        {
          id: 'm-1-2',
          title: 'Data Structures & Problem Solving Rhythm',
          duration: '2–4 Weeks',
          outcome: 'Steady technical interview confidence across arrays, trees, and hash maps.',
          tasks: [
            {
              id: 't-1-2-1',
              title: 'Complete 20 curated pattern-based coding challenges',
              duration: '8 hrs',
              type: 'practice',
            },
            {
              id: 't-1-2-2',
              title: 'Document time/space complexity tradeoffs in a personal study log',
              duration: '3 hrs',
              type: 'learn',
            },
            {
              id: 't-1-2-3',
              title: 'Participate in 2 weekly online coding/hack contests',
              duration: '4 hrs',
              type: 'career',
            },
          ],
        },
      ],
    },
    {
      id: 'phase-2',
      phaseNumber: 2,
      title: `Core ${targetRole} Stack & Architecture`,
      duration: timeframe === '6 months' ? '6 Weeks' : '12 Weeks',
      objective: 'Develop deep practical fluency in the primary frameworks, APIs, and databases.',
      milestones: [
        {
          id: 'm-2-1',
          title: 'API Design, Data Modeling & Authentication',
          duration: '3–6 Weeks',
          outcome: 'Design secure, validated backend/domain workflows from scratch.',
          tasks: [
            {
              id: 't-2-1-1',
              title: 'Design REST/JSON schemas with strict input validation and rate limiting',
              duration: '6 hrs',
              type: 'learn',
            },
            {
              id: 't-2-1-2',
              title: 'Implement role-based auth and persistent database schemas',
              duration: '8 hrs',
              type: 'build',
            },
            {
              id: 't-2-1-3',
              title: 'Write integration tests covering happy paths and error states',
              duration: '5 hrs',
              type: 'practice',
            },
          ],
        },
        {
          id: 'm-2-2',
          title: 'Interactive Interfaces & State Architecture',
          duration: '3–6 Weeks',
          outcome: 'Ship responsive, accessible, high-Lighthouse-score interfaces.',
          tasks: [
            {
              id: 't-2-2-1',
              title: 'Build reusable accessible UI primitives with keyboard navigation',
              duration: '7 hrs',
              type: 'build',
            },
            {
              id: 't-2-2-2',
              title: 'Optimize asset loading, caching, and Core Web Vitals',
              duration: '4 hrs',
              type: 'learn',
            },
            {
              id: 't-2-2-3',
              title: 'Deploy live interactive preview with automated CI builds',
              duration: '4 hrs',
              type: 'build',
            },
          ],
        },
      ],
    },
    {
      id: 'phase-3',
      phaseNumber: 3,
      title: 'Capstone Portfolio & Real-World Engineering',
      duration: timeframe === '6 months' ? '6 Weeks' : '10 Weeks',
      objective: 'Create flagship proof-of-work projects that stand out to recruiters and mentors.',
      milestones: [
        {
          id: 'm-3-1',
          title: 'Flagship Capstone Build',
          duration: '4–6 Weeks',
          outcome: 'Deployed, documented project solving a genuine user problem.',
          tasks: [
            {
              id: 't-3-1-1',
              title: `Architect and ship a production-grade ${targetRole} capstone app`,
              duration: '16 hrs',
              type: 'build',
            },
            {
              id: 't-3-1-2',
              title: 'Containerize with Docker and configure observability logs',
              duration: '5 hrs',
              type: 'learn',
            },
            {
              id: 't-3-1-3',
              title: 'Record a 2-minute demo walkthrough and write architecture docs',
              duration: '3 hrs',
              type: 'career',
            },
          ],
        },
        {
          id: 'm-3-2',
          title: 'Open Source & Community Credibility',
          duration: '2–4 Weeks',
          outcome: 'Public contributions and peer-reviewed engineering footprint.',
          tasks: [
            {
              id: 't-3-2-1',
              title: 'Submit 2 meaningful pull requests to active open-source repositories',
              duration: '8 hrs',
              type: 'build',
            },
            {
              id: 't-3-2-2',
              title: 'Publish a concise technical breakdown post of your capstone tradeoffs',
              duration: '3 hrs',
              type: 'career',
            },
            {
              id: 't-3-2-3',
              title: 'Conduct 2 peer code reviews to sharpen architectural critique',
              duration: '3 hrs',
              type: 'practice',
            },
          ],
        },
      ],
    },
    {
      id: 'phase-4',
      phaseNumber: 4,
      title: 'Internship, Interview & Offer Launchpad',
      duration: timeframe === '6 months' ? '4 Weeks' : '8 Weeks',
      objective: 'Convert skills into interviews, internships, and long-term career momentum.',
      milestones: [
        {
          id: 'm-4-1',
          title: 'Resume Calibration & Targeted Applications',
          duration: '2–4 Weeks',
          outcome: 'ATS-ready resume and structured outreach pipeline.',
          tasks: [
            {
              id: 't-4-1-1',
              title: 'Quantify all project metrics and validate ATS keyword match > 80%',
              duration: '4 hrs',
              type: 'career',
            },
            {
              id: 't-4-1-2',
              title: 'Apply to 15 matched internships/roles weekly with tailored notes',
              duration: '5 hrs',
              type: 'career',
            },
            {
              id: 't-4-1-3',
              title: 'Reach out to 5 alumni or engineers for informational coffee chats',
              duration: '3 hrs',
              type: 'career',
            },
          ],
        },
        {
          id: 'm-4-2',
          title: 'Mock Interviews & Offer Readiness',
          duration: '2–4 Weeks',
          outcome: 'Consistent performance across behavioral, coding, and system design rounds.',
          tasks: [
            {
              id: 't-4-2-1',
              title: 'Complete 4 full-length mock interviews using the built-in AI Coach',
              duration: '6 hrs',
              type: 'practice',
            },
            {
              id: 't-4-2-2',
              title: 'Prepare 6 STAR-format behavioral stories from your projects',
              duration: '3 hrs',
              type: 'career',
            },
            {
              id: 't-4-2-3',
              title: 'Review compensation benchmarks and negotiate professionally',
              duration: '2 hrs',
              type: 'learn',
            },
          ],
        },
      ],
    },
  ];

  const courses = [
    {
      id: 'c-1',
      title: `${targetRole} Foundations & Systems Track`,
      platform: 'freeCodeCamp',
      category: 'free',
      priceLabel: 'Free',
      priceNumeric: 0,
      durationLabel: '28 hours',
      durationHours: 28,
      level: 'Beginner',
      relevanceScore: 96,
      whyItFits: `Matches your ${profile.preferences?.budget || 'free'} budget and builds hands-on fundamentals step by step.`,
      searchQuery: `${targetRole} fundamentals certification`,
    },
    {
      id: 'c-2',
      title: isIndia ? 'NPTEL Software & Algorithm Engineering' : 'MIT OpenCourseWare Computing Systems',
      platform: isIndia ? 'NPTEL' : 'MIT OCW',
      category: 'free',
      priceLabel: 'Free (Optional Exam)',
      priceNumeric: 0,
      durationLabel: '36 hours',
      durationHours: 36,
      level: 'Intermediate',
      relevanceScore: 91,
      whyItFits: 'Rigorous academic depth to strengthen your degree/institution credibility.',
      searchQuery: `${targetRole} algorithms data structures`,
    },
    {
      id: 'c-3',
      title: `CS & Applied ${targetRole} Specialization`,
      platform: 'edX',
      category: 'free',
      priceLabel: 'Free Audit',
      priceNumeric: 0,
      durationLabel: '22 hours',
      durationHours: 22,
      level: 'Beginner',
      relevanceScore: 89,
      whyItFits: 'Structured university-grade syllabus with clear weekly checkpoints.',
      searchQuery: `${targetRole} professional certificate`,
    },
    {
      id: 'c-4',
      title: `Full ${targetRole} Crash Course & Real Project`,
      platform: 'YouTube',
      category: 'youtube',
      priceLabel: 'Free',
      priceNumeric: 0,
      durationLabel: '11 hours',
      durationHours: 11,
      level: 'Beginner',
      relevanceScore: 95,
      whyItFits: 'Visual walkthrough ideal for accelerating your first capstone build.',
      searchQuery: `${targetRole} full course project tutorial`,
    },
    {
      id: 'c-5',
      title: 'System Design & Production Architecture Deep Dive',
      platform: 'YouTube',
      category: 'youtube',
      priceLabel: 'Free',
      priceNumeric: 0,
      durationLabel: '8 hours',
      durationHours: 8,
      level: 'Intermediate',
      relevanceScore: 92,
      whyItFits: 'Directly targets your highest-priority skill gap in system design.',
      searchQuery: `system design interview architecture full course`,
    },
    {
      id: 'c-6',
      title: 'Git, Docker & Cloud Deployment Masterclass',
      platform: 'YouTube',
      category: 'youtube',
      priceLabel: 'Free',
      priceNumeric: 0,
      durationLabel: '6 hours',
      durationHours: 6,
      level: 'Intermediate',
      relevanceScore: 88,
      whyItFits: 'Short, focused video modules fit smoothly into a busy weekly schedule.',
      searchQuery: `docker ci cd deployment beginner to pro`,
    },
    {
      id: 'c-7',
      title: `Complete ${targetRole} Bootcamp: Zero to Production`,
      platform: 'Udemy',
      category: 'paid',
      priceLabel: isIndia ? '₹499 – ₹799 (Sale)' : '$14.99 (Sale)',
      priceNumeric: 15,
      durationLabel: '42 hours',
      durationHours: 42,
      level: 'Intermediate',
      relevanceScore: 93,
      whyItFits: 'High project density and lifetime access at low-budget pricing.',
      searchQuery: `${targetRole} complete bootcamp`,
    },
    {
      id: 'c-8',
      title: `Professional ${targetRole} Career Certificate`,
      platform: 'Coursera',
      category: 'paid',
      priceLabel: '$49/mo (Financial Aid Available)',
      priceNumeric: 49,
      durationLabel: '55 hours',
      durationHours: 55,
      level: 'Intermediate',
      relevanceScore: 90,
      whyItFits: 'Recognized industry credential with peer-graded capstones.',
      searchQuery: `${targetRole} professional certificate`,
    },
    {
      id: 'c-9',
      title: 'Advanced Distributed Systems & AI Engineering',
      platform: 'Coursera',
      category: 'paid',
      priceLabel: '$49/mo',
      priceNumeric: 49,
      durationLabel: '30 hours',
      durationHours: 30,
      level: 'Advanced',
      relevanceScore: 86,
      whyItFits: 'Prepares you for senior-track interviews and high-impact roles.',
      searchQuery: `distributed systems cloud architecture`,
    },
  ];

  const internships = [
    {
      id: 'int-1',
      role: `${targetRole} Intern`,
      organizationType: 'High-Growth Tech Startup',
      workMode: 'Remote',
      matchScore: Math.min(92, 62 + userSkills.length * 6),
      skillsMatched: userSkills.slice(0, 3).map((s) => s.name),
      skillsToAdd: skillsYouNeed.slice(0, 2).map((s) => s.name),
      stipendOrRange: isIndia ? '₹15,000 – ₹35,000 / mo' : '$1,500 – $3,200 / mo',
      whyGoodFit: `Aligns with your ${profile.ambition?.workType || 'job'} preference and builds production velocity.`,
      recommendedPlatforms: [
        { name: 'Internshala', searchQuery: targetRole },
        { name: 'LinkedIn', searchQuery: `${targetRole} Intern` },
        { name: 'Wellfound', searchQuery: targetRole },
      ],
    },
    {
      id: 'int-2',
      role: 'Product Engineering & AI Systems Trainee',
      organizationType: 'Mid-Size SaaS Company',
      workMode: 'Hybrid',
      matchScore: Math.min(88, 56 + userSkills.length * 6),
      skillsMatched: userSkills.slice(0, 2).map((s) => s.name),
      skillsToAdd: ['TypeScript & Modern Frontend Patterns', 'Automated Testing'],
      stipendOrRange: isIndia ? '₹20,000 – ₹45,000 / mo' : '$2,200 – $4,000 / mo',
      whyGoodFit: 'Structured mentorship with strong full-time conversion rates.',
      recommendedPlatforms: [
        { name: 'LinkedIn', searchQuery: `${targetRole} Trainee` },
        { name: 'Unstop', searchQuery: targetRole },
      ],
    },
    {
      id: 'int-3',
      role: 'Open Source / Research Contributor Fellowship',
      organizationType: 'Open Source & Research Labs',
      workMode: 'Remote',
      matchScore: 76,
      skillsMatched: userSkills.slice(0, 2).map((s) => s.name),
      skillsToAdd: ['Git Workflows', 'Documentation & Testing'],
      stipendOrRange: '$1,500 – $3,000 Stipend (Program-based)',
      whyGoodFit: 'Boosts global resume credibility regardless of institution tier.',
      recommendedPlatforms: [
        { name: 'Google Summer of Code', searchQuery: 'open source' },
        { name: 'Unstop', searchQuery: 'fellowship hackathon' },
      ],
    },
    {
      id: 'int-4',
      role: isIndia ? 'AICTE / Digital India Technical Intern' : 'Public Sector Digital Innovation Intern',
      organizationType: 'Government / NGO Program',
      workMode: 'Onsite',
      matchScore: 81,
      skillsMatched: userSkills.slice(0, 2).map((s) => s.name),
      skillsToAdd: ['System Design & API Architecture'],
      stipendOrRange: isIndia ? '₹10,000 – ₹20,000 / mo' : '$1,200 – $2,200 / mo',
      whyGoodFit: 'Great civic impact projects and verified government certification.',
      recommendedPlatforms: [
        { name: isIndia ? 'AICTE Internship' : 'LinkedIn', searchQuery: targetRole },
        { name: 'Internshala', searchQuery: 'software' },
      ],
    },
    {
      id: 'int-5',
      role: `Junior ${targetRole} (Contract / Freelance Pilot)`,
      organizationType: 'Boutique Product Studio',
      workMode: 'Remote',
      matchScore: 71,
      skillsMatched: userSkills.slice(0, 1).map((s) => s.name),
      skillsToAdd: ['Cloud Deployment (Docker & CI/CD)', 'Applied AI / LLM Integration'],
      stipendOrRange: isIndia ? '₹25,000 – ₹50,000 / project' : '$25 – $45 / hr',
      whyGoodFit: 'Lets you build real client testimonials while completing your roadmap.',
      recommendedPlatforms: [
        { name: 'LinkedIn', searchQuery: `Junior ${targetRole}` },
        { name: 'Wellfound', searchQuery: `Junior ${targetRole}` },
      ],
    },
  ];

  const days = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];
  const baseHrs = Number((weeklyHours / 7).toFixed(1));
  const weeklyPlan = days.map((day, idx) => ({
    day,
    focus:
      idx < 2
        ? 'Core Theory & Guided Lessons'
        : idx < 4
          ? 'Hands-on Project Implementation'
          : idx === 4
            ? 'Problem Solving & Quiz Drills'
            : idx === 5
              ? 'Capstone Sprint & Portfolio Polish'
              : 'Weekly Review, Applications & Rest',
    durationHours: idx === 6 ? Math.max(1, Number((weeklyHours - baseHrs * 6).toFixed(1))) : baseHrs,
    tasks:
      idx % 2 === 0
        ? [`Watch 1 focused module for ${targetRole}`, 'Take concise active-recall notes']
        : ['Write code for current milestone task', 'Push clean commit & update progress tracker'],
  }));

  const hasResume = Boolean(profile.resume?.text?.trim());
  const resumeHint = hasResume
    ? `Based on your uploaded resume (${profile.resume.fileName}), we skip redundant basics and focus immediately on high-leverage ${targetRole} gaps.`
    : `Combining your current skills with modern AI-assisted workflows cuts months off traditional self-study.`;

  return {
    isDemoMode: true,
    latestNewsAndFastTrack: {
      currentDateContext: 'Late-2026 AI Generation & Hiring Pulse',
      isLiveSearchGrounded: false,
      fastTrackStrategy: `${resumeHint} Instead of watching long passive playlists, build 2 deployed ${targetRole} capstones using AI coding assistants + automated evals/tests, and ship public architecture demos early to unlock interviews up to 2x faster.`,
      latestIndustryNews: [
        {
          headline: `Agentic Workflows & Structured AI Outputs Reshape ${targetRole} Hiring`,
          dateLabel: 'Late 2026 Trend',
          impactOnUser: `Hiring teams now expect candidates to orchestrate LLM tool-calling, structured JSON schemas, and evaluation suites—not just static CRUD apps.`,
          actionToTake: `Include at least 1 structured-output AI project with evaluation tests in Phase 2.`,
          searchQuery: `${targetRole} AI agentic workflows hiring trends 2026`,
        },
        {
          headline: `Proof-of-Work Portfolios Outperform Generic Certificates in ${country}`,
          dateLabel: 'Current Market Shift',
          impactOnUser: `Recruiters filter out copy-paste clones quickly; live deployed links with metrics convert 3x more internship callbacks.`,
          actionToTake: `Publish a live demo URL + 2-minute walkthrough video for your flagship project.`,
          searchQuery: `${targetRole} portfolio proof of work hiring 2026`,
        },
        {
          headline: `AI-Native Testing, Observability & Security Move to Entry-Level Expectations`,
          dateLabel: '2026 Skill Shift',
          impactOnUser: `Because AI accelerates code generation, engineers who can validate, secure, and profile systems stand out immediately.`,
          actionToTake: `Add Zod/schema validation, rate limiting, and automated tests to every capstone repo.`,
          searchQuery: `${targetRole} testing security AI code review 2026`,
        },
      ],
      aiEraAccelerators: [
        {
          toolOrSkill: 'AI Pair-Programming & Spec-Driven Building',
          whyNow: 'Modern AI coding workflows let solo learners prototype full-stack features in hours rather than weeks.',
          timeSavedOrBoost: '2x faster prototype-to-portfolio cycle',
        },
        {
          toolOrSkill: 'Structured LLM Schemas & Evaluation Harnesses',
          whyNow: 'Production teams prioritize deterministic JSON outputs, guardrails, and verifiable quality metrics.',
          timeSavedOrBoost: '+35% stronger technical interview talking points',
        },
        {
          toolOrSkill: 'Live Grounded Search & RAG Patterns',
          whyNow: 'Connecting models to fresh web/document context is now standard across modern AI products.',
          timeSavedOrBoost: 'High-demand skill across startups & SaaS',
        },
      ],
    },
    meta: {
      targetRole,
      summary: `Crafted for ${name} (${profile.education?.level || 'Student'} in ${country}): a ${timeframe} trajectory balancing ${weeklyHours} hrs/week to launch into ${targetRole}.`,
      estimatedTotalDuration: timeframe,
      difficultyLevel: 'Structured Progressive Track',
      motivationalNote: `Your existing base in ${userSkills.map((s) => s.name).join(', ') || 'problem solving'} puts you ahead—focus on shipping 2 flagship projects and closing high-leverage gaps.`,
    },
    skillGap: {
      skillsYouHave,
      skillsYouNeed,
    },
    roadmap,
    courses,
    internships,
    marketInsights: {
      salaryRange: isIndia
        ? { entry: '₹6L – ₹12L / yr', mid: '₹14L – ₹28L / yr', senior: '₹32L – ₹65L+ / yr', currency: 'INR' }
        : { entry: '$75K – $105K / yr', mid: '$115K – $160K / yr', senior: '$175K – $240K+ / yr', currency: 'USD' },
      demandGrowth: '+24% YoY hiring momentum',
      topLocations: isIndia
        ? ['Bengaluru', 'Hyderabad', 'Pune', 'NCR', 'Remote']
        : ['Remote Global', 'San Francisco', 'New York', 'London', 'Toronto'],
      topHiringIndustries: ['AI & Developer Platforms', 'FinTech', 'EdTech', 'Enterprise SaaS', 'HealthTech'],
      keyTrends: [
        'Employers prioritize deployed portfolio demos over passive certificates.',
        'AI-assisted engineering workflows require stronger system design & review judgment.',
        'Cross-functional product awareness boosts internship-to-full-time conversion.',
      ],
    },
    portfolioProjects: [
      {
        id: 'proj-1',
        title: `Intelligent ${targetRole} Workflow Studio`,
        difficulty: 'Capstone',
        estimatedHours: 32,
        techStack: ['React', 'Node.js', 'Structured AI APIs', 'Docker'],
        description: 'Build an end-to-end interactive platform with validation, rate-limiting, analytics charts, and persistent user state.',
        resumeImpact: 'Demonstrates full-stack ownership, API security, and production UX polish.',
      },
      {
        id: 'proj-2',
        title: 'Real-Time Skill & Performance Telemetry Dashboard',
        difficulty: 'Intermediate',
        estimatedHours: 18,
        techStack: ['TypeScript', 'REST APIs', 'Tailwind CSS', 'Automated Tests'],
        description: 'Create a responsive data dashboard with filterable datasets, keyboard accessibility, and instant state persistence.',
        resumeImpact: 'Proves clean state management, accessibility compliance, and testing discipline.',
      },
      {
        id: 'proj-3',
        title: 'CLI Automation & Benchmarking Toolkit',
        difficulty: 'Starter',
        estimatedHours: 10,
        techStack: ['Python / Node.js', 'GitHub Actions', 'Unit Testing'],
        description: 'Automate repetitive developer or data tasks with clean CLI flags, logging, and CI checks.',
        resumeImpact: 'Shows strong foundational engineering habits early in your portfolio.',
      },
    ],
    weeklyPlan,
  };
}
