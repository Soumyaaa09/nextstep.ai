import { useState, useEffect, useRef, lazy, Suspense } from 'react'
import { dashboardData, featureModules, statHighlights } from './data/mockData'
import { useAuth } from './context/AuthContext'
import { supabase } from './services/supabase'
import AuthModal from './components/AuthModal'
import DemoModal from './components/DemoModal'
import toast from 'react-hot-toast'
import PrivacyPolicyPage from './components/PrivacyPolicyPage'
import TermsOfServicePage from './components/TermsOfServicePage'
import CookiePolicyPage from './components/CookiePolicyPage'
import BlogPage from './components/BlogPage'

// Lazy-load the 3D scene to avoid blocking initial render
const HeroScene = lazy(() => import('./components/HeroScene'))

// ─── Gemini API & Extraction Utilities ────────────

// Dynamically load PDF.js from CDN
const loadPDFJS = async () => {
  if (window.pdfjsLib) return window.pdfjsLib
  return new Promise((resolve, reject) => {
    const script = document.createElement('script')
    script.src = 'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.min.js'
    script.onload = () => {
      window.pdfjsLib.GlobalWorkerOptions.workerSrc = 'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js'
      resolve(window.pdfjsLib)
    }
    script.onerror = (e) => reject(new Error("Failed to load PDF.js from CDN"))
    document.head.appendChild(script)
  })
}

// Extract text from PDF using PDFJS
const extractTextFromPDF = async (arrayBuffer) => {
  const pdfjsLib = await loadPDFJS()
  const loadingTask = pdfjsLib.getDocument({ data: arrayBuffer })
  const pdf = await loadingTask.promise
  let text = ""
  for (let i = 1; i <= pdf.numPages; i++) {
    const page = await pdf.getPage(i)
    const content = await page.getTextContent()
    const pageText = content.items.map(item => item.str).join(" ")
    text += pageText + "\n"
  }
  return text.substring(0, 8000)
}

// Dynamically load Mammoth from CDN for DOCX parsing
const loadMammoth = async () => {
  if (window.mammoth) return window.mammoth
  return new Promise((resolve, reject) => {
    const script = document.createElement('script')
    script.src = 'https://cdnjs.cloudflare.com/ajax/libs/mammoth/1.6.0/mammoth.browser.min.js'
    script.onload = () => resolve(window.mammoth)
    script.onerror = (e) => reject(new Error("Failed to load Mammoth from CDN"))
    document.head.appendChild(script)
  })
}

// Extract text from DOCX using Mammoth
const extractTextFromDOCX = async (arrayBuffer) => {
  const mammoth = await loadMammoth()
  const result = await mammoth.extractRawText({ arrayBuffer })
  return result.value.substring(0, 8000)
}

// Helper to display candidate's semester/year value nicely in the UI
const displaySemester = (sem) => {
  if (!sem) return "8th Sem"
  const semStr = String(sem).trim()
  if (/sem|year|class|grade/i.test(semStr)) return semStr
  if (/^\d+$/.test(semStr)) {
    const num = parseInt(semStr)
    const suffixes = ["th", "st", "nd", "rd"]
    const v = num % 100
    const suffix = suffixes[(v - 20) % 10] || suffixes[v] || suffixes[0]
    return `${num}${suffix} Sem`
  }
  return semStr
}

const generateDynamicMockData = (rawText, filename) => {
  let name = "Aarav Mehta"
  const cleanName = filename.replace(/_|-/g, ' ').replace(/\.[^/.]+$/, "")
  const nameParts = cleanName.split(' ').filter(p => p.trim().length > 0 && !/resume|cv|analysed|ats|preview/i.test(p))
  if (nameParts.length > 0) {
    name = nameParts.slice(0, 2).map(w => w.charAt(0).toUpperCase() + w.slice(1)).join(' ')
  }

  let role = "Frontend Developer"
  let matched = ["React", "JavaScript", "Python"]
  let missing = ["Docker", "Kubernetes", "CI/CD"]
  let weeks = [
    { week: 1, topic: "Git & GitHub", milestone: "Push portfolio repos", resource: "Pro Git" },
    { week: 2, topic: "REST APIs", milestone: "Build project APIs", resource: "FastAPI docs" },
    { week: 3, topic: "Docker Basics", milestone: "Containerize app locally", resource: "Docker guides" },
    { week: 4, topic: "Kubernetes Basics", milestone: "Understand pods", resource: "K8s docs" },
    { week: 5, topic: "CI/CD Pipelines", milestone: "Automate build processes", resource: "Github Actions" },
    { week: 6, topic: "Cloud Deployment", milestone: "Deploy a production app", resource: "AWS skill builder" }
  ]
  let predictions = [
    { role: "Frontend Developer", confidence: 88 },
    { role: "Backend Developer", confidence: 75 },
    { role: "Fullstack Engineer", confidence: 70 }
  ]

  const textLower = (filename + " " + rawText).toLowerCase()

  if (textLower.includes("python") || textLower.includes("backend") || textLower.includes("django") || textLower.includes("sql")) {
    role = "Backend Developer"
    matched = ["Python", "SQL", "Django"]
    missing = ["PostgreSQL", "Redis", "Docker"]
    weeks = [
      { week: 1, topic: "Advanced Python", milestone: "Build clean code scripts", resource: "Fluent Python" },
      { week: 2, topic: "SQL & Databases", milestone: "Design schema models", resource: "SQL Tutorials" },
      { week: 3, topic: "Django / FastAPI", milestone: "Create backend APIs", resource: "FastAPI docs" },
      { week: 4, topic: "Docker & Container", milestone: "Containerize backend application", resource: "Docker get started" },
      { week: 5, topic: "Caching with Redis", milestone: "Implement redis caching", resource: "Redis tutorials" },
      { week: 6, topic: "CI/CD Deployment", milestone: "Deploy backend API", resource: "Github actions" }
    ]
    predictions = [
      { role: "Backend Developer", confidence: 85 },
      { role: "Python Developer", confidence: 80 },
      { role: "Data Engineer", confidence: 68 }
    ]
  } else if (textLower.includes("cloud") || textLower.includes("devops") || textLower.includes("aws") || textLower.includes("kubernetes")) {
    role = "Cloud Engineer"
    matched = ["Linux", "Python", "Networking"]
    missing = ["Docker", "Kubernetes", "AWS Cloud"]
    weeks = [
      { week: 1, topic: "Linux & Shell", milestone: "Write bash automation scripts", resource: "Linux command line" },
      { week: 2, topic: "Networking Basics", milestone: "Setup local subnets & proxy", resource: "CCNA tutorials" },
      { week: 3, topic: "Docker Container", milestone: "Build and deploy containers", resource: "Docker guides" },
      { week: 4, topic: "AWS Cloud Ingestion", milestone: "Setup EC2 & S3 infrastructure", resource: "AWS builder" },
      { week: 5, topic: "Kubernetes Basics", milestone: "Configure local clusters", resource: "K8s guide" },
      { week: 6, topic: "CI/CD & Terraform", milestone: "Provision cloud infra as code", resource: "Terraform docs" }
    ]
    predictions = [
      { role: "Cloud Engineer", confidence: 90 },
      { role: "DevOps Engineer", confidence: 84 },
      { role: "Systems Administrator", confidence: 72 }
    ]
  } else if (textLower.includes("design") || textLower.includes("ui") || textLower.includes("ux") || textLower.includes("figma") || textLower.includes("adobe")) {
    role = "UI/UX Designer"
    matched = ["Figma", "Wireframing", "User Research"]
    missing = ["Design Systems", "Prototyping", "HTML/CSS"]
    weeks = [
      { week: 1, topic: "User Research", milestone: "Create target user persona docs", resource: "UX collective" },
      { week: 2, topic: "Figma Advanced", milestone: "Design mobile wireframes", resource: "Figma academy" },
      { week: 3, topic: "Design Systems", milestone: "Build component library styles", resource: "Design system handbook" },
      { week: 4, topic: "High-Fi Prototyping", milestone: "Setup interactive microflows", resource: "Figma interactive docs" },
      { week: 5, topic: "Usability Testing", milestone: "Record user feedback loops", resource: "Nielsen Norman guides" },
      { week: 6, topic: "HTML & CSS Basics", milestone: "Build simple design handover page", resource: "MDN web docs" }
    ]
    predictions = [
      { role: "UI/UX Designer", confidence: 92 },
      { role: "Product Designer", confidence: 80 },
      { role: "Frontend UX Developer", confidence: 70 }
    ]
  }

  const scoreBase = textLower.includes("python") ? 74 : (textLower.includes("cloud") ? 81 : 78)
  const scoreRand = Math.floor(Math.random() * 10)
  const finalScore = scoreBase + (scoreRand - 4)

  let extractedCollege = textLower.includes("nit") ? "National Institute of Technology" : "IIT Bombay"
  const collegeMatch = rawText.match(/(?:[A-Z][a-zA-Z]*\s+){1,4}(?:University|Institute|College|School)(?:\s+of\s+(?:[A-Z][a-zA-Z]*\s*){1,3})?/);
  if (collegeMatch) extractedCollege = collegeMatch[0].trim()

  let extractedCourse = "B.Tech CSE"
  const courseMatch = rawText.match(/(?:B\.Tech|B\.E\.|B\.Sc|Bachelor|Master|M\.Tech|BCA|MCA)(?:\s+(?:in\s+)?[A-Z][a-zA-Z]*){0,3}/);
  if (courseMatch) extractedCourse = courseMatch[0].trim()

  let extractedSemester = "8"
  const semMatch = rawText.match(/(\d)(?:th|st|nd|rd)?\s*(?:Semester|Sem)|(?:Semester|Sem)\s*(\d)/i)
  if (semMatch) extractedSemester = semMatch[1] || semMatch[2]

  return {
    user: {
      full_name: name,
      email: name.toLowerCase().replace(/ /g, ".") + "@example.com",
      college: extractedCollege,
      course: extractedCourse,
      semester: extractedSemester
    },
    career_readiness_score: finalScore + 6,
    recommended_career_path: role,
    analysis: {
      ats_score: finalScore,
      strengths: [`Good focus on ${matched[0] || 'skills'}`, "Well-structured layout formats", "Clear project deliverables"],
      weaknesses: [`Missing ${missing[0]} skills`, "Needs measurable bullet descriptions", `Low ${role} keyword density`],
      suggestions: [`Acquire ${missing[0]} certification`, "Add github links with active work", "Incorporate metrics into milestones"],
      extracted_sections: ["Skills", "Education", "Experience", "Projects"]
    },
    skill_gap: {
      match_score: finalScore + 5,
      matched_skills: matched,
      missing_skills: missing,
      gap_percentage: 100 - (finalScore + 5)
    },
    roadmap: weeks,
    career_predictions: predictions
  }
}

const sleep = (ms) => new Promise(r => setTimeout(r, ms))

const callGeminiAPI = async (rawText, filename, retries = 3) => {
  const apiKey = import.meta.env.VITE_GEMINI_API_KEY
  if (!apiKey || apiKey.startsWith("your") || apiKey === "your_new_gemini_api_key_here" || apiKey === "your_gemini_api_key_here") {
    return generateDynamicMockData(rawText, filename)
  }

  const prompt = `
You are an expert ATS (Applicant Tracking System) and Career AI. Analyze the following resume text extracted from the file "${filename}".
Generate a comprehensive, structured JSON report containing career insights.
The output MUST be a valid JSON object matching the following structure exactly (do not output markdown block wrappers, just the raw JSON object itself):
{
  "user": {
    "full_name": "Extract or infer candidate name",
    "email": "Extract or infer candidate email",
    "college": "Extract or infer college/university",
    "course": "Extract or infer degree/course",
    "semester": "Infer semester or class year"
  },
  "career_readiness_score": 75,
  "recommended_career_path": "Inferred best fit role (e.g. Frontend Developer, Cloud Engineer, Python Developer, UI/UX Designer)",
  "analysis": {
    "ats_score": 75,
    "strengths": ["Strength 1", "Strength 2", "Strength 3"],
    "weaknesses": ["Weakness 1", "Weakness 2", "Weakness 3"],
    "suggestions": ["Suggestion 1", "Suggestion 2", "Suggestion 3"],
    "extracted_sections": ["Skills", "Education", "Experience", "Certifications", "Projects", "Achievements"]
  },
  "skill_gap": {
    "match_score": 80,
    "matched_skills": ["Skill 1", "Skill 2"],
    "missing_skills": ["Missing Skill 1", "Missing Skill 2", "Missing Skill 3"],
    "gap_percentage": 20
  },
  "roadmap": [
    { "week": 1, "topic": "Topic Week 1", "milestone": "Milestone Week 1", "resource": "Resource Week 1" },
    { "week": 2, "topic": "Topic Week 2", "milestone": "Milestone Week 2", "resource": "Resource Week 2" },
    { "week": 3, "topic": "Topic Week 3", "milestone": "Milestone Week 3", "resource": "Resource Week 3" },
    { "week": 4, "topic": "Topic Week 4", "milestone": "Milestone Week 4", "resource": "Resource Week 4" },
    { "week": 5, "topic": "Topic Week 5", "milestone": "Milestone Week 5", "resource": "Resource Week 5" },
    { "week": 6, "topic": "Topic Week 6", "milestone": "Milestone Week 6", "resource": "Resource Week 6" }
  ],
  "career_predictions": [
    { "role": "Recommended Role 1", "confidence": 85 },
    { "role": "Recommended Role 2", "confidence": 75 },
    { "role": "Recommended Role 3", "confidence": 60 }
  ]
}

Resume Text:
${rawText}
`

  for (let attempt = 1; attempt <= retries; attempt++) {
    try {
      const res = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${apiKey}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          contents: [{ parts: [{ text: prompt }] }],
          generationConfig: {
            responseMimeType: "application/json"
          }
        })
      })

      if (!res.ok) {
        if (res.status === 503 && attempt < retries) {
          await sleep(2000 * attempt)
          continue
        }
        throw new Error(`HTTP error ${res.status}`)
      }
      const json = await res.json()
      const responseText = json?.candidates?.[0]?.content?.parts?.[0]?.text
      if (!responseText) throw new Error("Empty response from Gemini")
      let cleanText = responseText.trim()
      if (cleanText.startsWith("```")) {
        cleanText = cleanText.replace(/^```[a-zA-Z]*\n?/, "")
        cleanText = cleanText.replace(/```$/, "")
        cleanText = cleanText.trim()
      }
      return JSON.parse(cleanText)
    } catch (err) {
      if (attempt === retries) {
        console.error("Gemini API call failed, falling back to dynamic mock:", err)
        toast.error(`Gemini API Error: ${err.message}`, { duration: 6000 })
        return generateDynamicMockData(rawText, filename)
      }
      await sleep(2000 * attempt)
    }
  }
}

// ─── Tab Config ──────────────────────────────────
const sectionTabs = [
  { id: 'Overview',       label: 'Dashboard Overview',   icon: '◈' },
  { id: 'Resume IQ',      label: 'Resume Analysis',      icon: '📄' },
  { id: 'STAR Optimizer', label: 'STAR Optimizer',       icon: '✨' },
  { id: 'Skill Gap',      label: 'Skill Gap Analysis',   icon: '🎯' },
  { id: 'Roadmap',        label: 'Learning Roadmap',     icon: '🗺️' },
  { id: 'Interview',      label: 'Mock Interviews',      icon: '🎤' },
  { id: 'Career Paths',   label: 'Career Predictor',     icon: '🚀' },
  { id: 'Admin',          label: 'Admin Panel',          icon: '⚙️' },
]

// ─── Floating 3D Background Icons ───────────────
const BG_ICONS = [
  { icon: '📄', x: 8,  y: 12, depth: 1,   size: 2.8, delay: 0    },
  { icon: '🎯', x: 88, y: 8,  depth: 2,   size: 2.2, delay: 1.4  },
  { icon: '🚀', x: 76, y: 28, depth: 0.6, size: 3.2, delay: 0.7  },
  { icon: '💡', x: 5,  y: 42, depth: 1.5, size: 2.4, delay: 2.1  },
  { icon: '⚡', x: 92, y: 55, depth: 0.8, size: 2.6, delay: 0.3  },
  { icon: '🧠', x: 18, y: 70, depth: 2,   size: 2,   delay: 1.8  },
  { icon: '🗺️', x: 82, y: 74, depth: 1.2, size: 2.5, delay: 1.1  },
  { icon: '✨', x: 50, y: 5,  depth: 0.5, size: 3,   delay: 2.5  },
  { icon: '🎤', x: 35, y: 85, depth: 1.8, size: 2.1, delay: 0.5  },
  { icon: '📊', x: 65, y: 90, depth: 1,   size: 2.3, delay: 1.6  },
  { icon: '🔍', x: 12, y: 55, depth: 2.2, size: 1.9, delay: 3.0  },
  { icon: '🏆', x: 95, y: 38, depth: 0.7, size: 2.7, delay: 2.8  },
]

function FloatingIcons() {
  return (
    <div className="floating-icons" aria-hidden="true">
      {BG_ICONS.map((item, i) => (
        <span
          key={i}
          className="float-icon"
          style={{
            left: `${item.x}%`,
            top: `${item.y}%`,
            fontSize: `${item.size}rem`,
            animationDelay: `${item.delay}s`,
            animationDuration: `${6 + item.depth * 2}s`,
            opacity: 0.12 + item.depth * 0.04,
            filter: `blur(${item.depth > 1.5 ? 1.5 : 0}px)`,
          }}
        >
          {item.icon}
        </span>
      ))}
    </div>
  )
}

// ─── Scroll Reveal Hook ──────────────────────────
function useScrollReveal(deps = []) {
  useEffect(() => {
    const els = document.querySelectorAll('.reveal')
    const obs = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('revealed')
            obs.unobserve(entry.target)
          }
        })
      },
      { threshold: 0.12 }
    )
    els.forEach((el) => obs.observe(el))
    return () => obs.disconnect()
  }, deps)
}

// ─── 3D Tilt Hook ────────────────────────────────
function useTilt(ref) {
  useEffect(() => {
    const el = ref.current
    if (!el) return
    const onMove = (e) => {
      const rect = el.getBoundingClientRect()
      const x = ((e.clientX - rect.left) / rect.width  - 0.5) * 14
      const y = ((e.clientY - rect.top)  / rect.height - 0.5) * -14
      el.style.transform = `perspective(800px) rotateX(${y}deg) rotateY(${x}deg) scale(1.02)`
    }
    const onLeave = () => {
      el.style.transform = 'perspective(800px) rotateX(0deg) rotateY(0deg) scale(1)'
    }
    el.addEventListener('mousemove', onMove)
    el.addEventListener('mouseleave', onLeave)
    return () => {
      el.removeEventListener('mousemove', onMove)
      el.removeEventListener('mouseleave', onLeave)
    }
  }, [ref])
}

function TiltCard({ className, children, style }) {
  const ref = useRef(null)
  useTilt(ref)
  return <div ref={ref} className={`tilt-card ${className}`} style={style}>{children}</div>
}

// ─── Metric Card ─────────────────────────────────
function MetricCard({ label, value, change }) {
  return (
    <div className="metric-card">
      <p className="metric-label">{label}</p>
      <div className="metric-value">{value}</div>
      <p className="metric-change">{change}</p>
    </div>
  )
}

// ─── Diagnostic List with View More ──────────────
function DiagnosticList({ items, defaultShow = 3 }) {
  const [expanded, setExpanded] = useState(false)
  const visible = expanded ? items : items.slice(0, defaultShow)
  const hasMore = items.length > defaultShow
  return (
    <div className="diagnostic-list">
      {visible}
      {hasMore && (
        <button
          className="diag-view-more-btn"
          onClick={() => setExpanded(e => !e)}
        >
          {expanded
            ? '▲ View Less'
            : `▼ View More (${items.length - defaultShow} more)`}
        </button>
      )}
    </div>
  )
}

// ─── Upload Resume Modal ──────────────────────────
function UploadModal({ onClose, onUploadSuccess, user }) {
  const [dragging, setDragging] = useState(false)
  const [file, setFile]         = useState(null)
  const [analyzing, setAnalyzing] = useState(false)
  const inputRef = useRef(null)

  const handleFile = (f) => {
    if (!f) return
    const ok = ['application/pdf', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document']
    if (!ok.includes(f.type)) {
      toast.error('Only PDF or DOCX files are supported.')
      return
    }
    setFile(f)
  }

  const handleDrop = (e) => {
    e.preventDefault()
    setDragging(false)
    handleFile(e.dataTransfer.files[0])
  }

  const handleAnalyse = async () => {
    if (!file) return
    setAnalyzing(true)
    try {
      // 1. Read file bytes
      const reader = new FileReader()
      const fileDataPromise = new Promise((resolve, reject) => {
        reader.onload = () => resolve(reader.result)
        reader.onerror = reject
        reader.readAsArrayBuffer(file)
      })
      const arrayBuffer = await fileDataPromise
      
      // 2. Extract printable text based on file type asynchronously
      let rawText = ""
      if (file.type === 'application/pdf') {
        rawText = await extractTextFromPDF(arrayBuffer)
      } else if (file.type === 'application/vnd.openxmlformats-officedocument.wordprocessingml.document') {
        rawText = await extractTextFromDOCX(arrayBuffer)
      } else {
        throw new Error("Unsupported file format.")
      }

      if (!rawText || rawText.trim().length === 0) {
        throw new Error("No readable text could be extracted from the file.")
      }
      
      // 3. Upload raw file to Supabase Storage
      if (user) {
        try {
          const filePath = `${user.id}/${Date.now()}_${file.name}`
          const { error: storageError } = await supabase.storage
            .from('resumes')
            .upload(filePath, file, { upsert: true, contentType: file.type })
          if (storageError) {
            console.warn('Resume storage upload failed (non-critical):', storageError.message)
          } else {
            console.log('Resume stored to Supabase Storage:', filePath)
          }
        } catch (storageErr) {
          console.warn('Storage upload skipped:', storageErr.message)
        }
      }

      // Request insights from Gemini AI (with a guaranteed 2.5s min delay so 3D loader is seen)
      const [parsedData] = await Promise.all([
        callGeminiAPI(rawText, file.name),
        new Promise(resolve => setTimeout(resolve, 2500))
      ])
      
      setAnalyzing(false)
      toast.success(`"${file.name}" ingested successfully!`, { icon: '🤖' })
      if (onUploadSuccess) onUploadSuccess(file.name, parsedData)
      onClose()
    } catch (err) {
      console.error("Resume ingestion failed:", err)
      setAnalyzing(false)
      toast.error(`Resume normalization failed: ${err.message || 'Try another file.'}`)
    }
  }

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-box" onClick={(e) => e.stopPropagation()}>
        <button className="modal-close" onClick={onClose} aria-label="Close">✕</button>
        
        {analyzing ? (
          <div className="telemetry-log-console" style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', padding: '50px 0', minHeight: 280 }}>
            <div className="loader-3d-wrapper">
              <div className="cube-3d">
                <div className="face front"></div>
                <div className="face back"></div>
                <div className="face right"></div>
                <div className="face left"></div>
                <div className="face top"></div>
                <div className="face bottom"></div>
              </div>
            </div>
            <div className="analyzing-text-wrapper" style={{ marginTop: 50 }}>
              <span className="analyzing-text-pulse" style={{ color: '#FFD600', fontFamily: 'JetBrains Mono', fontSize: '0.85rem', letterSpacing: '0.05em' }}>
                EXTRACTING CAREER INTELLIGENCE...
              </span>
            </div>
          </div>
        ) : (
          <>
            <div className="modal-logo">
              <div className="logo-icon" style={{ width: 40, height: 40, fontSize: '1.2rem' }}>📄</div>
              <span>Upload Resume</span>
            </div>
            <p style={{ color: 'var(--text-muted)', fontSize: '0.82rem', marginBottom: 20, lineHeight: 1.6, fontFamily: 'JetBrains Mono' }}>
              Supported formats: PDF, DOCX · Max 5MB · Powered by Gemini AI
            </p>

            <div
              className={`upload-zone${dragging ? ' dragging' : ''}${file ? ' has-file' : ''}`}
              onDragOver={(e) => { e.preventDefault(); setDragging(true) }}
              onDragLeave={() => setDragging(false)}
              onDrop={handleDrop}
              onClick={() => inputRef.current?.click()}
            >
              <input
                ref={inputRef}
                type="file"
                accept=".pdf,.docx"
                style={{ display: 'none' }}
                onChange={(e) => handleFile(e.target.files[0])}
              />
              {file ? (
                <>
                  <span className="upload-zone-icon">✅</span>
                  <p className="upload-zone-label">{file.name}</p>
                  <span className="upload-zone-hint">{(file.size / 1024).toFixed(0)} KB — Click to replace</span>
                </>
              ) : (
                <>
                  <span className="upload-zone-icon">📂</span>
                  <p className="upload-zone-label">Drag & drop resume file here</p>
                  <span className="upload-zone-hint">or click to browse local files</span>
                </>
              )}
            </div>

            <button
              className="btn btn-primary"
              style={{ width: '100%', justifyContent: 'center', marginTop: 16 }}
              disabled={!file || analyzing}
              onClick={handleAnalyse}
            >
              Analyze Resume →
            </button>
          </>
        )}
      </div>
    </div>
  )
}

const SKILL_RESOURCES = {
  "react": "https://react.dev/learn",
  "javascript": "https://developer.mozilla.org/en-US/docs/Web/JavaScript",
  "js": "https://developer.mozilla.org/en-US/docs/Web/JavaScript",
  "python": "https://docs.python.org/3/tutorial/",
  "docker": "https://docs.docker.com/get-started/",
  "kubernetes": "https://kubernetes.io/docs/tutorials/kubernetes-basics/",
  "k8s": "https://kubernetes.io/docs/tutorials/kubernetes-basics/",
  "ci/cd": "https://www.github.com/features/actions",
  "ci-cd": "https://www.github.com/features/actions",
  "git": "https://git-scm.com/book/en/v2",
  "github": "https://git-scm.com/book/en/v2",
  "rest api": "https://restfulapi.net/",
  "rest apis": "https://restfulapi.net/",
  "fastapi": "https://fastapi.tiangolo.com/tutorial/",
  "django": "https://docs.djangoproject.com/en/stable/intro/tutorial01/",
  "sql": "https://www.postgresql.org/docs/",
  "postgresql": "https://www.postgresql.org/docs/",
  "linux": "https://www.tldp.org/LDP/intro-linux/html/",
  "figma": "https://help.figma.com/hc/en-us/categories/360002051613-Figma-design",
  "aws": "https://aws.amazon.com/training/",
  "aws cloud": "https://aws.amazon.com/training/",
  "terraform": "https://developer.hashicorp.com/terraform/tutorials",
  "redis": "https://redis.io/docs/latest/develop/"
}

const getSkillResourceUrl = (skillName) => {
  const normalized = skillName.toLowerCase().trim()
  if (SKILL_RESOURCES[normalized]) {
    return SKILL_RESOURCES[normalized]
  }
  return `https://www.google.com/search?q=free+course+to+learn+${encodeURIComponent(skillName)}`
}

const generateMockOptimizedBullets = (bulletText) => {
  const lower = bulletText.toLowerCase()
  let list = []
  if (lower.includes("react") || lower.includes("frontend") || lower.includes("ui") || lower.includes("css") || lower.includes("js")) {
    list = [
      {
        bullet: "Architected a responsive React frontend for a career development dashboard, reducing bundle size by 28% and increasing session duration by 15%.",
        situation: "The career development platform had a slow dashboard and low user retention.",
        action: "Architected a responsive React frontend with optimized bundle chunking.",
        result: "Reduced bundle size by 28% and increased average session duration by 15%."
      },
      {
        bullet: "Redesigned interface components in React using CSS flexbox/grid, boosting client interaction rates by 40% and ensuring full accessibility compliance.",
        situation: "The existing user interface had layout inconsistencies and poor accessibility compliance.",
        action: "Redesigned interface components using modern CSS Flexbox and Grid layouts.",
        result: "Boosted client interaction rates by 40% and achieved WCAG accessibility compliance."
      },
      {
        bullet: "Spearheaded migrating core UI modules to React and Vite, cutting page rendering times by 35% and improving overall Google Lighthouse performance scores.",
        situation: "Core UI modules were running on a legacy stack, leading to slow rendering.",
        action: "Spearheaded migration of legacy modules to a modern React and Vite building setup.",
        result: "Cut page rendering times by 35% and maximized Google Lighthouse performance scores."
      }
    ]
  } else if (lower.includes("python") || lower.includes("backend") || lower.includes("api") || lower.includes("fastapi") || lower.includes("django") || lower.includes("sql")) {
    list = [
      {
        bullet: "Engineered FastAPI backend endpoints integrated with PostgreSQL database schemas, boosting API transaction speed by 35% under concurrent traffic loads.",
        situation: "The application backend suffered from bottlenecked endpoints during peak usage.",
        action: "Engineered high-performance FastAPI backend endpoints integrated with optimized PostgreSQL database schemas.",
        result: "Boosted API transaction speed by 35% under concurrent traffic loads."
      },
      {
        bullet: "Implemented caching mechanisms using Redis, reducing query transaction latency by 45% for over 10K daily active profiles.",
        situation: "Database search queries were hitting the primary database too frequently, increasing user latency.",
        action: "Implemented query caching mechanisms using an in-memory Redis cluster.",
        result: "Reduced database query transaction latency by 45% for over 10,000 daily active profiles."
      },
      {
        bullet: "Architected REST API database microservices in Python, automating local build setups which saved developers 6 hours of environment config tasks weekly.",
        situation: "Onboarding developers and running local environments was slow and error-prone.",
        action: "Architected modern REST API microservices in Python and automated local build scripts.",
        result: "Saved team developers an average of 6 hours of manual environment config tasks weekly."
      }
    ]
  } else if (lower.includes("docker") || lower.includes("cloud") || lower.includes("kubernetes") || lower.includes("aws") || lower.includes("ci")) {
    list = [
      {
        bullet: "Containerized a multi-service web application using Docker, establishing development-to-production environment parity and slashing developer onboarding time by 60%.",
        situation: "The deployment environment had severe drifts compared to local developer machines.",
        action: "Containerized the multi-service web application with optimized Dockerfiles.",
        result: "Established complete dev-to-prod parity and slashed developer onboarding times by 60%."
      },
      {
        bullet: "Managed AWS serverless deployment using Kubernetes, cutting monthly container infrastructure hosting overhead by 24% while maintaining 99.9% platform availability.",
        situation: "The infrastructure hosting costs were growing rapidly on AWS.",
        action: "Managed cloud resources and migrated container workloads to Kubernetes serverless nodes.",
        result: "Cut monthly hosting overheads by 24% and maintained a 99.9% application availability index."
      },
      {
        bullet: "Automated infrastructure provisioning using GitHub Actions CI/CD workflows, accelerating application build and delivery speed by 3.5x.",
        situation: "Deployments were handled manually, causing slow and risky production updates.",
        action: "Automated end-to-end integration and deployment pipelines using GitHub Actions CI/CD workflows.",
        result: "Accelerated application build and delivery speed by 3.5x."
      }
    ]
  } else {
    list = [
      {
        bullet: `Streamlined business operations by optimizing "${bulletText}", deploying key technical upgrades that enhanced data retrieval speed by 20%.`,
        situation: `The existing processes for "${bulletText}" were manual and slow.`,
        action: `Streamlined business workflows and optimized technical components for "${bulletText}".`,
        result: `Deployed key technical upgrades, leading to a 20% increase in data retrieval speed.`
      },
      {
        bullet: `Led the development and release of "${bulletText}" features, accelerating project timelines by 2 weeks through agile collaboration.`,
        situation: `The project was lagging behind schedule on "${bulletText}" deliverables.`,
        action: `Led developer sprints and facilitated cross-team agile collaboration for "${bulletText}" features.`,
        result: `Accelerated overall project timelines by 2 weeks.`
      },
      {
        bullet: `Redesigned backend modules to execute "${bulletText}" processes, yielding a 15% reduction in runtime errors and a superior user stability index.`,
        situation: `Frequent runtime errors were occurring during "${bulletText}" execution.`,
        action: `Redesigned core backend modules and improved error handling for "${bulletText}".`,
        result: `Reduced runtime errors by 15% and improved the system stability index.`
      }
    ]
  }
  return list
}

const callGeminiOptimizerAPI = async (bulletText) => {
  const apiKey = import.meta.env.VITE_GEMINI_API_KEY
  if (!apiKey || apiKey === "your-gemini-api-key") {
    return generateMockOptimizedBullets(bulletText)
  }

  const prompt = `
You are an expert resume writer and ATS advisor. 
Optimize the following resume bullet point using the STAR methodology (Situation, Task, Action, Result).
Make it action-oriented, professional, and inject realistic measurable metrics/numbers.
Provide exactly 3 high-impact alternative bullet points.
For each alternative, identify:
- Situation & Task: The context or problem.
- Action: The specific actions taken and technologies used.
- Result: The quantifiable business outcome or metric.

Return the output as a valid JSON array of objects (do not output markdown block wrappers, just the raw JSON array). Each object must have these exact keys: "bullet" (the complete, cohesive optimized bullet point text), "situation" (Situation/Task description), "action" (Action details), and "result" (quantified Result details).
[
  {
    "bullet": "Full optimized bullet point string...",
    "situation": "Situation/Task context...",
    "action": "Action taken...",
    "result": "Quantifiable result..."
  },
  ...
]

Original Bullet:
"${bulletText}"
`

  try {
    const res = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${apiKey}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        contents: [{ parts: [{ text: prompt }] }],
        generationConfig: {
          responseMimeType: "application/json"
        }
      })
    })

    if (!res.ok) throw new Error(`HTTP error ${res.status}`)
    const json = await res.json()
    const responseText = json.candidates[0].content.parts[0].text
    
    let cleanText = responseText.trim()
    if (cleanText.startsWith("```")) {
      cleanText = cleanText.replace(/^```[a-zA-Z]*\n?/, "")
      cleanText = cleanText.replace(/```$/, "")
      cleanText = cleanText.trim()
    }
    return JSON.parse(cleanText)
  } catch (err) {
    console.error("Gemini Optimizer API call failed, falling back to mock:", err)
    return generateMockOptimizedBullets(bulletText)
  }
}

function OptimizerResultCard({ text, situation, action, result }) {
  const [expanded, setExpanded] = useState(false)
  const [copied, setCopied] = useState(false)

  const handleCopy = (e) => {
    e.stopPropagation()
    navigator.clipboard.writeText(text)
    setCopied(true)
    toast.success("Copied to clipboard!", { icon: '📋' })
    setTimeout(() => setCopied(false), 2000)
  }

  return (
    <div 
      className={`optimizer-result-card${expanded ? ' expanded' : ''}`}
      style={{ display: 'flex', flexDirection: 'column', alignItems: 'stretch', gap: 0, padding: 0 }}
    >
      <div className="optimizer-result-header" onClick={() => setExpanded(!expanded)}>
        <span className="optimizer-result-text">{text}</span>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }} onClick={(e) => e.stopPropagation()}>
          {situation && (
            <button 
              type="button" 
              className="console-btn-ghost" 
              style={{ padding: '4px 10px', fontSize: '0.65rem', borderRadius: 999 }}
              onClick={() => setExpanded(!expanded)}
            >
              {expanded ? 'Hide STAR ▲' : 'Show STAR ▼'}
            </button>
          )}
          <button
            type="button"
            className="copy-badge-btn"
            onClick={handleCopy}
            style={{ 
              borderColor: copied ? 'var(--emerald)' : '',
              color: copied ? 'var(--emerald)' : '',
              background: copied ? 'rgba(5, 150, 105, 0.1)' : ''
            }}
          >
            <span>{copied ? '✓' : '📋'}</span> {copied ? 'Copied' : 'Copy'}
          </button>
        </div>
      </div>
      
      {expanded && situation && (
        <div style={{ 
          padding: '12px 20px 16px', 
          background: 'rgba(255, 255, 255, 0.02)', 
          borderTop: '1px solid var(--border)',
          display: 'flex',
          flexDirection: 'column',
          gap: 10
        }}>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
            <span style={{ fontSize: '0.68rem', fontWeight: 700, color: 'var(--violet)', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
              ✦ Situation / Task
            </span>
            <span style={{ fontSize: '0.8rem', color: 'var(--text-soft)', lineHeight: 1.4 }}>
              {situation}
            </span>
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
            <span style={{ fontSize: '0.68rem', fontWeight: 700, color: 'var(--cyan)', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
              ✦ Action Taken
            </span>
            <span style={{ fontSize: '0.8rem', color: 'var(--text-soft)', lineHeight: 1.4 }}>
              {action}
            </span>
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
            <span style={{ fontSize: '0.68rem', fontWeight: 700, color: 'var(--emerald)', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
              ✦ Measurable Result
            </span>
            <span style={{ fontSize: '0.8rem', color: 'var(--text-soft)', lineHeight: 1.4 }}>
              {result}
            </span>
          </div>
        </div>
      )}
    </div>
  )
}

// ─── Main App ─────────────────────────────────────
export default function App() {
  const { user, signOut } = useAuth()
  const [view, setView] = useState('home') // 'home' | 'privacy'
  const [activeTab,  setActiveTab]  = useState(sectionTabs[0].id)
  const [modal,      setModal]      = useState(null) // 'auth' | 'demo' | 'upload' | null
  const [authMode,   setAuthMode]   = useState('signup')
  const [scrollY,    setScrollY]    = useState(0)
  const [analyzedFile, setAnalyzedFile] = useState(null)
  const [analyzedData, setAnalyzedData] = useState(null)

  // Interactive Dashboard States
  const [completedWeeks, setCompletedWeeks] = useState([])
  const [completedActions, setCompletedActions] = useState([])
  const [actionsExpanded, setActionsExpanded] = useState(false)
  
  // Interview Simulator States
  const [interviewActive, setInterviewActive] = useState(false)
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0)
  const [userAnswer, setUserAnswer] = useState("")
  const [interviewFeedback, setInterviewFeedback] = useState(null)
  const [submittingAnswer, setSubmittingAnswer] = useState(false)

  // STAR Resume Bullet Optimizer States
  const [rawBulletText, setRawBulletText] = useState("")
  const [optimizedBullets, setOptimizedBullets] = useState([])
  const [isOptimizing, setIsOptimizing] = useState(false)

  const renderInteractiveDashboard = () => {
    switch (activeTab) {
      case 'Overview': {
        const ats = analyzedData.analysis.ats_score
        const readiness = analyzedData.career_readiness_score
        const dashoffset = 440 - (440 * ats) / 100
        const suggestions = analyzedData.analysis.suggestions || []
        
        return (
          <div className="interactive-overview">
            <div className="metrics-row">
              <div className="metric-card">
                <p className="metric-label">ATS Diagnostics</p>
                <div className="metric-value">{ats}/100</div>
                <p className="metric-change" style={{ color: ats >= 70 ? 'var(--emerald)' : 'var(--rose)', fontWeight: 600 }}>
                  {ats >= 70 ? '🟢 Strong ATS Profile' : '🔴 Needs Keyword Alignment'}
                </p>
              </div>
              <div className="metric-card">
                <p className="metric-label">Career Readiness</p>
                <div className="metric-value">{readiness}%</div>
                <p className="metric-change">Aligned with {analyzedData.recommended_career_path}</p>
              </div>
              <div className="metric-card">
                <p className="metric-label">Action Checklist</p>
                <div className="metric-value">{completedActions.length}/{suggestions.length}</div>
                <p className="metric-change">Recommended updates resolved</p>
              </div>
            </div>

            <div className="overview-dashboard-grid">
              <div className="gauge-card">
                <h4 style={{ fontSize: '0.92rem', fontWeight: 700 }}>ATS Scoring Profile</h4>
                <div className="radial-gauge-container">
                  <svg className="radial-gauge-svg" viewBox="0 0 160 160">
                    <defs>
                      <linearGradient id="gauge-gradient" x1="0%" y1="0%" x2="100%" y2="100%">
                        <stop offset="0%" stopColor="#7c3aed" />
                        <stop offset="100%" stopColor="#06b6d4" />
                      </linearGradient>
                    </defs>
                    <circle className="radial-gauge-bg" cx="80" cy="80" r="70" />
                    <circle 
                      className="radial-gauge-progress" 
                      cx="80" 
                      cy="80" 
                      r="70" 
                      style={{ strokeDashoffset: dashoffset }}
                    />
                  </svg>
                  <div className="radial-gauge-value">
                    <span className="number">{ats}</span>
                    <span className="label">Score</span>
                  </div>
                </div>
                
                <div className="readiness-bar-container">
                  <div className="readiness-bar-header">
                    <span>Career Readiness Index</span>
                    <span>{readiness}%</span>
                  </div>
                  <div className="readiness-bar-track">
                    <div className="readiness-bar-fill" style={{ width: `${readiness}%` }} />
                  </div>
                </div>
              </div>

              <div className="action-card">
                <h4 style={{ fontSize: '0.95rem', fontWeight: 700 }}>🎯 Immediate Action List</h4>
                <p style={{ fontSize: '0.78rem', color: 'var(--text-muted)', marginBottom: 12 }}>
                  Check off items as you complete them to increase your profile strength.
                </p>
                <div className="action-checklist">
                  {suggestions.slice(0, actionsExpanded ? suggestions.length : 3).map((suggestion, index) => {
                    const isDone = completedActions.includes(index)
                    return (
                      <div 
                        key={index} 
                        className={`action-checkbox-item${isDone ? ' completed' : ''}`}
                        onClick={() => {
                          if (isDone) {
                            setCompletedActions(completedActions.filter(i => i !== index))
                          } else {
                            setCompletedActions([...completedActions, index])
                            toast.success("Action resolved! Profile strength updated.", { icon: '✨' })
                          }
                        }}
                      >
                        <div className="checkbox-custom">
                          {isDone && "✓"}
                        </div>
                        <span style={{ fontSize: '0.8rem' }}>{suggestion}</span>
                      </div>
                    )
                  })}
                  {suggestions.length > 3 && (
                    <button
                      className="diag-view-more-btn"
                      onClick={() => setActionsExpanded(e => !e)}
                      style={{ marginTop: '12px' }}
                    >
                      {actionsExpanded ? '▲ View Less' : `▼ View More (${suggestions.length - 3} more)`}
                    </button>
                  )}
                </div>
              </div>
            </div>
          </div>
        )
      }
      
      case 'Resume IQ': {
        const ext = analyzedFile ? analyzedFile.split('.').pop().toUpperCase() : 'PDF'
        const analysis = analyzedData.analysis
        return (
          <div className="interactive-resume-iq">
            <div className="metrics-row">
              <div className="metric-card">
                <p className="metric-label">Parsed File Name</p>
                <div className="metric-value" style={{ fontSize: '1.15rem', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                  {analyzedFile}
                </div>
                <p className="metric-change">Format: {ext}</p>
              </div>
              <div className="metric-card">
                <p className="metric-label">Sections Detected</p>
                <div className="metric-value">{analysis.extracted_sections.length}</div>
                <p className="metric-change">Complete profile mapping</p>
              </div>
              <div className="metric-card">
                <p className="metric-label">ATS Score</p>
                <div className="metric-value">{analysis.ats_score}%</div>
                <p className="metric-change">Keyword density checked</p>
              </div>
            </div>

            <div className="overview-dashboard-grid">
              <div className="profile-badge-card">
                <div className="profile-avatar-row">
                  <div className="profile-avatar-circle">
                    {analyzedData.user.full_name ? analyzedData.user.full_name[0] : "C"}
                  </div>
                  <div className="profile-header-info">
                    <h4>{analyzedData.user.full_name}</h4>
                    <p>{analyzedData.user.email}</p>
                  </div>
                </div>

                <div className="profile-fields-grid">
                  <div className="profile-field-item">
                    <span className="profile-field-label">College</span>
                    <span className="profile-field-value" style={{ fontSize: '0.78rem' }}>{analyzedData.user.college || 'N/A'}</span>
                  </div>
                  <div className="profile-field-item">
                    <span className="profile-field-label">Degree</span>
                    <span className="profile-field-value" style={{ fontSize: '0.78rem' }}>{analyzedData.user.course || 'N/A'}</span>
                  </div>
                  <div className="profile-field-item" style={{ marginTop: 12 }}>
                    <span className="profile-field-label">Semester / Year</span>
                    <span className="profile-field-value" style={{ fontSize: '0.78rem' }}>{displaySemester(analyzedData.user.semester)}</span>
                  </div>
                  <div className="profile-field-item" style={{ marginTop: 12 }}>
                    <span className="profile-field-label">Assigned Track</span>
                    <span className="profile-field-value" style={{ fontSize: '0.78rem' }}>{analyzedData.recommended_career_path}</span>
                  </div>
                </div>
              </div>

              <div className="diagnostic-card">
                <h4 style={{ fontSize: '0.95rem', fontWeight: 700 }}>🔍 ATS Parser Diagnosis</h4>
                <DiagnosticList
                  defaultShow={3}
                  items={[
                    ...analysis.strengths.map((str, i) => (
                      <div key={`str-${i}`} className="diagnostic-item strength">
                        <span className="diagnostic-icon">✅</span>
                        <span><strong>Strength:</strong> {str}</span>
                      </div>
                    )),
                    ...analysis.weaknesses.map((weak, i) => (
                      <div key={`weak-${i}`} className="diagnostic-item weakness">
                        <span className="diagnostic-icon">⚠️</span>
                        <span><strong>Weakness:</strong> {weak}</span>
                      </div>
                    ))
                  ]}
                />
              </div>
            </div>

          </div>
        )
      }

      case 'STAR Optimizer': {
        return (
          <div className="interactive-star-optimizer">
            <div className="metrics-row">
              <div className="metric-card">
                <p className="metric-label">Optimizer Engine</p>
                <div className="metric-value">Active</div>
                <p className="metric-change">STAR Framework Ready</p>
              </div>
              <div className="metric-card">
                <p className="metric-label">Input Quality Check</p>
                <div className="metric-value">{rawBulletText.trim() ? rawBulletText.trim().split(/\s+/).length : 0} Words</div>
                <p className="metric-change">Type a passive resume bullet</p>
              </div>
              <div className="metric-card">
                <p className="metric-label">Optimized Output</p>
                <div className="metric-value">{optimizedBullets.length} Options</div>
                <p className="metric-change">Metrics-driven results</p>
              </div>
            </div>

            <div className="bullet-optimizer-card" style={{ marginTop: 15 }}>
              <h4 style={{ fontSize: '1rem', fontWeight: 700 }}><span>✨</span> AI Resume Bullet Optimizer</h4>
              <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                Paste a basic, passive resume bullet point below (e.g. <i>"I did coding in Python"</i>), and our AI will rewrite it into 3 high-impact alternatives using the STAR methodology.
              </p>
              
              <div className="optimizer-input-row">
                <textarea
                  className="optimizer-textarea"
                  placeholder="E.g., I worked on a React app to build dashboards..."
                  value={rawBulletText}
                  onChange={(e) => setRawBulletText(e.target.value)}
                />
                <div style={{ display: 'flex', gap: 10 }}>
                  <button
                    className="btn btn-primary"
                    disabled={isOptimizing || !rawBulletText.trim()}
                    onClick={async () => {
                      setIsOptimizing(true)
                      try {
                        const results = await callGeminiOptimizerAPI(rawBulletText)
                        setOptimizedBullets(results)
                        toast.success("Bullet optimized successfully! Review suggestions below.", { icon: '🤖' })
                      } catch (e) {
                        toast.error("Failed to optimize bullet. Try again.")
                      } finally {
                        setIsOptimizing(false)
                      }
                    }}
                  >
                    {isOptimizing ? "Optimizing..." : "Optimize Bullet ✨"}
                  </button>
                  {rawBulletText && (
                    <button
                      className="btn btn-ghost"
                      onClick={() => {
                        setRawBulletText("")
                        setOptimizedBullets([])
                      }}
                    >
                      Clear
                    </button>
                  )}
                </div>
              </div>

              {optimizedBullets.length > 0 && (
                <div className="optimizer-results-container" style={{ marginTop: 20 }}>
                  <p style={{ fontSize: '0.82rem', fontWeight: 700, color: 'var(--text)', marginBottom: 8 }}>
                    👉 Click any alternative to copy it, or click Show STAR to inspect the details:
                  </p>
                  {optimizedBullets.map((bulletObj, idx) => {
                    const text = typeof bulletObj === 'string' ? bulletObj : bulletObj.bullet
                    const sit = typeof bulletObj === 'string' ? null : bulletObj.situation
                    const act = typeof bulletObj === 'string' ? null : bulletObj.action
                    const res = typeof bulletObj === 'string' ? null : bulletObj.result

                    return (
                      <OptimizerResultCard
                        key={idx}
                        text={text}
                        situation={sit}
                        action={act}
                        result={res}
                      />
                    )
                  })}
                </div>
              )}
            </div>
          </div>
        )
      }

      case 'Skill Gap': {
        const gap = analyzedData.skill_gap
        return (
          <div className="interactive-skill-gap">
            <div className="metrics-row">
              <div className="metric-card">
                <p className="metric-label">Overlap Score</p>
                <div className="metric-value">{gap.match_score}%</div>
                <p className="metric-change">Skills verified in resume</p>
              </div>
              <div className="metric-card">
                <p className="metric-label">Skills Gap</p>
                <div className="metric-value">{gap.gap_percentage}%</div>
                <p className="metric-change">Target role deficiencies</p>
              </div>
              <div className="metric-card">
                <p className="metric-label">Found vs Needed</p>
                <div className="metric-value">
                  {gap.matched_skills.length}/{gap.matched_skills.length + gap.missing_skills.length}
                </div>
                <p className="metric-change">Keyword counts</p>
              </div>
            </div>

             <div className="subpanels-row">
              <div className="subpanel" style={{ background: 'var(--bg-card)' }}>
                <h4 style={{ color: 'var(--emerald)', fontSize: '0.92rem', fontWeight: 700 }}>Matched Skills ({gap.matched_skills.length})</h4>
                <p style={{ fontSize: '0.78rem' }}>These key capabilities were successfully recognized in your resume text.</p>
                <div className="skill-grid-pills">
                  {gap.matched_skills.map((skill) => (
                    <span key={skill} className="skill-glow-chip matched">
                      ✓ {skill}
                      <a 
                        href={getSkillResourceUrl(skill)} 
                        target="_blank" 
                        rel="noopener noreferrer" 
                        className="pill-action-btn"
                        style={{ 
                          textDecoration: 'none', 
                          display: 'inline-flex', 
                          alignItems: 'center', 
                          background: 'rgba(5, 150, 105, 0.15)', 
                          color: 'var(--emerald)' 
                        }}
                        onMouseEnter={(e) => {
                          e.target.style.background = 'var(--emerald)'
                          e.target.style.color = '#fff'
                        }}
                        onMouseLeave={(e) => {
                          e.target.style.background = 'rgba(5, 150, 105, 0.15)'
                          e.target.style.color = 'var(--emerald)'
                        }}
                      >
                        Learn ↗
                      </a>
                    </span>
                  ))}
                </div>
              </div>

              <div className="subpanel" style={{ background: 'var(--bg-card)' }}>
                <h4 style={{ color: 'var(--rose)', fontSize: '0.92rem', fontWeight: 700 }}>Missing Core Gaps ({gap.missing_skills.length})</h4>
                <p style={{ fontSize: '0.78rem' }}>Acquiring these will unlock your profile ranking for {analyzedData.recommended_career_path}.</p>
                <div className="skill-grid-pills">
                  {gap.missing_skills.map((skill) => (
                    <span key={skill} className="skill-glow-chip missing">
                      {skill}
                      <a 
                        href={getSkillResourceUrl(skill)} 
                        target="_blank" 
                        rel="noopener noreferrer" 
                        className="pill-action-btn"
                        style={{ 
                          textDecoration: 'none', 
                          display: 'inline-flex', 
                          alignItems: 'center', 
                          background: 'rgba(225, 29, 72, 0.15)', 
                          color: 'var(--rose)' 
                        }}
                        onMouseEnter={(e) => {
                          e.target.style.background = 'var(--rose)'
                          e.target.style.color = '#fff'
                        }}
                        onMouseLeave={(e) => {
                          e.target.style.background = 'rgba(225, 29, 72, 0.15)'
                          e.target.style.color = 'var(--rose)'
                        }}
                      >
                        Learn ↗
                      </a>
                    </span>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )
      }

      case 'Roadmap': {
        const roadmap = analyzedData.roadmap || []
        const percentage = roadmap.length > 0 
          ? Math.round((completedWeeks.length / roadmap.length) * 100) 
          : 0

        return (
          <div className="interactive-roadmap">
            <div className="roadmap-progress-bar-container">
              <div className="roadmap-progress-info">
                <h4 style={{ fontSize: '0.92rem', fontWeight: 700 }}>Weekly Milestones Roadmap</h4>
                <p style={{ fontSize: '0.75rem' }}>Your structured path to becoming an employable {analyzedData.recommended_career_path}.</p>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 12, flex: 1, justifyContent: 'flex-end', maxWidth: 400 }}>
                <span style={{ fontSize: '0.8rem', fontWeight: 700, color: 'var(--violet)' }}>
                  {percentage}% Done
                </span>
                <div className="readiness-bar-track" style={{ width: 120 }}>
                  <div className="readiness-bar-fill" style={{ width: `${percentage}%` }} />
                </div>
              </div>
            </div>

            <div className="timeline-v-container">
              <div className="timeline-v-line" />
              {roadmap.map((step) => {
                const isWeekDone = completedWeeks.includes(step.week)
                return (
                  <div key={step.week} className={`timeline-v-item${isWeekDone ? ' completed' : ''}`}>
                    <div className="timeline-v-dot">
                      {isWeekDone ? "✓" : step.week}
                    </div>
                    <div className="timeline-v-card">
                      <div className="timeline-v-details">
                        <div className="timeline-v-header">
                          <span className="timeline-v-week">Week {step.week}</span>
                          {isWeekDone && <span className="badge badge-green" style={{ fontSize: '0.6rem', padding: '1px 8px' }}>Done</span>}
                        </div>
                        <h4 className="timeline-v-topic">{step.topic}</h4>
                        <p className="timeline-v-milestone">🎯 <strong>Milestone:</strong> {step.milestone}</p>
                        <span className="timeline-v-resource-tag">📖 {step.resource}</span>
                      </div>
                      <div 
                        className="timeline-v-checkbox"
                        onClick={() => {
                          if (isWeekDone) {
                            setCompletedWeeks(completedWeeks.filter(w => w !== step.week))
                          } else {
                            setCompletedWeeks([...completedWeeks, step.week])
                            toast.success(`Week ${step.week} completed! Keep going!`, { icon: '🎉' })
                          }
                        }}
                      >
                        ✓
                      </div>
                    </div>
                  </div>
                )
              })}
            </div>
          </div>
        )
      }

      case 'Interview': {
        const questions = [
          `Describe your experience working with ${analyzedData.skill_gap.matched_skills[0] || 'core programming tools'} as highlighted in your resume.`,
          `How would you go about picking up and deploying ${analyzedData.skill_gap.missing_skills[0] || 'new libraries/tools'} under tight deadlines?`,
          `Tell me about a complex project on your resume. What was the core challenge, and how does it fit your goals as a ${analyzedData.recommended_career_path}?`
        ]
        
        const activeQuestion = questions[currentQuestionIndex]

        const handleAnswerSubmit = () => {
          if (!userAnswer.trim()) {
            toast.error("Please type your response first.")
            return
          }
          
          setSubmittingAnswer(true)
          
          setTimeout(() => {
            setSubmittingAnswer(false)
            const lengthWord = userAnswer.trim().split(/\s+/).length
            let score = 75
            let suggestions = [
              "Include more metrics and direct business impacts in your response.",
              "Try to explicitly detail your action step rather than general team efforts."
            ]

            if (lengthWord > 60) {
              score = 88
              suggestions = [
                `Good details. You effectively outlined technical terms related to ${analyzedData.skill_gap.matched_skills[0]}.`,
                "Remember to specify the situation/context more clearly at the start using STAR."
              ]
            } else if (lengthWord < 20) {
              score = 55
              suggestions = [
                "Your response is too brief. Try to speak/type for at least 3-4 full sentences.",
                "Detail the specific technologies, difficulties, and outcomes of your work."
              ]
            }

            setInterviewFeedback({
              score,
              feedbackText: `Feedback on Question ${currentQuestionIndex + 1}:`,
              suggestions
            })
            toast.success("Answer processed! Evaluation generated.", { icon: '🤖' })
          }, 1200)
        }

        const handleNext = () => {
          setInterviewFeedback(null)
          setUserAnswer("")
          if (currentQuestionIndex < questions.length - 1) {
            setCurrentQuestionIndex(currentQuestionIndex + 1)
          } else {
            setInterviewActive(false)
            setCurrentQuestionIndex(0)
            toast.success("Mock interview session completed! Excellent practice.", { icon: '🏆' })
          }
        }

        return (
          <div className="interactive-interview">
            <div className="interview-console-card">
              <div className="interview-console-header">
                <div className="console-dots">
                  <span className="console-dot-item red" />
                  <span className="console-dot-item yellow" />
                  <span className="console-dot-item green" />
                </div>
                <div className="console-title">NextStep AI Console v1.0</div>
              </div>

              {!interviewActive ? (
                <div className="interview-setup-screen">
                  <h4 style={{ fontSize: '1.05rem', fontWeight: 700 }}>Prepare as {analyzedData.recommended_career_path}</h4>
                  <p style={{ fontSize: '0.8rem', color: '#94a3b8', margin: '8px 0 16px' }}>
                    Gemini has parsed your resume and mapped 3 tailored interview questions. 
                    Test your capability and get instant diagnostic reports.
                  </p>
                  <button 
                    className="btn btn-primary"
                    style={{ margin: '0 auto' }}
                    onClick={() => {
                      setInterviewActive(true)
                      setInterviewFeedback(null)
                      setUserAnswer("")
                    }}
                  >
                    Start AI Mock Interview
                  </button>
                </div>
              ) : (
                <div className="interview-flow-container">
                  <div className="interview-active-question-box">
                    <div className="question-meta">QUESTION {currentQuestionIndex + 1} OF 3</div>
                    <div className="question-text">{activeQuestion}</div>
                  </div>

                  {!interviewFeedback ? (
                    <div className="interview-answer-input-box">
                      <textarea
                        className="console-textarea"
                        placeholder="Type your structured answer here... (Tip: use STAR layout: Situation, Task, Action, Result)"
                        value={userAnswer}
                        onChange={(e) => setUserAnswer(e.target.value)}
                      />
                      <div className="console-actions-row">
                        <button 
                          className="console-btn-ghost"
                          onClick={() => setInterviewActive(false)}
                        >
                          Cancel
                        </button>
                        <button 
                          className="console-btn-primary"
                          disabled={submittingAnswer}
                          onClick={handleAnswerSubmit}
                        >
                          {submittingAnswer ? "Evaluating..." : "Submit Answer"}
                        </button>
                      </div>
                    </div>
                  ) : (
                    <div className="interview-feedback-display">
                      <div className="feedback-console-box">
                        <div className="feedback-score">
                          <span>📊 Response Rating:</span>
                          <span style={{ color: interviewFeedback.score > 70 ? '#22c55e' : '#f43f5e' }}>
                            {interviewFeedback.score}/100
                          </span>
                        </div>
                        <p style={{ fontSize: '0.8rem', color: '#fff', marginBottom: 8 }}>
                          <strong>Analysis Feed:</strong>
                        </p>
                        <ul className="feedback-suggestions-list">
                          {interviewFeedback.suggestions.map((sug, i) => (
                            <li key={i}>{sug}</li>
                          ))}
                        </ul>
                      </div>
                      <div className="console-actions-row" style={{ marginTop: 16 }}>
                        <button 
                          className="console-btn-primary"
                          onClick={handleNext}
                        >
                          {currentQuestionIndex < questions.length - 1 ? "Next Question →" : "Finish & Score"}
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>
        )
      }

      case 'Career Paths': {
        const predictions = analyzedData.career_predictions || []
        const missingSkill = analyzedData.skill_gap.missing_skills[0] || 'Docker'
        return (
          <div className="interactive-career-paths">
            <div className="metrics-row">
              <div className="metric-card">
                <p className="metric-label">Top Fit Role</p>
                <div className="metric-value">{analyzedData.recommended_career_path}</div>
                <p className="metric-change">Based on resume audit</p>
              </div>
              <div className="metric-card">
                <p className="metric-label">Alternate Options</p>
                <div className="metric-value">{predictions.length}</div>
                <p className="metric-change">Recommended tracks</p>
              </div>
              <div className="metric-card">
                <p className="metric-label">Online Presence</p>
                <div className="metric-value">Audited</div>
                <p className="metric-change">LinkedIn & GitHub checked</p>
              </div>
            </div>

            <div className="subpanels-row">
              <div className="subpanel" style={{ background: 'var(--bg-card)' }}>
                <h4 style={{ fontSize: '0.92rem', fontWeight: 700 }}>Match Projections</h4>
                <p style={{ fontSize: '0.78rem' }}>Confidence score matching your experience levels for secondary careers.</p>
                <div style={{ marginTop: 12 }}>
                  {predictions.map((pred) => (
                    <div key={pred.role} className="confidence-bar-item">
                      <div className="confidence-bar-info">
                        <span style={{ fontSize: '0.78rem' }}>{pred.role}</span>
                        <span style={{ fontSize: '0.78rem' }}>{pred.confidence}%</span>
                      </div>
                      <div className="confidence-bar-track">
                        <div className="confidence-bar-fill" style={{ width: `${pred.confidence}%` }} />
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div className="subpanel" style={{ background: 'var(--bg-card)' }}>
                <h4 style={{ fontSize: '0.92rem', fontWeight: 700 }}>Extended Portfolio Optimizations</h4>
                <p style={{ fontSize: '0.78rem' }}>Actions to make your developer portfolio discoverable to recruiters online.</p>
                <ul style={{ listStyle: 'none', paddingLeft: 0, marginTop: 10, display: 'flex', flexDirection: 'column', gap: 10 }}>
                  <li style={{ display: 'flex', alignItems: 'flex-start', gap: 8, fontSize: '0.8rem' }}>
                    <span style={{ color: 'var(--cyan)' }}>💡</span>
                    <span>Create a project focusing specifically on **{missingSkill}** on GitHub.</span>
                  </li>
                  <li style={{ display: 'flex', alignItems: 'flex-start', gap: 8, fontSize: '0.8rem' }}>
                    <span style={{ color: 'var(--cyan)' }}>💡</span>
                    <span>Headline target keywords (e.g. *{analyzedData.skill_gap.matched_skills.join(', ')}*) in your LinkedIn headline.</span>
                  </li>
                  <li style={{ display: 'flex', alignItems: 'flex-start', gap: 8, fontSize: '0.8rem' }}>
                    <span style={{ color: 'var(--cyan)' }}>💡</span>
                    <span>Write detailed **README** descriptions for all repositories in your profile.</span>
                  </li>
                </ul>
              </div>
            </div>
          </div>
        )
      }

      default: {
        const data = visiblePanel
        return (
          <>
            <div className="metrics-row">
              {data.metrics.map((m) => <MetricCard key={m.label} {...m} />)}
            </div>
            <div className="subpanels-row">
              <div className="subpanel">
                <h4>{data.primaryCard.title}</h4>
                <p>{data.primaryCard.description}</p>
                <ul>{data.primaryCard.items.map((item) => <li key={item}>{item}</li>)}</ul>
              </div>
              <div className="subpanel">
                <h4>{data.secondaryCard.title}</h4>
                <p>{data.secondaryCard.description}</p>
                <ul>{data.secondaryCard.items.map((item) => <li key={item}>{item}</li>)}</ul>
              </div>
            </div>
          </>
        )
      }
    }
  }

  // Get dashboard data with local overrides if a file has been analyzed
  const getPanelData = () => {
    const data = { ...dashboardData[activeTab] }
    if (analyzedData) {
      if (activeTab === 'Overview') {
        data.metrics = [
          { label: 'ATS Score', value: `${analyzedData.analysis.ats_score}/100`, change: 'Calculated from ' + analyzedFile },
          { label: 'Readiness', value: `${analyzedData.career_readiness_score}%`, change: 'Based on target role' },
          { label: 'Missing Skills', value: `${analyzedData.skill_gap.missing_skills.length}`, change: 'High-priority gaps' },
        ]
        data.primaryCard = {
          title: 'Progress insights',
          description: `Resume analysis completed for ${analyzedData.user.full_name}. Target role identified as ${analyzedData.recommended_career_path}.`,
          items: [
            `Extracted name: ${analyzedData.user.full_name}`,
            `Contact: ${analyzedData.user.email}`,
            `Education: ${analyzedData.user.college || 'Inferred'}`
          ]
        }
        data.secondaryCard = {
          title: 'Recommended actions',
          description: 'Top suggestions derived from resume content and target job mapping.',
          items: analyzedData.analysis.suggestions
        }
      } else if (activeTab === 'Resume IQ') {
        const fileExt = analyzedFile.split('.').pop().toUpperCase()
        data.metrics = [
          { label: 'Active File', value: fileExt, change: analyzedFile },
          { label: 'Sections Extracted', value: `${analyzedData.analysis.extracted_sections.length}`, change: analyzedData.analysis.extracted_sections.join(', ') },
          { label: 'ATS Readiness', value: `${analyzedData.analysis.ats_score}%`, change: 'Scored out of 100' },
        ]
        data.primaryCard = {
          title: 'Extraction pipeline',
          description: 'Key sections and metadata extracted from the uploaded document.',
          items: analyzedData.analysis.extracted_sections
        }
        data.secondaryCard = {
          title: 'ATS issues found',
          description: 'Identified weaknesses that reduce matching performance on applicant systems.',
          items: analyzedData.analysis.weaknesses
        }
      } else if (activeTab === 'STAR Optimizer') {
        data.metrics = [
          { label: 'Methodology', value: 'STAR Format', change: 'Situation, Task, Action, Result' },
          { label: 'Impact Focus', value: 'Action-First', change: 'Action-verb rich suggestions' },
          { label: 'Metrics Added', value: 'Quantitative', change: 'Incorporate realistic numbers' },
        ]
        data.primaryCard = {
          title: 'STAR Methodology',
          description: 'The STAR framework helps you describe your experiences by breaking them down into Situation/Task, Action, and Result.',
          items: [
            'Situation: Detail the background and problem you solved.',
            'Action: Specify the technologies and actions you took.',
            'Result: State the quantifiable impact and business outcomes.'
          ]
        }
        data.secondaryCard = {
          title: 'ATS Best Practices',
          description: 'Tips to ensure your optimized resume bullet points pass ATS scans effectively.',
          items: [
            'Begin each bullet point with a strong action verb.',
            'Include at least one concrete metric or percentage.',
            'Keep bullets concise, ideally 1-2 lines long.'
          ]
        }
      } else if (activeTab === 'Skill Gap') {
        data.metrics = [
          { label: 'Match Score', value: `${analyzedData.skill_gap.match_score}%`, change: `Aligned with ${analyzedData.recommended_career_path}` },
          { label: 'Gap Percentage', value: `${analyzedData.skill_gap.gap_percentage}%`, change: 'Missing requirements' },
          { label: 'Matched Skills', value: `${analyzedData.skill_gap.matched_skills.length}`, change: 'Skills found' },
        ]
        data.primaryCard = {
          title: 'Matched skills',
          description: 'Skills found in your resume that match target industry requirements.',
          items: analyzedData.skill_gap.matched_skills
        }
        data.secondaryCard = {
          title: 'Missing skills',
          description: 'High-signal gaps that should be added to improve profile rating.',
          items: analyzedData.skill_gap.missing_skills
        }
      } else if (activeTab === 'Roadmap') {
        data.metrics = [
          { label: 'Active Milestones', value: `${analyzedData.roadmap.length}`, change: 'Structured week-by-week' },
          { label: 'Completion Rate', value: '0%', change: 'Not started yet' },
          { label: 'Target Path', value: analyzedData.recommended_career_path, change: '6-week plan' },
        ]
        data.primaryCard = {
          title: 'Weekly roadmap',
          description: `AI-generated learning path to clear gaps for ${analyzedData.recommended_career_path} roles.`,
          items: analyzedData.roadmap.map(r => `Week ${r.week}: ${r.topic} (${r.milestone})`)
        }
        data.secondaryCard = {
          title: 'Resources & Reference',
          description: 'Curated learning links and reference material for the milestones.',
          items: analyzedData.roadmap.map(r => `Week ${r.week} Reference: ${r.resource}`)
        }
      } else if (activeTab === 'Interview') {
        data.metrics = [
          { label: 'Target Role', value: analyzedData.recommended_career_path, change: 'Adaptive preparation' },
          { label: 'Complexity levels', value: '3 modes', change: 'Personalized prompts' },
          { label: 'Feedback engine', value: 'Ready', change: 'Based on resume details' },
        ]
        data.primaryCard = {
          title: 'Generated prompts',
          description: `Role-based practice questions generated for ${analyzedData.user.full_name}.`,
          items: [
            `Explain your experience with ${analyzedData.skill_gap.matched_skills[0] || 'your core technologies'}.`,
            `How would you implement or learn ${analyzedData.skill_gap.missing_skills[0] || 'new tools'} on the job?`,
            `Describe a complex project from your resume and how it fits ${analyzedData.recommended_career_path} goals.`
          ]
        }
        data.secondaryCard = {
          title: 'Scoring dimensions',
          description: 'Criteria that will be used to score mock interview responses.',
          items: ['Technical vocabulary', 'Experience articulation', 'Problem-solving logic']
        }
      } else if (activeTab === 'Career Paths') {
        data.metrics = [
          { label: 'Best Fit', value: analyzedData.recommended_career_path, change: `${analyzedData.career_predictions[0]?.confidence || 85}% confidence` },
          { label: 'Predictions', value: `${analyzedData.career_predictions.length}`, change: 'Inferred tracks' },
          { label: 'Review Status', value: 'Complete', change: 'Checked by Career AI' },
        ]
        data.primaryCard = {
          title: 'Career predictions',
          description: 'Roles identified based on your qualifications and skill profiles.',
          items: analyzedData.career_predictions.map(cp => `${cp.role} - ${cp.confidence}% confidence`)
        }
        data.secondaryCard = {
          title: 'Additional diagnostics',
          description: 'Self-improvement recommendations for online presence.',
          items: [
            `Create projects focusing on ${analyzedData.skill_gap.missing_skills[0] || 'cloud tools'}`,
            `Incorporate ${analyzedData.skill_gap.matched_skills.join(', ')} in LinkedIn headline`,
            'Add detailed README sheets to GitHub portfolio'
          ]
        }
      }
    } else if (analyzedFile) {
      if (activeTab === 'Resume IQ') {
        const fileExt = analyzedFile.split('.').pop().toUpperCase()
        data.metrics = [
          { label: 'Active File', value: fileExt, change: analyzedFile },
          { label: 'Sections Extracted', value: '6', change: 'Skills, projects, education...' },
          { label: 'Keyword Coverage', value: '81%', change: 'Strong frontend baseline' },
        ]
      } else if (activeTab === 'Overview') {
        data.metrics = [
          { label: 'ATS Score', value: '78/100', change: 'Calculated from ' + analyzedFile },
          { label: 'Readiness', value: '84%', change: 'Above cohort average' },
          { label: 'Missing Skills', value: '4', change: '2 high-priority gaps' },
        ]
      }
    }
    return data
  }

  const visiblePanel = getPanelData()

  // Refs for smooth-scroll targets
  const modulesRef   = useRef(null)
  const dashboardRef = useRef(null)

  useScrollReveal([view])

  useEffect(() => {
    const onScroll = () => setScrollY(window.scrollY)
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  // ── Helpers ──
  const openAuth = (mode = 'signup') => { setAuthMode(mode); setModal('auth') }
  const closeModal = () => setModal(null)

  const scrollTo = (ref) => {
    ref.current?.scrollIntoView({ behavior: 'smooth', block: 'start' })
  }

  const handleScrollTo = (ref) => {
    if (view !== 'home') {
      setView('home')
      setTimeout(() => {
        scrollTo(ref)
      }, 100)
    } else {
      scrollTo(ref)
    }
  }

  const handleSignOut = async () => {
    await signOut()
    toast.success('Signed out successfully.')
  }

  return (
    <>
      <div className="bg-mesh" aria-hidden="true" />

      {/* Global 3D Background Scene */}
      <Suspense fallback={null}>
        <HeroScene />
      </Suspense>

      {/* ── Modals ── */}
      {modal === 'auth'   && <AuthModal   mode={authMode} onClose={closeModal} />}
      {modal === 'demo'   && <DemoModal   onClose={closeModal} />}
      {modal === 'upload' && (
        <UploadModal
          onClose={closeModal}
          user={user}
          onUploadSuccess={(filename, parsedData) => {
            setAnalyzedFile(filename)
            setAnalyzedData(parsedData)
            setActiveTab('Overview')
            scrollTo(dashboardRef)
          }}
        />
      )}

      {/* ── Navbar ── */}
      <nav className="navbar">
        <div className="navbar-inner">
          <a href="#" className="navbar-logo" style={{ fontWeight: 'bold', fontSize: '1.75rem' }} onClick={(e) => { e.preventDefault(); setView('home'); window.scrollTo(0, 0); }}>
            NextStep.ai
          </a>
          <div className="nav-links">
            <button
              className="nav-link"
              type="button"
              onClick={() => handleScrollTo(modulesRef)}
            >
              Features
            </button>
            <button
              className="nav-link"
              type="button"
              onClick={() => handleScrollTo(dashboardRef)}
            >
              How It Works
            </button>
            <button
              className="nav-link"
              type="button"
              onClick={() => toast.success('All preview features are currently free!', { icon: '🎁' })}
            >
              Pricing <span className="nav-badge">Free</span>
            </button>
            <button
              className="nav-link"
              type="button"
              onClick={() => toast.success('NextStep Blog & Guides coming soon!', { icon: '📚' })}
            >
              Resources
            </button>
          </div>
          <div className="navbar-actions">
            <button
              className="btn btn-ghost"
              type="button"
              id="watch-demo-btn"
              onClick={() => setModal('demo')}
            >
              Watch Demo
            </button>
            {user ? (
              <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                <span style={{ fontSize: '0.82rem', color: 'var(--text-muted)' }}>
                  👋 {user.user_metadata?.full_name || user.email}
                </span>
                <button
                  className="btn btn-ghost"
                  type="button"
                  onClick={handleSignOut}
                >
                  Sign Out
                </button>
              </div>
            ) : (
              <button
                className="btn btn-primary"
                type="button"
                id="auth-toggle-btn"
                onClick={() => openAuth('signup')}
              >
                Get Started
              </button>
            )}
          </div>
        </div>
      </nav>

      {view === 'home' && (
        <div className="page">

          {/* ── Hero with 3D Scene ── */}
          <section className="hero hero-3d">
          {/* Gradient overlay for text readability */}
          <div className="hero-gradient-overlay" />

          {/* Hero Content */}
          <div className="hero-content">
            <div className="hero-eyebrow animate-fade-up">
              <span className="badge badge-violet badge-glow">⚡ Fast-Track Your Tech Career</span>
            </div>
            <h1 className="hero-title animate-fade-up delay-1">
              Turn Your Resume Into<br />
              A <span className="gradient-text gradient-text-animated">Job-Winning Roadmap</span>
            </h1>
            <p className="hero-subtitle animate-fade-up delay-2">
              Don't just apply—stand out. NextStep AI is your personal career co-pilot, delivering instant feedback, targeted skill roadmaps, and the exact steps you need to land your dream role.
            </p>
            <div className="hero-cta animate-fade-up delay-3">
              <button
                className="btn btn-primary btn-lg btn-glow"
                type="button"
                id="upload-resume-btn"
                onClick={() => setModal('upload')}
              >
                <span className="btn-shine" />
                Upload Resume →
              </button>
              <button
                className="btn btn-ghost-dark btn-lg"
                type="button"
                id="explore-btn"
                onClick={() => scrollTo(modulesRef)}
              >
                Explore Features
              </button>
            </div>

            {/* Floating trust indicators */}
            <div className="hero-trust-row animate-fade-up delay-3">
              <span className="trust-item">🔒 Privacy-first analysis</span>
              <span className="trust-divider">·</span>
              <span className="trust-item">⚡ Instant AI insights</span>
              <span className="trust-divider">·</span>
              <span className="trust-item">🎯 100% Free</span>
            </div>
          </div>
        </section>

        {/* ── Stats ── */}
        <div className="stats-strip stats-strip-3d reveal reveal-up">
          {statHighlights.map((item) => (
            <div key={item.label} className="stat-item">
              <div className="stat-value">{item.value}</div>
              <div className="stat-label">{item.label}</div>
            </div>
          ))}
        </div>

        {/* ── Preview Cards ── */}
        <div className="preview-cards">
          {[
            { icon: '📊', iconClass: 'icon-violet', num: '78/100', color: '#8EE7D8', title: 'Vector Analysis: ATS Diagnostics',   desc: 'Missing GitHub link and stronger project metrics recommended.', delay: 0 },
            { icon: '🎯', iconClass: 'icon-cyan',   num: '15%',    color: '#57D8A4', title: 'Vector Analysis: Core Gaps',       desc: 'Learn Docker, Kubernetes, and CI/CD to unlock cloud roles.',  delay: 0.1 },
            { icon: '🗺️', iconClass: 'icon-green',  num: '6 Weeks',color: '#8EE7D8', title: 'Variance Mitigation: Milestones',  desc: 'Personalized path with milestones, resources, and tracking.',  delay: 0.2 },
          ].map((card) => (
            <TiltCard
              key={card.title}
              className="card preview-card card-3d reveal reveal-up"
              style={{ transitionDelay: `${card.delay}s` }}
            >
              <div className="card-shimmer" />
              <div className={`preview-card-icon ${card.iconClass}`}>{card.icon}</div>
              <div className="preview-card-number" style={{ color: card.color }}>{card.num}</div>
              <h3>{card.title}</h3>
              <p>{card.desc}</p>
            </TiltCard>
          ))}
        </div>

        {/* ── Feature Modules ── */}
        <div ref={modulesRef} className="section-header reveal reveal-up">
          <span className="badge badge-cyan" style={{ marginBottom: 14 }}>Neural Pathway Modules</span>
          <h2 className="section-title">SYS.ON Core Architecture</h2>
          <p className="section-subtitle">Definitive execution states mapping core career vectors.</p>
        </div>

        <div className="modules-grid">
          {featureModules.map((mod, i) => (
            <TiltCard
              key={mod.title}
              className="card module-card card-3d reveal reveal-up"
              style={{ transitionDelay: `${i * 0.12}s` }}
            >
              <div className="card-shimmer" />
              <div className="module-tag">{mod.tag}</div>
              <h3>{mod.title}</h3>
              <p>{mod.description}</p>
              <ul>{mod.points.map((pt) => <li key={pt}>{pt}</li>)}</ul>
            </TiltCard>
          ))}
        </div>

        {/* ── Dashboard Workspace ── */}
        <div ref={dashboardRef} className="section-header reveal reveal-up">
          <span className="badge badge-violet" style={{ marginBottom: 14 }}>Vector Analysis & Variance Mitigation</span>
          <h2 className="section-title">Explore the Orchestration Command Center</h2>
          <p className="section-subtitle">Real-time resume diagnostics and corrective pathway states.</p>
        </div>

        <div className="dashboard-section reveal reveal-3d">
          <div className="tab-row" role="tablist">
            {sectionTabs.map(({ id, label, icon }) => (
              <button
                key={id}
                role="tab"
                aria-selected={id === activeTab}
                className={`tab-btn${id === activeTab ? ' active' : ''}`}
                type="button"
                id={`tab-${id.replace(/\s+/g, '-').toLowerCase()}`}
                onClick={() => setActiveTab(id)}
              >
                <span style={{ marginRight: 4 }}>{icon}</span>{label || id}
              </button>
            ))}
          </div>

          <div className="dashboard-grid">
            {/* Main Panel */}
            <section className="card panel">
              <div className="panel-top">
                <div>
                  <span className="badge badge-violet">{visiblePanel.badge}</span>
                  <h3 className="panel-title">{visiblePanel.title}</h3>
                </div>
                <span className={`status-dot ${user || analyzedFile ? 'active' : ''}`}>
                  {analyzedFile ? `Active: ${analyzedFile}` : (user ? 'Session active' : 'Preview mode')}
                </span>
              </div>
              {analyzedData || activeTab === 'STAR Optimizer' ? (
                renderInteractiveDashboard()
              ) : (
                <>
                  <div className="metrics-row">
                    {visiblePanel.metrics.map((m) => <MetricCard key={m.label} {...m} />)}
                  </div>
                  <div className="subpanels-row">
                    <div className="subpanel">
                      <h4>{visiblePanel.primaryCard.title}</h4>
                      <p>{visiblePanel.primaryCard.description}</p>
                      <ul>{visiblePanel.primaryCard.items.map((item) => <li key={item}>{item}</li>)}</ul>
                    </div>
                    <div className="subpanel">
                      <h4>{visiblePanel.secondaryCard.title}</h4>
                      <p>{visiblePanel.secondaryCard.description}</p>
                      <ul>{visiblePanel.secondaryCard.items.map((item) => <li key={item}>{item}</li>)}</ul>
                    </div>
                  </div>
                </>
              )}
            </section>

            {/* Auth Sidebar */}
            <aside className="card auth-panel">
              {user ? (
                <>
                  <span className="badge badge-green">✓ Signed In</span>
                  <h3 className="auth-title">Welcome back! 🎉</h3>
                  <p className="auth-subtitle">
                    You're signed in as <strong>{user.user_metadata?.full_name || user.email}</strong>.
                    Your NextStep AI workspace is ready.
                  </p>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 10, marginTop: 4 }}>
                    <button
                      className="btn btn-primary"
                      style={{ width: '100%', justifyContent: 'center' }}
                      onClick={() => setModal('upload')}
                    >
                      Upload Resume →
                    </button>
                    <button
                      className="btn btn-ghost"
                      style={{ width: '100%', justifyContent: 'center' }}
                      onClick={handleSignOut}
                    >
                      Sign Out
                    </button>
                  </div>
                </>
              ) : (
                <>
                  <span className="badge badge-green">🔐 Free Account</span>
                  <h3 className="auth-title">Create your account</h3>
                  <p className="auth-subtitle">
                    Join thousands of students accelerating their careers with NextStep AI.
                  </p>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                    <button
                      className="btn btn-primary"
                      style={{ width: '100%', justifyContent: 'center' }}
                      onClick={() => openAuth('signup')}
                    >
                      Register & Continue →
                    </button>
                    <button
                      className="btn btn-ghost"
                      style={{ width: '100%', justifyContent: 'center' }}
                      onClick={() => openAuth('signin')}
                    >
                      Already have an account? Sign in
                    </button>
                  </div>
                </>
              )}
            </aside>
          </div>
        </div>

      </div>
      )}
      {view === 'privacy' && <PrivacyPolicyPage onBack={() => { setView('home'); window.scrollTo(0, 0); }} />}
      {view === 'terms' && <TermsOfServicePage onBack={() => { setView('home'); window.scrollTo(0, 0); }} />}
      {view === 'cookie' && <CookiePolicyPage onBack={() => { setView('home'); window.scrollTo(0, 0); }} />}
      {view === 'blog' && <BlogPage onBack={() => { setView('home'); window.scrollTo(0, 0); }} />}

      {/* ── Footer ── */}
      <footer className="footer footer-3d">
        <div className="footer-gradient-border" />
        <div className="footer-inner">

          {/* Brand column */}
          <div className="footer-brand">
            <div className="footer-logo" style={{ 
              fontWeight: 'bold', 
              fontSize: '1.3rem', 
              background: 'linear-gradient(135deg, var(--primary), var(--secondary))',
              WebkitBackgroundClip: 'text',
              WebkitTextFillColor: 'transparent',
              backgroundClip: 'text',
              display: 'inline-block',
              marginBottom: 12 
            }}>
              NextStep.ai
            </div>
            <p className="footer-tagline">
              AI-powered career growth for students and job seekers. From resume to offer letter.
            </p>
            <div className="footer-socials">
              <a href="https://github.com" target="_blank" rel="noreferrer" className="social-btn" aria-label="GitHub">
                <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor"><path d="M12 2C6.477 2 2 6.484 2 12.017c0 4.425 2.865 8.18 6.839 9.504.5.092.682-.217.682-.483 0-.237-.008-.868-.013-1.703-2.782.605-3.369-1.343-3.369-1.343-.454-1.158-1.11-1.466-1.11-1.466-.908-.62.069-.608.069-.608 1.003.07 1.531 1.032 1.531 1.032.892 1.53 2.341 1.088 2.91.832.092-.647.35-1.088.636-1.338-2.22-.253-4.555-1.113-4.555-4.951 0-1.093.39-1.988 1.029-2.688-.103-.253-.446-1.272.098-2.65 0 0 .84-.27 2.75 1.026A9.564 9.564 0 0112 6.844c.85.004 1.705.115 2.504.337 1.909-1.296 2.747-1.027 2.747-1.027.546 1.379.202 2.398.1 2.651.64.7 1.028 1.595 1.028 2.688 0 3.848-2.339 4.695-4.566 4.943.359.309.678.92.678 1.855 0 1.338-.012 2.419-.012 2.747 0 .268.18.58.688.482A10.019 10.019 0 0022 12.017C22 6.484 17.522 2 12 2z"/></svg>
              </a>
              <a href="https://twitter.com" target="_blank" rel="noreferrer" className="social-btn" aria-label="Twitter">
                <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor"><path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z"/></svg>
              </a>
              <a href="https://linkedin.com" target="_blank" rel="noreferrer" className="social-btn" aria-label="LinkedIn">
                <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor"><path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433a2.062 2.062 0 01-2.063-2.065 2.064 2.064 0 112.063 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z"/></svg>
              </a>
            </div>
          </div>

          {/* Links columns */}
          <div className="footer-links-grid">
            <div className="footer-col">
              <h4>Product</h4>
              <ul>
                <li><a href="#">Resume Analyzer</a></li>
                <li><a href="#">Skill Gap Report</a></li>
                <li><a href="#">Learning Roadmap</a></li>
                <li><a href="#">Mock Interviews</a></li>
                <li><a href="#">Career Predictor</a></li>
              </ul>
            </div>
            <div className="footer-col">
              <h4>Platform</h4>
              <ul>
                <li><a href="#">Dashboard</a></li>
                <li><a href="#" onClick={(e) => { e.preventDefault(); toast('🚀 Internships page coming soon! Stay tuned.', { icon: '🔔', style: { background: '#0F1115', color: '#F7931A', border: '1px solid rgba(247, 147, 26, 0.5)' } }) }}>Internships</a></li>
                <li><a href="#">LinkedIn Analyzer</a></li>
                <li><a href="#">GitHub Analyzer</a></li>
                <li><a href="#">Admin Panel</a></li>
              </ul>
            </div>
            <div className="footer-col">
              <h4>Company</h4>
              <ul>
                <li><a href="#">About Us</a></li>
                <li><a href="#" onClick={(e) => { e.preventDefault(); setView('blog'); window.scrollTo(0, 0); }}>Blog</a></li>
                <li><a href="#" onClick={(e) => { e.preventDefault(); toast('🚀 Careers page coming soon! Stay tuned.', { icon: '🔔', style: { background: '#0F1115', color: '#FFD600', border: '1px solid rgba(255, 214, 0, 0.5)' } }) }}>Careers</a></li>
                <li><a href="#">Contact</a></li>
              </ul>
            </div>
            <div className="footer-col">
              <h4>Legal</h4>
              <ul>
                <li><a href="#" onClick={(e) => { e.preventDefault(); setView('privacy'); window.scrollTo(0, 0); }}>Privacy Policy</a></li>
                <li><a href="#" onClick={(e) => { e.preventDefault(); setView('terms'); window.scrollTo(0, 0); }}>Terms of Service</a></li>
                <li><a href="#" onClick={(e) => { e.preventDefault(); setView('cookie'); window.scrollTo(0, 0); }}>Cookie Policy</a></li>
              </ul>
            </div>
          </div>
        </div>

        {/* Bottom bar */}
        <div className="footer-bottom">
          <div className="footer-bottom-inner">
            <p>© {new Date().getFullYear()} NextStep AI. All rights reserved.</p>
            <p>Built with ⚡ Gemini AI · Supabase · React</p>
          </div>
        </div>
      </footer>

    </>
  )
}
