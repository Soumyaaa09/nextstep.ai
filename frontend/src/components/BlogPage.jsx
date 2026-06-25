import React, { useState } from 'react'

export default function BlogPage({ onBack }) {
  const [selectedPost, setSelectedPost] = useState(null)

  const blogPosts = [
    {
      id: 1,
      title: "How to Optimize Your Resume for ATS in 2026",
      excerpt: "Applicant Tracking Systems are getting smarter. Learn the key formatting rules and keywords to ensure your resume lands on a recruiter's desk.",
      content: `
        <h2>The Evolution of ATS</h2>
        <p>Applicant Tracking Systems (ATS) have evolved significantly. They no longer just look for exact keyword matches; they use semantic search and natural language processing to understand the context of your experience.</p>
        
        <h3>1. Keep Formatting Simple</h3>
        <p>Avoid complex multi-column layouts, tables, and custom graphics. Stick to standard fonts and clear headings. An ATS needs to parse your text seamlessly from top to bottom.</p>

        <h3>2. Use Contextual Keywords</h3>
        <p>Instead of just listing "JavaScript", use it in context: "Developed responsive web applications using React and JavaScript." This proves practical application rather than just keyword stuffing.</p>

        <h3>3. Standard Section Headers</h3>
        <p>Stick to the classics: "Experience", "Education", and "Skills". Getting creative with headers like "My Professional Journey" might confuse older tracking systems.</p>
      `,
      date: "June 20, 2026",
      category: "Career Advice",
      icon: "📄",
      readTime: "4 min read"
    },
    {
      id: 2,
      title: "The Ultimate Guide to Technical Mock Interviews",
      excerpt: "Nailing a technical interview requires more than just coding skills. Discover the behavioral patterns top tech companies look for.",
      content: `
        <h2>Why Mock Interviews Matter</h2>
        <p>Practicing algorithms alone isn't enough. The pressure of an actual interview setting can cause even the best developers to blank out. Mock interviews simulate this environment.</p>
        
        <h3>Think Out Loud</h3>
        <p>Interviewers want to see your problem-solving process. Even if you don't arrive at the perfect optimal solution immediately, walking them through your thought process can earn you significant points.</p>

        <h3>Clarify the Requirements</h3>
        <p>Never jump straight into coding. Spend the first 5 minutes asking clarifying questions to identify edge cases and confirm the expected inputs and outputs.</p>
      `,
      date: "June 15, 2026",
      category: "Interview Prep",
      icon: "🎤",
      readTime: "6 min read"
    },
    {
      id: 3,
      title: "Top 5 High-Demand Skills for Full-Stack Developers",
      excerpt: "From Web3 to AI integrations, here are the skills you need to learn this year to stay competitive in the full-stack ecosystem.",
      content: `
        <h2>Staying Ahead of the Curve</h2>
        <p>The tech landscape shifts rapidly. Here are the skills you should prioritize learning this year:</p>
        
        <ul>
          <li><strong>AI Integration & LLM APIs:</strong> Knowing how to integrate OpenAI, Anthropic, or open-source models into your apps.</li>
          <li><strong>WebAssembly (Wasm):</strong> Bringing high-performance languages like Rust to the browser.</li>
          <li><strong>Edge Computing:</strong> Deploying logic closer to the user using Cloudflare Workers or Vercel Edge functions.</li>
          <li><strong>Advanced TypeScript:</strong> Moving beyond basic types to generics and utility types for truly robust codebases.</li>
          <li><strong>Server-Driven UI:</strong> Understanding the concepts behind React Server Components and dynamic client delivery.</li>
        </ul>
      `,
      date: "June 10, 2026",
      category: "Industry Trends",
      icon: "⚡",
      readTime: "5 min read"
    },
    {
      id: 4,
      title: "Transitioning from Student to Professional Developer",
      excerpt: "The jump from college to corporate can be daunting. We break down the unspoken rules and essential soft skills you need.",
      content: `
        <h2>The Paradigm Shift</h2>
        <p>In school, you code to pass tests. In the industry, you code for maintainability, scalability, and user value.</p>
        
        <h3>Embrace Code Reviews</h3>
        <p>Don't take feedback personally. Code reviews are collaborative tools for team learning and ensuring code quality. Be open to critique and ask questions.</p>

        <h3>Learn Git Best Practices</h3>
        <p>You won't just be pushing to main anymore. Learn how to rebase, resolve merge conflicts, write meaningful commit messages, and manage branches.</p>
      `,
      date: "May 28, 2026",
      category: "Student Guide",
      icon: "🎓",
      readTime: "4 min read"
    },
    {
      id: 5,
      title: "Why Continuous Learning is Your Best Career Asset",
      excerpt: "Technology moves fast. Learn how to build a continuous learning habit that keeps your career trajectory moving upwards.",
      content: `
        <h2>The Half-Life of Tech Skills</h2>
        <p>The relevancy of specific frameworks diminishes quickly. Your most valuable skill is your ability to learn how to learn.</p>
        
        <h3>The 1-Hour Rule</h3>
        <p>Dedicate just one hour every morning to learning something outside your current tech stack. Over a year, that compounds into massive career leverage.</p>

        <h3>Build to Learn</h3>
        <p>Tutorial hell is real. The best way to learn a new tool is to build a project with it. You'll encounter real-world bugs that tutorials conveniently skip over.</p>
      `,
      date: "May 15, 2026",
      category: "Growth",
      icon: "🌱",
      readTime: "3 min read"
    },
    {
      id: 6,
      title: "Decoding the LinkedIn Algorithm for Job Seekers",
      excerpt: "Maximize your online presence. These simple profile tweaks can increase your visibility to recruiters by over 300%.",
      content: `
        <h2>The Search Algorithm</h2>
        <p>Recruiters use LinkedIn Recruiter to find talent. The algorithm favors complete profiles, keyword density, and active engagement.</p>
        
        <h3>The Headline is Prime Real Estate</h3>
        <p>Don't just write "Software Engineer". Write "Software Engineer | React & Node.js | Building Scalable Web Applications". Keywords in your headline weigh heavily in search results.</p>

        <h3>The "Open to Work" Tag</h3>
        <p>If you're actively looking, use it. But be strategic: you can set it to be visible only to recruiters, so your current employer doesn't see it.</p>
      `,
      date: "May 02, 2026",
      category: "Networking",
      icon: "🔗",
      readTime: "5 min read"
    }
  ]

  if (selectedPost) {
    return (
      <div className="blog-container">
        <button 
          className="privacy-back-btn" 
          onClick={() => {
            setSelectedPost(null)
            window.scrollTo(0, 0)
          }}
        >
          ← Back to Blog Posts
        </button>

        <article className="blog-article">
          <div className="blog-article-header">
            <div className="blog-meta" style={{ justifyContent: 'center', marginBottom: '24px' }}>
              <span className="badge badge-cyan">{selectedPost.category}</span>
              <span>{selectedPost.date}</span>
              <span>•</span>
              <span>{selectedPost.readTime}</span>
            </div>
            <h1 className="blog-article-title">{selectedPost.title}</h1>
          </div>
          
          <div 
            className="blog-article-content privacy-content"
            dangerouslySetInnerHTML={{ __html: selectedPost.content }}
          />
        </article>
      </div>
    )
  }

  return (
    <div className="blog-container">
      <button className="privacy-back-btn" onClick={onBack}>
        ← Back to Home
      </button>

      <header className="blog-header">
        <span className="badge badge-violet" style={{ marginBottom: '16px' }}>Resources & Insights</span>
        <h1>The NextStep Blog</h1>
        <p>Expert career advice, interview strategies, and industry insights to help you land your dream role.</p>
      </header>

      <div className="blog-grid">
        {blogPosts.map((post) => (
          <a 
            href="#" 
            key={post.id} 
            className="blog-card" 
            onClick={(e) => {
              e.preventDefault()
              setSelectedPost(post)
              window.scrollTo(0, 0)
            }}
          >
            <div className="blog-card-image">
              {post.icon}
            </div>
            <div className="blog-card-content">
              <div className="blog-meta">
                <span className="badge badge-cyan">{post.category}</span>
                <span>{post.date}</span>
              </div>
              <h3>{post.title}</h3>
              <p>{post.excerpt}</p>
              <div className="blog-read-more">
                Read Article <span>→</span>
              </div>
            </div>
          </a>
        ))}
      </div>
    </div>
  )
}
