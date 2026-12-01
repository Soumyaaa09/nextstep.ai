import React from 'react'

export default function AboutUsPage({ onBack }) {
  return (
    <div className="privacy-container">
      <button className="privacy-back-btn" onClick={onBack}>
        ← Back to Home
      </button>

      <header className="privacy-header">
        <span className="badge badge-cyan">About Us</span>
        <h1>Welcome to NextStep AI</h1>
        <p className="privacy-last-updated">Empowering the next generation of tech talent.</p>
      </header>

      <div className="privacy-content">
        <section>
          <h2>Our Mission</h2>
          <p>
            At NextStep AI, our mission is to bridge the gap between education and employment by providing actionable, AI-driven career guidance. We believe that every student and job seeker deserves a clear roadmap to success, tailored to their unique skills and aspirations.
          </p>
        </section>

        <hr />

        <section>
          <h2>What We Do</h2>
          <p>
            We leverage advanced artificial intelligence to analyze resumes, identify skill gaps, and generate personalized learning roadmaps. Our platform transforms a static resume into a dynamic, job-winning strategy, offering features such as:
          </p>
          <ul>
            <li><strong>Resume IQ:</strong> Deep ATS diagnostics and keyword alignment.</li>
            <li><strong>STAR Optimizer:</strong> Transforming passive bullet points into impactful, metrics-driven achievements.</li>
            <li><strong>Skill Gap Analysis:</strong> Highlighting critical missing skills for your target role.</li>
            <li><strong>Career Roadmap:</strong> Step-by-step milestones to land your dream job.</li>
            <li><strong>Interview Prep:</strong> AI-powered mock interviews tailored to your profile.</li>
          </ul>
        </section>

        <hr />

        <section>
          <h2>Our Story</h2>
          <p>
            NextStep AI was born out of a common frustration: the hiring process is often opaque, and many talented individuals struggle to present their skills effectively. We set out to create a tool that not only evaluates where you are but actively guides you to where you need to be. By combining cutting-edge AI with proven career development strategies, we’ve built a platform that acts as your personal career co-pilot.
          </p>
        </section>

        <hr />

        <section>
          <h2>Contact Us</h2>
          <p>We're always looking for ways to improve and help you succeed. If you have any questions, feedback, or partnership inquiries, please reach out:</p>
          <p>
            <strong>Email:</strong> <a href="mailto:support@nextstepai.com">support@nextstepai.com</a>
          </p>
        </section>
      </div>

      <div className="privacy-footer-btn-container">
        <button className="btn btn-primary btn-glow" onClick={onBack}>
          Back to Home
        </button>
      </div>
    </div>
  )
}
