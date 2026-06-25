export const statHighlights = [
  { label: 'Resume analyses completed', value: '12K+' },
  { label: 'Average ATS uplift', value: '+27%' },
  { label: 'Mock interviews delivered', value: '48K+' },
]

export const featureModules = [
  {
    tag: 'Module 1-4',
    title: 'Resume, ATS, and skill gap intelligence',
    description:
      'Upload PDF or DOCX resumes, extract key sections, score ATS readiness, and compare against job descriptions.',
    points: ['Resume parsing', 'ATS scoring', 'Strengths and weaknesses'],
  },
  {
    tag: 'Module 5-8',
    title: 'Personalized learning and interview prep',
    description:
      'Build weekly learning roadmaps, track milestones, and generate role-based mock interviews with difficulty control.',
    points: ['Weekly roadmap', 'Timed interview practice', 'Performance tracking'],
  },
  {
    tag: 'Module 9-13',
    title: 'Recommendations, analytics, and admin controls',
    description:
      'Recommend internships, analyze LinkedIn and GitHub presence, and monitor platform health from an admin dashboard.',
    points: ['Internship matching', 'LinkedIn and GitHub analyzers', 'Role-aware admin tools'],
  },
]

export const dashboardData = {
  Overview: {
    badge: 'Dashboard',
    title: 'Career command center',
    metrics: [
      { label: 'ATS Score', value: '78/100', change: '+8 since last upload' },
      { label: 'Readiness', value: '84%', change: 'Above cohort average' },
      { label: 'Missing Skills', value: '4', change: '2 high-priority gaps' },
    ],
    primaryCard: {
      title: 'Progress insights',
      description: 'Core dashboard cards and chart-ready data points for the main user view.',
      items: ['Skill progress chart', 'Analysis history', 'Career readiness trend'],
    },
    secondaryCard: {
      title: 'Recommended actions',
      description: 'Fast next steps surfaced from resume, skills, and target role analysis.',
      items: ['Add GitHub link', 'Strengthen cloud project bullets', 'Practice React interview set'],
    },
  },
  'STAR Optimizer': {
    badge: 'AI Enhancer',
    title: 'STAR-Format Resume Bullet Optimizer',
    metrics: [
      { label: 'Methodology', value: 'STAR Format', change: 'Situation, Task, Action, Result' },
      { label: 'Impact Focus', value: 'Action-First', change: 'Action-verb rich suggestions' },
      { label: 'Metrics Added', value: 'Quantitative', change: 'Incorporate realistic numbers' },
    ],
    primaryCard: {
      title: 'STAR Methodology',
      description: 'The STAR framework helps you describe your experiences by breaking them down into Situation/Task, Action, and Result.',
      items: [
        'Situation: Detail the background and problem you solved.',
        'Action: Specify the technologies and actions you took.',
        'Result: State the quantifiable impact and business outcomes.'
      ]
    },
    secondaryCard: {
      title: 'ATS Best Practices',
      description: 'Tips to ensure your optimized resume bullet points pass ATS scans effectively.',
      items: [
        'Begin each bullet point with a strong action verb.',
        'Include at least one concrete metric or percentage.',
        'Keep bullets concise, ideally 1-2 lines long.'
      ]
    }
  },
  'Resume IQ': {
    badge: 'Resume Upload',
    title: 'Resume ingestion and ATS diagnostics',
    metrics: [
      { label: 'Formats Supported', value: 'PDF + DOCX', change: 'Cloud storage ready' },
      { label: 'Sections Extracted', value: '6', change: 'Skills, projects, education...' },
      { label: 'Keyword Coverage', value: '81%', change: 'Strong frontend baseline' },
    ],
    primaryCard: {
      title: 'Extraction pipeline',
      description: 'Backend scaffolding covers upload history, text extraction, and analysis persistence.',
      items: ['Skills', 'Experience', 'Projects'],
    },
    secondaryCard: {
      title: 'ATS issues found',
      description: 'Example output from the scoring engine to mirror the brief.',
      items: ['Missing GitHub link', 'Weak project description', 'Missing cloud keywords'],
    },
  },
  'Skill Gap': {
    badge: 'Analyzer',
    title: 'Resume versus job description matching',
    metrics: [
      { label: 'Match Score', value: '85%', change: 'Aligned with frontend roles' },
      { label: 'Gap Percentage', value: '15%', change: 'Cloud tools missing' },
      { label: 'Matched Skills', value: '12', change: 'React, JS, Python lead' },
    ],
    primaryCard: {
      title: 'Matched skills',
      description: 'This panel shows what the candidate already satisfies for the target role.',
      items: ['React', 'JavaScript', 'Python'],
    },
    secondaryCard: {
      title: 'Missing skills',
      description: 'High-signal gaps that can feed directly into the roadmap engine.',
      items: ['Docker', 'Kubernetes', 'CI/CD'],
    },
  },
  Roadmap: {
    badge: 'AI Roadmap',
    title: 'Six-week employability learning plan',
    metrics: [
      { label: 'Active Milestones', value: '6', change: 'Structured by week' },
      { label: 'Completion Rate', value: '42%', change: 'On track this month' },
      { label: 'Resources Linked', value: '18', change: 'Video, docs, labs' },
    ],
    primaryCard: {
      title: 'Weekly roadmap',
      description: 'AI-generated plan designed from target role and missing skills.',
      items: ['Week 1: Git & GitHub', 'Week 2: REST APIs', 'Week 3: Docker'],
    },
    secondaryCard: {
      title: 'Upcoming milestones',
      description: 'Product hooks for progress tracking, completion state, and reminders.',
      items: ['Kubernetes basics', 'CI/CD pipelines', 'AWS deployment'],
    },
  },
  Interview: {
    badge: 'Mock Interview',
    title: 'Adaptive interview preparation',
    metrics: [
      { label: 'Question Sets', value: '3 Roles', change: 'React, Python, Cloud' },
      { label: 'Difficulty Modes', value: '3', change: 'Beginner to advanced' },
      { label: 'Session Timer', value: 'Enabled', change: 'Performance tracking ready' },
    ],
    primaryCard: {
      title: 'Generated prompts',
      description: 'Interview questions can be generated from resume, skills, and job role.',
      items: ['What is Virtual DOM?', 'Explain decorators.', 'What is Infrastructure as Code?'],
    },
    secondaryCard: {
      title: 'Scoring dimensions',
      description: 'API-ready categories for evaluation and future voice interview support.',
      items: ['Technical clarity', 'Depth of examples', 'Time management'],
    },
  },
  'Career Paths': {
    badge: 'Predictor',
    title: 'Career path and internship recommendations',
    metrics: [
      { label: 'Best Fit', value: 'Cloud Engineer', change: '85% confidence' },
      { label: 'Internships Suggested', value: '24', change: 'Ranked by match' },
      { label: 'Application Readiness', value: '73%', change: '2 blockers to fix' },
    ],
    primaryCard: {
      title: 'Career predictions',
      description: 'Suggestions blend skills, projects, experience, and resume quality signals.',
      items: ['Cloud Engineer - 85%', 'Frontend Developer - 78%', 'Backend Developer - 70%'],
    },
    secondaryCard: {
      title: 'Additional analyzers',
      description: 'Extended profile analysis for public presence and portfolio quality.',
      items: ['LinkedIn keyword optimization', 'GitHub README quality', 'Commit activity diversity'],
    },
  },
  Admin: {
    badge: 'Admin Panel',
    title: 'Operations, usage, and platform health',
    metrics: [
      { label: 'Active Users', value: '1,284', change: '+9% this week' },
      { label: 'Resume Uploads', value: '8,921', change: 'Daily trend stable' },
      { label: 'AI Calls', value: '32,400', change: 'Usage budget healthy' },
    ],
    primaryCard: {
      title: 'Core controls',
      description: 'Admin-ready surface for operations and analytics.',
      items: ['User management', 'Usage analytics', 'Platform monitoring'],
    },
    secondaryCard: {
      title: 'Scalability notes',
      description: 'Architecture is organized to support Supabase auth, storage, and role-based access.',
      items: ['Secure authentication', 'Role-based access control', 'Production-ready layering'],
    },
  },
}
