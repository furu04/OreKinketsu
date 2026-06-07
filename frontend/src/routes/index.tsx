import { Routes, Route, Navigate } from 'react-router-dom'
import { useAuth } from '@/contexts'
import { Loading } from '@/components/common'
import {
  HomePage,
  LoginPage,
  RegisterPage,
  GroupDetailPage,
  GroupListPage,
  GroupManagePage,
  AddStockPage,
  StockListPage,
  StockDetailPage,
  ExpensesPage,
  CategoryPage,
  ProfilePage,
  LocationListPage,
  LocationEditPage,
  AllLocationsPage,
  TermsPage,
  PrivacyPage,
} from '@/pages'

function ProtectedRoute({ children }: { children: React.ReactNode }) {
  const { user, loading } = useAuth()

  if (loading) return <Loading />
  if (!user) return <Navigate to="/login" replace state={{ message: 'ログインが必要です' }} />

  return <>{children}</>
}

function PublicRoute({ children }: { children: React.ReactNode }) {
  const { user, loading } = useAuth()

  if (loading) return <Loading />
  if (user) return <Navigate to="/" replace />

  return <>{children}</>
}

export function AppRoutes() {
  return (
    <Routes>
      <Route path="/login" element={<PublicRoute><LoginPage /></PublicRoute>} />
      <Route path="/register" element={<PublicRoute><RegisterPage /></PublicRoute>} />
      <Route path="/terms" element={<TermsPage />} />
      <Route path="/privacy" element={<PrivacyPage />} />
      <Route path="/" element={<HomePage />} />
      
      <Route
        path="/groups"
        element={
          <ProtectedRoute>
            <GroupListPage />
          </ProtectedRoute>
        }
      />
      <Route
        path="/groups/:gid"
        element={
          <ProtectedRoute>
            <GroupDetailPage />
          </ProtectedRoute>
        }
      />
      <Route
        path="/groups/:groupId/manage"
        element={
          <ProtectedRoute>
            <GroupManagePage />
          </ProtectedRoute>
        }
      />
      <Route
        path="/groups/:gid/locations"
        element={
          <ProtectedRoute>
            <LocationListPage />
          </ProtectedRoute>
        }
      />
      <Route
        path="/groups/:gid/locations/:lid/stocks"
        element={
          <ProtectedRoute>
            <StockListPage />
          </ProtectedRoute>
        }
      />
      <Route
        path="/groups/:gid/locations/:lid/edit"
        element={
          <ProtectedRoute>
            <LocationEditPage />
          </ProtectedRoute>
        }
      />
      <Route
        path="/groups/:gid/locations/:lid/stocks/add"
        element={
          <ProtectedRoute>
            <AddStockPage />
          </ProtectedRoute>
        }
      />
      <Route
        path="/groups/:gid/locations/:lid/stocks/:sid"
        element={
          <ProtectedRoute>
            <StockDetailPage />
          </ProtectedRoute>
        }
      />
      <Route
        path="/groups/:gid/expenses"
        element={
          <ProtectedRoute>
            <ExpensesPage />
          </ProtectedRoute>
        }
      />
      <Route
        path="/groups/:gid/categories"
        element={
          <ProtectedRoute>
            <CategoryPage />
          </ProtectedRoute>
        }
      />
      <Route
        path="/locations"
        element={
          <ProtectedRoute>
            <AllLocationsPage />
          </ProtectedRoute>
        }
      />
      <Route
        path="/profile"
        element={
          <ProtectedRoute>
            <ProfilePage />
          </ProtectedRoute>
        }
      />
    </Routes>
  )
}
