import React from 'react'

export default function TermsOfServicePage({ onBack }) {
  return (
    <div className="privacy-container">
      <button className="privacy-back-btn" onClick={onBack}>
        ← Back to Home
      </button>

      <header className="privacy-header">
        <span className="badge badge-cyan">Legal Document</span>
        <h1>Terms of Service</h1>
        <p className="privacy-last-updated">Last Updated: June 24, 2026</p>
      </header>

      <div className="privacy-content">
        <p>
          Welcome to <strong>NextStep AI</strong>. These Terms of Service outline the rules, guidelines, and regulations for the use of our platform. By accessing or using our services, you agree to be bound by these terms.
        </p>

        <section>
          <h2>1. Acceptance of Terms</h2>
          <p>
            By accessing this website, we assume you accept these terms and conditions. Do not continue to use NextStep AI if you do not agree to take all of the terms and conditions stated on this page.
          </p>
        </section>

        <hr />

        <section>
          <h2>2. Use License</h2>
          <p>
            Permission is granted to temporarily use the materials and tools on NextStep AI's website for personal, non-commercial transitory viewing and usage. This is the grant of a license, not a transfer of title, and under this license you may not:
          </p>
          <ul>
            <li>Modify or copy the materials;</li>
            <li>Use the materials for any commercial purpose, or for any public display (commercial or non-commercial);</li>
            <li>Attempt to decompile or reverse engineer any software contained on NextStep AI's website;</li>
            <li>Remove any copyright or other proprietary notations from the materials;</li>
            <li>Transfer the materials to another person or "mirror" the materials on any other server.</li>
          </ul>
          <p>
            This license shall automatically terminate if you violate any of these restrictions and may be terminated by NextStep AI at any time.
          </p>
        </section>

        <hr />

        <section>
          <h2>3. AI-Generated Insights and Content</h2>
          <p>
            NextStep AI utilizes artificial intelligence to provide resume analysis, career roadmap generation, and mock interview services.
          </p>
          <p>You acknowledge that:</p>
          <ul>
            <li>AI-generated feedback and insights are provided "as is" and without guarantees of employment, interview success, or career advancement.</li>
            <li>You are solely responsible for verifying the accuracy and appropriateness of any AI-generated suggestions before applying them to your professional resume or career choices.</li>
            <li>We do not warrant that the AI models will always produce flawless, accurate, or perfectly relevant results.</li>
          </ul>
        </section>

        <hr />

        <section>
          <h2>4. User Accounts and Security</h2>
          <p>
            To access certain features of the platform, you may be required to register for an account. You agree to:
          </p>
          <ul>
            <li>Provide accurate, current, and complete information during the registration process.</li>
            <li>Maintain the security and confidentiality of your account credentials.</li>
            <li>Promptly notify us of any unauthorized use of your account or any other breach of security.</li>
          </ul>
        </section>

        <hr />

        <section>
          <h2>5. Disclaimer</h2>
          <p>
            The materials on NextStep AI's website are provided on an 'as is' basis. NextStep AI makes no warranties, expressed or implied, and hereby disclaims and negates all other warranties including, without limitation, implied warranties or conditions of merchantability, fitness for a particular purpose, or non-infringement of intellectual property or other violation of rights.
          </p>
          <p>
            Further, NextStep AI does not warrant or make any representations concerning the accuracy, likely results, or reliability of the use of the materials on its website or otherwise relating to such materials or on any sites linked to this site.
          </p>
        </section>

        <hr />

        <section>
          <h2>6. Limitations of Liability</h2>
          <p>
            In no event shall NextStep AI or its suppliers be liable for any damages (including, without limitation, damages for loss of data or profit, or due to business interruption) arising out of the use or inability to use the materials on NextStep AI's website, even if NextStep AI or a NextStep AI authorized representative has been notified orally or in writing of the possibility of such damage.
          </p>
        </section>

        <hr />

        <section>
          <h2>7. Revisions and Errata</h2>
          <p>
            The materials appearing on NextStep AI's website could include technical, typographical, or photographic errors. NextStep AI does not warrant that any of the materials on its website are accurate, complete, or current. NextStep AI may make changes to the materials contained on its website at any time without notice.
          </p>
        </section>

        <hr />

        <section>
          <h2>8. Governing Law</h2>
          <p>
            These terms and conditions are governed by and construed in accordance with the laws of the jurisdiction in which NextStep AI operates, and you irrevocably submit to the exclusive jurisdiction of the courts in that State or location.
          </p>
        </section>

        <p style={{ textAlign: 'center', marginTop: '32px', fontStyle: 'italic', color: 'var(--text-muted)' }}>
          By continuing to use NextStep AI, you acknowledge that you have read, understood, and agreed to these Terms of Service.
        </p>
      </div>

      <div className="privacy-footer-btn-container">
        <button className="btn btn-primary btn-glow" onClick={onBack}>
          Back to Home
        </button>
      </div>
    </div>
  )
}
