import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'

import { ClerkProvider } from '@clerk/clerk-react'
import { ThemeProvider } from './context/ThemeContext.jsx'
import { UserCreditProvider } from './context/UserCreditContext.jsx'
import App from "./App.jsx";

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <ClerkProvider publishableKey={import.meta.env.VITE_CLERK_PUBLISHABLE_KEY}>
      <ThemeProvider>
        <UserCreditProvider>
          <App />
        </UserCreditProvider>
      </ThemeProvider>
    </ClerkProvider>
  </StrictMode>,
)
