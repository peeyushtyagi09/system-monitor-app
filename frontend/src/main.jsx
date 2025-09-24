import React, { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.jsx'
import { CopilotKit } from "@copilotkit/react-core";

const publicApiKey =  import.meta.env.VITE_PUBLIC_API_KEY;
// use correct env var name

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <CopilotKit publicApiKey={publicApiKey}>
      <App />
    </CopilotKit>
  </StrictMode>,
)
