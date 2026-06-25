import React from 'react'

export default function CookiePolicyPage({ onBack }) {
  return (
    <div className="privacy-container">
      <button className="privacy-back-btn" onClick={onBack}>
        ← Back to Home
      </button>

      <header className="privacy-header">
        <span className="badge badge-cyan">Legal Document</span>
        <h1>Cookie Policy</h1>
        <p className="privacy-last-updated">Last Updated: June 24, 2026</p>
      </header>

      <div className="privacy-content">
        <p>
          Welcome to <strong>NextStep AI</strong>. This Cookie Policy explains how we use cookies and similar tracking technologies when you visit our platform. By continuing to use our platform, you consent to our use of cookies in accordance with this policy.
        </p>

        <section>
          <h2>1. What Are Cookies?</h2>
          <p>
            Cookies are small text files that are stored on your device (computer, tablet, or smartphone) when you visit a website. They are widely used to make websites work efficiently, as well as to provide information to the owners of the site. Cookies can be "persistent" or "session" cookies.
          </p>
        </section>

        <hr />

        <section>
          <h2>2. How We Use Cookies</h2>
          <p>We use cookies for a variety of reasons, including:</p>
          <ul>
            <li><strong>Essential Cookies:</strong> These are strictly necessary to provide you with services available through our platform and to use some of its features, such as secure login.</li>
            <li><strong>Performance and Analytics Cookies:</strong> These cookies collect information that is used either in aggregate form to help us understand how our platform is being used or how effective our marketing campaigns are, or to help us customize our platform for you.</li>
            <li><strong>Functionality Cookies:</strong> These are used to recognize you when you return to our platform. This enables us to personalize our content for you and remember your preferences.</li>
          </ul>
        </section>

        <hr />

        <section>
          <h2>3. Third-Party Cookies</h2>
          <p>
            In addition to our own cookies, we may also use various third-party cookies to report usage statistics of the platform, deliver advertisements on and through the platform, and so on. These third parties may include:
          </p>
          <ul>
            <li>Analytics providers (e.g., Google Analytics)</li>
            <li>Authentication services (e.g., Supabase)</li>
            <li>Advertising networks</li>
          </ul>
        </section>

        <hr />

        <section>
          <h2>4. Your Choices Regarding Cookies</h2>
          <p>
            If you'd like to delete cookies or instruct your web browser to delete or refuse cookies, please visit the help pages of your web browser. However, please note that if you delete cookies or refuse to accept them, you might not be able to use all of the features we offer, you may not be able to store your preferences, and some of our pages might not display properly.
          </p>
        </section>

        <hr />

        <section>
          <h2>5. Updates to This Policy</h2>
          <p>
            We may update this Cookie Policy from time to time in order to reflect, for example, changes to the cookies we use or for other operational, legal, or regulatory reasons. Please therefore re-visit this Cookie Policy regularly to stay informed about our use of cookies and related technologies.
          </p>
        </section>

        <p style={{ textAlign: 'center', marginTop: '32px', fontStyle: 'italic', color: 'var(--text-muted)' }}>
          By continuing to use NextStep AI, you acknowledge that you have read, understood, and agreed to this Cookie Policy.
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
