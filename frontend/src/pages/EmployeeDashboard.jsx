import AuthService from '../services/AuthService.js'

function EmployeeDashboard() {
  const user = AuthService.getCurrentUser()
  return (
    <div style={{ padding: 24 }}>
      <h1>Employee Dashboard</h1>
      <p>Welcome {user?.firstName} {user?.lastName}</p>
    </div>
  )
}

export default EmployeeDashboard

