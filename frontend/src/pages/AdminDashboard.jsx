import AuthService from '../services/AuthService.js'

function AdminDashboard() {
  const user = AuthService.getCurrentUser()
  return (
    <div style={{ padding: 24 }}>
      <h1>Admin Dashboard</h1>
      <p>Welcome {user?.firstName} {user?.lastName}</p>
    </div>
  )
}

export default AdminDashboard

