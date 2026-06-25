import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { Toaster } from 'react-hot-toast'
import './index.css'
import App from './App.jsx'
import { AuthProvider } from './context/AuthContext.jsx'

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <AuthProvider>
      <App />
      <Toaster
        position="top-center"
        toastOptions={{
          style: {
            background: '#fff',
            color: '#1e1b4b',
            border: '1px solid rgba(124,58,237,0.2)',
            borderRadius: 12,
            fontFamily: 'Inter, sans-serif',
            fontSize: '0.875rem',
            boxShadow: '0 8px 32px rgba(124,58,237,0.12)',
          },
          success: { iconTheme: { primary: '#7c3aed', secondary: '#fff' } },
          error:   { iconTheme: { primary: '#e11d48', secondary: '#fff' } },
        }}
      />
    </AuthProvider>
  </StrictMode>,
)
