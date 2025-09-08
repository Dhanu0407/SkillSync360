import AuthService from '../services/AuthService.js'

function ManagerDashboard() {
  const user = AuthService.getCurrentUser()
  return (
    <div style={{ padding: 24 }}>
      <h1>Manager Dashboard</h1>
      <p>Welcome {user?.firstName} {user?.lastName}</p>
    </div>
  )
}

export default ManagerDashboard

