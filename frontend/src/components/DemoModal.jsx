// src/components/DemoModal.jsx
import { useState } from 'react'

export default function DemoModal({ onClose }) {
  const [activeMode, setActiveMode] = useState('video') // 'video' | 'steps'

  const steps = [
    { icon: '📄', title: 'Upload Your Resume', desc: 'Drag & drop your PDF or DOCX resume. Our AI extracts skills, experience, and projects in seconds.' },
    { icon: '🎯', title: 'Get Your ATS Score', desc: 'See exactly how your resume scores against Applicant Tracking Systems and what to fix.' },
    { icon: '🗺️', title: 'Get a Personalized Roadmap', desc: 'AI generates a 6-week learning plan tailored to your target role and current skill gaps.' },
    { icon: '🎤', title: 'Practice Interviews', desc: 'Role-specific mock interviews with difficulty control and performance scoring.' },
    { icon: '🚀', title: 'Get Internship Matches', desc: 'AI recommends internships ranked by your profile match score — apply with confidence.' },
  ]

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className={`modal-box demo-modal-box ${activeMode === 'video' ? 'video-mode' : ''}`} onClick={(e) => e.stopPropagation()}>
        <button className="modal-close" onClick={onClose} aria-label="Close">✕</button>

        <div className="modal-logo" style={{ justifyContent: 'center' }}>
          <img src="/logo.png" alt="NextStep.ai" className="brand-logo-img" />
          <span style={{ marginLeft: 6, fontSize: '0.95rem' }}>How It Works</span>
        </div>

        {/* Tab Toggle */}
        <div className="modal-tabs">
          <button
            type="button"
            className={`modal-tab ${activeMode === 'video' ? 'active' : ''}`}
            onClick={() => setActiveMode('video')}
          >
            🎥 Watch Video Demo
          </button>
          <button
            type="button"
            className={`modal-tab ${activeMode === 'steps' ? 'active' : ''}`}
            onClick={() => setActiveMode('steps')}
          >
            📝 Step-by-Step Guide
          </button>
        </div>

        {activeMode === 'video' ? (
          <div className="demo-video-container">
            <div className="demo-video-wrapper">
              <video
                className="demo-video"
                controls
                autoPlay
                muted
                loop
                playsInline
                src="/create_a_short_demo_video_for.mp4"
                poster="https://images.unsplash.com/photo-1531403009284-440f080d1e12?auto=format&fit=crop&w=800&q=80"
              >
                Your browser does not support the video tag.
              </video>
            </div>
            <p className="demo-video-caption">
              Learn how NextStep AI helps you land your next dream job.
            </p>
          </div>
        ) : (
          <>
            <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem', marginBottom: 24, lineHeight: 1.6 }}>
              From resume upload to job offer — here's your 5-step journey.
            </p>

            <div className="demo-steps">
              {steps.map((step, i) => (
                <div key={i} className="demo-step">
                  <div className="demo-step-num">
                    <span>{step.icon}</span>
                  </div>
                  <div className="demo-step-content">
                    <div className="demo-step-title">
                      <span className="demo-step-index">Step {i + 1}</span>
                      {step.title}
                    </div>
                    <p>{step.desc}</p>
                  </div>
                </div>
              ))}
            </div>
          </>
        )}

        <button
          className="btn btn-primary"
          style={{ width: '100%', justifyContent: 'center', marginTop: 8 }}
          onClick={onClose}
        >
          Get Started Free →
        </button>
      </div>
    </div>
  )
}
