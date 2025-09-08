import { Navigate } from 'react-router-dom'
import AuthService from '../services/AuthService.js'

function ProtectedRoute({ children, allowedRoles }) {
  const user = AuthService.getCurrentUser()
  const token = AuthService.getToken()

  if (!user || !token) {
    return <Navigate to="/login" replace />
  }

  if (allowedRoles && !allowedRoles.includes(user.role)) {
    // Redirect to their own dashboard if they try to access others
    const redirect = user.role === 'Admin' ? '/admin' : user.role === 'Manager' ? '/manager' : '/employee'
    return <Navigate to={redirect} replace />
  }

  return children
}

export default ProtectedRoute

