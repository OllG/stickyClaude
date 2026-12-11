import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom'
import '@fontsource-variable/inter'
import '@fontsource/caveat/600.css'
import '@fontsource/caveat/700.css'
import './index.css'
import { AuthProvider, GuestOnly, RequireAuth } from './auth'
import { ToastProvider } from './toast'
import Board from './pages/Board'
import Login from './pages/Login'
import Register from './pages/Register'
import Profile from './pages/Profile'
import { ResendActivation, ResetPassword } from './pages/MailForm'
import { Activate, ConfirmMail, NewPassword } from './pages/TokenPages'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <BrowserRouter>
      <ToastProvider>
        <AuthProvider>
          <Routes>
            <Route path="/login" element={<GuestOnly><Login /></GuestOnly>} />
            <Route path="/register" element={<GuestOnly><Register /></GuestOnly>} />
            <Route path="/reset-password" element={<ResetPassword />} />
            <Route path="/resend-activation" element={<ResendActivation />} />
            {/* targets of mailed links */}
            <Route path="/activate" element={<Activate />} />
            <Route path="/new-password" element={<NewPassword />} />
            <Route path="/confirm-mail" element={<ConfirmMail />} />

            <Route path="/" element={<RequireAuth><Board /></RequireAuth>} />
            <Route path="/notes/:noteId" element={<RequireAuth><Board /></RequireAuth>} />
            <Route path="/profile" element={<RequireAuth><Profile /></RequireAuth>} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </AuthProvider>
      </ToastProvider>
    </BrowserRouter>
  </StrictMode>,
)
