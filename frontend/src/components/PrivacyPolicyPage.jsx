import React from 'react'

export default function PrivacyPolicyPage({ onBack }) {
  return (
    <div className="privacy-container">
      <button className="privacy-back-btn" onClick={onBack}>
        ← Back to Home
      </button>

      <header className="privacy-header">
        <span className="badge badge-cyan">Legal Document</span>
        <h1>Privacy Policy</h1>
        <p className="privacy-last-updated">Last Updated: June 24, 2026</p>
      </header>

      <div className="privacy-content">
        <p>
          Welcome to <strong>NextStep AI</strong> ("we," "our," or "us"). Your privacy is important to us. This Privacy Policy explains how NextStep AI collects, uses, stores, and protects your information when you use our platform.
        </p>

        <section>
          <h2>1. About NextStep AI</h2>
          <p>
            NextStep AI is an AI-powered career development platform designed to help students, freshers, and job seekers improve their employability through resume analysis, ATS scoring, skill gap identification, career recommendations, learning roadmaps, interview preparation, and related services.
          </p>
          <p>
            By accessing or using NextStep AI, you agree to the collection and use of information in accordance with this Privacy Policy.
          </p>
        </section>

        <hr />

        <section>
          <h2>2. Information We Collect</h2>

          <h3>2.1 Personal Information</h3>
          <p>We may collect the following information when you register or use our services:</p>
          <ul>
            <li>Full Name</li>
            <li>Email Address</li>
            <li>College or University Name</li>
            <li>Course or Degree Information</li>
            <li>Academic Details</li>
            <li>Profile Information</li>
            <li>Account Preferences</li>
          </ul>

          <h3>2.2 Resume and Career Information</h3>
          <p>When you upload documents or use analysis features, we may collect:</p>
          <ul>
            <li>Resume files (PDF, DOCX, or similar formats)</li>
            <li>Skills and competencies</li>
            <li>Education details</li>
            <li>Work experience</li>
            <li>Certifications</li>
            <li>Projects and achievements</li>
            <li>Career interests and goals</li>
            <li>Job descriptions submitted for analysis</li>
          </ul>

          <h3>2.3 Usage Information</h3>
          <p>We may automatically collect:</p>
          <ul>
            <li>Device information</li>
            <li>Browser type and version</li>
            <li>IP address</li>
            <li>Session information</li>
            <li>Pages visited</li>
            <li>Features used</li>
            <li>Date and time of access</li>
          </ul>

          <h3>2.4 Analytics Data</h3>
          <p>To improve platform performance, we may collect:</p>
          <ul>
            <li>User interaction metrics</li>
            <li>Feature usage statistics</li>
            <li>Performance and error logs</li>
            <li>Platform analytics</li>
          </ul>
        </section>

        <hr />

        <section>
          <h2>3. How We Use Your Information</h2>
          <p>We use collected information to:</p>
          <ul>
            <li>Create and manage user accounts</li>
            <li>Authenticate users</li>
            <li>Analyze resumes and career profiles</li>
            <li>Generate ATS scores</li>
            <li>Identify skill gaps</li>
            <li>Recommend learning paths</li>
            <li>Generate interview questions</li>
            <li>Provide personalized career insights</li>
            <li>Improve platform performance</li>
            <li>Enhance user experience</li>
            <li>Prevent fraud and misuse</li>
            <li>Maintain platform security</li>
          </ul>
        </section>

        <hr />

        <section>
          <h2>4. AI Processing</h2>
          <p>
            NextStep AI uses artificial intelligence technologies to generate insights and recommendations.
          </p>
          <p>Information submitted for analysis may be processed through AI services to:</p>
          <ul>
            <li>Analyze resumes</li>
            <li>Generate learning roadmaps</li>
            <li>Recommend career paths</li>
            <li>Create interview questions</li>
            <li>Provide career guidance</li>
          </ul>
          <p>
            AI-generated recommendations are intended for informational purposes only and should not be considered professional employment, educational, legal, or career advice.
          </p>
        </section>

        <hr />

        <section>
          <h2>5. Data Storage</h2>
          <p>
            User information may be stored securely using cloud infrastructure and database services.
          </p>
          <p>Stored information may include:</p>
          <ul>
            <li>Account data</li>
            <li>Uploaded resumes</li>
            <li>Analysis history</li>
            <li>Learning progress</li>
            <li>Career recommendations</li>
          </ul>
          <p>
            We implement reasonable security measures to protect stored information from unauthorized access, disclosure, alteration, or destruction.
          </p>
        </section>

        <hr />

        <section>
          <h2>6. File Uploads</h2>
          <p>When users upload resumes or documents:</p>
          <ul>
            <li>Files are stored securely</li>
            <li>Access is restricted to authorized systems</li>
            <li>Files are processed solely for providing platform services</li>
            <li>Users remain responsible for the information they upload</li>
          </ul>
          <p>
            Users should avoid uploading sensitive personal information that is not required for career-related analysis.
          </p>
        </section>

        <hr />

        <section>
          <h2>7. Information Sharing</h2>
          <p>We do not sell personal information to third parties.</p>
          <p>We may share information only in the following circumstances:</p>

          <h3>Service Providers</h3>
          <p>Trusted service providers may process information on our behalf for:</p>
          <ul>
            <li>Authentication</li>
            <li>Cloud storage</li>
            <li>Database hosting</li>
            <li>Analytics</li>
            <li>Platform infrastructure</li>
          </ul>

          <h3>Legal Requirements</h3>
          <p>
            We may disclose information when required by law, regulation, legal process, or governmental request.
          </p>

          <h3>Business Transfers</h3>
          <p>
            In the event of a merger, acquisition, or business restructuring, user information may be transferred as part of the transaction.
          </p>
        </section>

        <hr />

        <section>
          <h2>8. Data Retention</h2>
          <p>We retain user information only for as long as necessary to:</p>
          <ul>
            <li>Provide services</li>
            <li>Maintain account functionality</li>
            <li>Meet legal obligations</li>
            <li>Resolve disputes</li>
            <li>Enforce agreements</li>
          </ul>
          <p>Users may request deletion of their account and associated data at any time.</p>
        </section>

        <hr />

        <section>
          <h2>9. User Rights</h2>
          <p>Depending on applicable laws, users may have the right to:</p>
          <ul>
            <li>Access personal information</li>
            <li>Update inaccurate information</li>
            <li>Request deletion of data</li>
            <li>Withdraw consent</li>
            <li>Request data portability</li>
            <li>Restrict certain processing activities</li>
          </ul>
          <p>Requests may be submitted through our support channels.</p>
        </section>

        <hr />

        <section>
          <h2>10. Account Security</h2>
          <p>Users are responsible for:</p>
          <ul>
            <li>Maintaining password confidentiality</li>
            <li>Securing account credentials</li>
            <li>Preventing unauthorized access</li>
            <li>Reporting suspicious account activity</li>
          </ul>
          <p>NextStep AI is not responsible for losses resulting from compromised user credentials.</p>
        </section>

        <hr />

        <section>
          <h2>11. Children's Privacy</h2>
          <p>NextStep AI is intended for users who are at least 13 years of age.</p>
          <p>
            We do not knowingly collect personal information from children under the age of 13. If such information is discovered, it will be removed promptly.
          </p>
        </section>

        <hr />

        <section>
          <h2>12. Third-Party Services</h2>
          <p>Our platform may integrate with third-party services such as:</p>
          <ul>
            <li>Authentication providers</li>
            <li>Cloud hosting providers</li>
            <li>AI service providers</li>
            <li>Analytics tools</li>
            <li>Career-related services</li>
          </ul>
          <p>These third parties may have their own privacy policies governing their services.</p>
        </section>

        <hr />

        <section>
          <h2>13. Cookies and Similar Technologies</h2>
          <p>We may use cookies and related technologies to:</p>
          <ul>
            <li>Maintain user sessions</li>
            <li>Improve functionality</li>
            <li>Remember preferences</li>
            <li>Analyze usage patterns</li>
            <li>Enhance platform performance</li>
          </ul>
          <p>Users may manage cookie preferences through their browser settings.</p>
        </section>

        <hr />

        <section>
          <h2>14. International Data Transfers</h2>
          <p>
            User information may be processed or stored in countries outside the user's jurisdiction where our service providers operate.
          </p>
          <p>
            We take reasonable measures to ensure data remains protected regardless of processing location.
          </p>
        </section>

        <hr />

        <section>
          <h2>15. Disclaimer</h2>
          <p>
            NextStep AI provides educational and career-support tools. While we strive for accuracy, we do not guarantee:
          </p>
          <ul>
            <li>Job placement</li>
            <li>Internship selection</li>
            <li>Interview success</li>
            <li>Employment outcomes</li>
            <li>Accuracy of AI-generated recommendations</li>
          </ul>
          <p>Users should exercise independent judgment when making career decisions.</p>
        </section>

        <hr />

        <section>
          <h2>16. Changes to This Privacy Policy</h2>
          <p>We reserve the right to update this Privacy Policy at any time.</p>
          <p>
            Changes become effective upon posting the updated version on the platform. Continued use of NextStep AI after updates constitutes acceptance of the revised policy.
          </p>
        </section>

        <hr />

        <section>
          <h2>17. Contact Us</h2>
          <p>For privacy-related questions, concerns, or requests, please contact:</p>
          <p>
            <strong>NextStep AI Support</strong>
          </p>
          <p>
            Email: <a href="mailto:support@nextstepai.com">support@nextstepai.com</a>
          </p>
          <p>
            Website: <a href="https://nextstepai.com" target="_blank" rel="noopener noreferrer">https://nextstepai.com</a>
          </p>
        </section>

        <hr />

        <p style={{ textAlign: 'center', marginTop: '24px', fontStyle: 'italic' }}>
          By using NextStep AI, you acknowledge that you have read, understood, and agreed to this Privacy Policy.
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
