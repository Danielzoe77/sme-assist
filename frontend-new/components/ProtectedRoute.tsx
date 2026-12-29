
import { useEffect, useState } from 'react'
import { Navigate, Outlet } from 'react-router-dom'
import API_URL from "../src/api";

function ProtectedRoute() {
  const [isAuthenticated, setIsAuthenticated] = useState<boolean | null>(null)

  useEffect(() => {
    async function checkAuthentication() {
      try {
         const response = await fetch(`${API_URL}/auth/me`, {
    method: 'GET',
    credentials: 'include',
  }
)

        if (!response.ok) {
          setIsAuthenticated(false)
          return
        }

        setIsAuthenticated(true)
      } catch {
        setIsAuthenticated(false)
      }
    }

    checkAuthentication()
  }, [])

  if (isAuthenticated === null) {
    return <div className="auth-loading">Checking your session...</div>
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />
  }

  return <Outlet />
}

export default ProtectedRoute
