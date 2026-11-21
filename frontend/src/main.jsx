import React from 'react'
import ReactDOM from 'react-dom/client'
import App from './App.jsx'
import { AuthProvider } from './context/AuthContext.jsx'
import { ErrorBoundary } from './components/ErrorBoundary.jsx'
import './bootstrap/phase2.js'
import './index.css'
import { ConfigProvider } from './context/ConfigContext';

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <ErrorBoundary>
      <AuthProvider>
        <ConfigProvider><App /></ConfigProvider>
      </AuthProvider>
    </ErrorBoundary>
  </React.StrictMode>,
)