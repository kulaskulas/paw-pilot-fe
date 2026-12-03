import { BrowserRouter, Navigate, Route, Routes } from 'react-router'
import { GuestRoute } from './components/GuestRoute'
import { ProtectedRoute } from './components/ProtectedRoute'
import { AuthProvider } from './context/AuthContext'
import { ChangePasswordPage } from './pages/ChangePasswordPage'
import { CreatePetProfilePage } from './pages/CreatePetProfilePage'
import { CreateProfilePage } from './pages/CreateProfilePage'
import { ForgotPasswordPage } from './pages/ForgotPasswordPage'
import { GoogleCallbackPage } from './pages/GoogleCallbackPage'
import { HomePage } from './pages/HomePage'
import { LoginPage } from './pages/LoginPage'
import { PetDashboardPage } from './pages/PetDashboardPage'
import { PetSelectionPage } from './pages/PetSelectionPage'
import { RegisterPage } from './pages/RegisterPage'
import { ResetPasswordPage } from './pages/ResetPasswordPage'

function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <Routes>
          <Route element={<GuestRoute />}>
            <Route path="/login" element={<LoginPage />} />
            <Route path="/register" element={<RegisterPage />} />
            <Route path="/forgot-password" element={<ForgotPasswordPage />} />
            <Route path="/reset-password" element={<ResetPasswordPage />} />
          </Route>

          <Route
            path="/auth/google/callback"
            element={<GoogleCallbackPage />}
          />

          <Route element={<ProtectedRoute />}>
            <Route path="/" element={<HomePage />} />
            <Route path="/create-profile" element={<CreateProfilePage />} />
            <Route path="/pets" element={<PetSelectionPage />} />
            <Route path="/pets/:petId" element={<PetDashboardPage />} />
            <Route
              path="/pet-profile/create"
              element={<CreatePetProfilePage />}
            />
            <Route path="/change-password" element={<ChangePasswordPage />} />
          </Route>

          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </AuthProvider>
    </BrowserRouter>
  )
}

export default App
