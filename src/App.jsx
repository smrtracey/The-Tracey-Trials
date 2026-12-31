import { Navigate, Route, Routes } from 'react-router-dom'
import './App.css'
import ProtectedRoute from './components/ProtectedRoute'
import { AuthProvider } from './context/AuthContext'
import ChangePasswordPage from './pages/ChangePasswordPage'
import HomePage from './pages/HomePage'
import JudgeDashboardPage from './pages/JudgeDashboardPage'
import JudgeHeadToHeadPage from './pages/JudgeHeadToHeadPage'
import JudgeHeadToHeadRulesPage from './pages/JudgeHeadToHeadRulesPage'
import JudgeHeadToHeadSpinPage from './pages/JudgeHeadToHeadSpinPage'
import JudgeLogoQuizPage from './pages/JudgeLogoQuizPage'
import JudgePresentationPage from './pages/JudgePresentationPage'
import JudgePodiumPage from './pages/JudgePodiumPage'
import JudgeTriviaGamePage from './pages/JudgeTriviaGamePage'
import LoginPage from './pages/LoginPage'
import PlayerDetailsPage from './pages/PlayerDetailsPage'
import PlayerTasksPage from './pages/PlayerTasksPage'
import TaskDetailsPage from './pages/TaskDetailsPage'

const PLAYER_ROLES = ['contestant', 'tester']

function App() {
  return (
    <AuthProvider>
      <Routes>
        <Route path="/login" element={<LoginPage />} />
        <Route
          path="/change-password"
          element={
            <ProtectedRoute>
              <ChangePasswordPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/"
          element={
            <ProtectedRoute requirePasswordUpdated allowedRoles={PLAYER_ROLES}>
              <HomePage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/judge"
          element={
            <ProtectedRoute requirePasswordUpdated allowedRoles={['judge']}>
              <JudgeDashboardPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/judge/player/:username"
          element={
            <ProtectedRoute requirePasswordUpdated allowedRoles={['judge']}>
              <PlayerDetailsPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/judge/presentation"
          element={
            <ProtectedRoute requirePasswordUpdated allowedRoles={['judge']}>
              <JudgePresentationPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/judge/podium"
          element={
            <ProtectedRoute requirePasswordUpdated allowedRoles={['judge']}>
              <JudgePodiumPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/judge/head-to-head"
          element={
            <ProtectedRoute requirePasswordUpdated allowedRoles={['judge']}>
              <JudgeHeadToHeadPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/judge/head-to-head/rules"
          element={
            <ProtectedRoute requirePasswordUpdated allowedRoles={['judge']}>
              <JudgeHeadToHeadRulesPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/judge/head-to-head/:categoryId"
          element={
            <ProtectedRoute requirePasswordUpdated allowedRoles={['judge']}>
              <JudgeHeadToHeadSpinPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/judge/head-to-head/trivia/logo-quiz"
          element={
            <ProtectedRoute requirePasswordUpdated allowedRoles={['judge']}>
              <JudgeLogoQuizPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/judge/head-to-head/trivia/:gameId"
          element={
            <ProtectedRoute requirePasswordUpdated allowedRoles={['judge']}>
              <JudgeTriviaGamePage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/tasks"
          element={
            <ProtectedRoute requirePasswordUpdated allowedRoles={PLAYER_ROLES}>
              <PlayerTasksPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/tasks/:taskNumber"
          element={
            <ProtectedRoute requirePasswordUpdated allowedRoles={PLAYER_ROLES}>
              <TaskDetailsPage />
            </ProtectedRoute>
          }
        />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </AuthProvider>
  )
}

export default App
