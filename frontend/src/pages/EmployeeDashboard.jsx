// import React, { useState, useEffect } from 'react'
// import { Routes, Route, useLocation, useNavigate } from 'react-router-dom'
// import AuthService from '../services/AuthService.js'
// import EmployeeProfileService from '../services/EmployeeProfileService.js'
// import DashboardService from '../services/DashboardService.js'
// import MatchesService from '../services/MatchesService.js'
// import EmployeeSidebar from '../components/Employee/EmployeeSidebar.jsx'
// import EmployeeProfile from '../components/Employee/EmployeeProfile.jsx'
// import EmployeeProfileModal from '../components/Employee/EmployeeProfileModal.jsx'
// import EmployeeMatches from '../components/Employee/EmployeeMatches.jsx'
// import GigBoard from '../components/Employee/GigBoard.jsx'
// import EmployeeChat from '../components/Employee/EmployeeChat.jsx'
// import InterestSelection from '../components/Employee/InterestSelection.jsx'
// import MyMatches from '../components/Employee/MyMatches.jsx'
// import LearningDashboard from '../components/Employee/LearningDashboard.jsx'

// import HelpAndSupport from '../components/Employee/HelpAndSupport.jsx'
// import Chatbot from '../components/Employee/chatbot.jsx'

// import EmployeeNotificationService from '../services/EmployeeNotificationService.js'
// import { useCallback } from 'react'
// import EmployeeNotifications from '../components/Employee/EmployeeNotifications.jsx'

// import './EmployeeDashboard.css'

// // Icons (using Lucide React for modern icons)
// import {
//   LayoutDashboard,
//   User,
//   Target,
//   Briefcase,
//   BookOpen,
//   MessageCircle,
//   Bell,
//   HelpCircle,
//   TrendingUp,
//   Calendar,
//   Award,
//   Activity,
//   ChevronDown,
//   Menu,
//   X,
//   Search,
//   Filter,
//   Plus
// } from 'lucide-react'

// function EmployeeDashboard() {
//   const location = useLocation()
//   const navigate = useNavigate()
//   const [user, setUser] = useState(null)
//   const [sidebarOpen, setSidebarOpen] = useState(false)
  
//   // Get current tab from URL path
//   const getCurrentTab = () => {
//     const path = location.pathname
//     if (path === '/employee' || path === '/employee/') return 'dashboard'
//     const tab = path.split('/employee/')[1]
//     return tab || 'dashboard'
//   }
  
//   const [activeTab, setActiveTab] = useState(getCurrentTab())
//   const [loading, setLoading] = useState(true)
//   const [showUserMenu, setShowUserMenu] = useState(false)
//   const [showProfileModal, setShowProfileModal] = useState(false)
//   const [employeeProfile, setEmployeeProfile] = useState(null)
//   const [dashboardData, setDashboardData] = useState({
//     activeApplications: 0,
//     completedCourses: 0,
//     totalNotifications: 0,
//     unreadNotifications: 0,
//     completedProjects: 0,
//     totalProjects: 0,
//     pendingApplications: 0,
//      totalApplications: 0
//   })
//   const [dashboardLoading, setDashboardLoading] = useState(true)
//   const [showInterestSelection, setShowInterestSelection] = useState(false)
//   const [interestsLoaded, setInterestsLoaded] = useState(false)
//   const [notifications, setNotifications] = useState([])
//   const [notificationsLoading, setNotificationsLoading] = useState(false)

//   useEffect(() => {
//     const currentUser = AuthService.getCurrentUser()
//     setUser(currentUser)
//     loadEmployeeProfile()
//     loadMatchesData()
//     setLoading(false)
//   }, [])

//   // Sync activeTab with URL changes
//   useEffect(() => {
//     const newTab = getCurrentTab()
//     setActiveTab(newTab)
//   }, [location.pathname])

//   // Function to handle tab changes with navigation
//   const handleTabChange = (tab) => {
//     setActiveTab(tab)
//     if (tab === 'dashboard') {
//       navigate('/employee')
//     } else {
//       navigate(`/employee/${tab}`)
//     }
//   }

//   const refreshNotifications = useCallback(async () => {
//     try {
//       if (!user?._id) return
//       setNotificationsLoading(true)
//       const list = await EmployeeNotificationService.listForUser(user._id)
//       setNotifications(list)
//       // update dashboard counts as well
//       const total = Array.isArray(list) ? list.length : 0
//       const unread = Array.isArray(list) ? list.filter(n => !n.read).length : 0
//       console.log('Notification counts:', { total, unread, list })
//       setDashboardData(prev => ({ ...prev, totalNotifications: total, unreadNotifications: unread }))
//     } catch (e) {
//       console.error('Error loading notifications:', e)
//     } finally {
//       setNotificationsLoading(false)
//     }
//   }, [user?._id])

//   useEffect(() => {
//     if (activeTab === 'notifications') {
//       refreshNotifications()
//     }
//   }, [activeTab, refreshNotifications])

//   // Refresh notification count when user changes
//   useEffect(() => {
//     if (user?._id) {
//       refreshNotifications()
//     }
//   }, [user?._id, refreshNotifications])

//   const loadEmployeeProfile = async () => {
//     try {
//       const profileData = await EmployeeProfileService.getMyProfile()
//       setEmployeeProfile(profileData)
      
//       // Check if user has interests selected
//       if (profileData && (!profileData.interests || profileData.interests.length === 0)) {
//         setShowInterestSelection(true)
//       } else {
//         setShowInterestSelection(false)
//       }
//       setInterestsLoaded(true)
//     } catch (error) {
//       console.error('Error loading employee profile:', error)
//       setInterestsLoaded(true)
//     }
//   }

//   const loadDashboardData = async () => {
//     try {
//       setDashboardLoading(true)
//       const data = await DashboardService.getDashboardData()
//       setDashboardData(data)
//     } catch (error) {
//       console.error('Error loading dashboard data:', error)
//       // Keep default values on error
//     } finally {
//       setDashboardLoading(false)
//     }
//   }

//   // Load dashboard data when user is available
//   useEffect(() => {
//     if (user?._id) {
//       loadDashboardData()
//     }
//   }, [user?._id])

//   const loadMatchesData = async () => {
//     try {
//       const [projects, applications] = await Promise.all([
//         MatchesService.getRecommendedProjects().catch(() => []),
//         MatchesService.getMyApplications().catch(() => [])
//       ])
      
//       const pendingApplications = Array.isArray(applications) ? applications.filter(a => a.status === 'Pending').length : 0
      
//       setDashboardData(prev => ({
//         ...prev,
//         totalProjects: Array.isArray(projects) ? projects.length : 0,
//         pendingApplications
//       }))
//     } catch (error) {
//       console.error('Error loading matches data:', error)
//     }
//   }

//   // Calculate profile completion percentage
//   const calculateProfileCompletion = (profile) => {
//     if (!profile) return 0

//     const isFilled = (value) => {
//       if (Array.isArray(value)) return value.length > 0
//       if (typeof value === 'object' && value !== null) {
//         if ("years" in value || "months" in value || "days" in value) {
//           return (value.years ?? 0) > 0 || (value.months ?? 0) > 0 || (value.days ?? 0) > 0
//         }
//         return Object.keys(value).length > 0
//       }
//       return value !== null && value !== undefined && value !== ""
//     }

//     // Core required fields (50% weight) - Essential for basic profile
//     const coreRequired = [
//       profile.userId?.firstName,
//       profile.userId?.lastName,
//       profile.userId?.email,
//       profile.phone,
//       profile.location,
//       profile.birthDate,
//       profile.gender
//     ]

//     // Professional fields (30% weight) - Important for career development
//     const professionalFields = [
//       profile.skills?.length > 0,
//       profile.workExperience?.years > 0 || profile.workExperience?.months > 0 || profile.workExperience?.days > 0,
//       profile.completedProjects > 0,
//       profile.currentProject, // Current project assignment
//       profile.address,
//       profile.nationalId,
//       profile.maritalStatus,
//       profile.nationality,
//       profile.joiningDate
//     ]

//     // Enhancement fields (20% weight) - Nice to have
//     const enhancementFields = [
//       profile.linkedIn,
//       profile.gitHub,
//       profile.photo?.url,
//       profile.resume?.url,
//       profile.certifications?.length > 0,
//       profile.interests?.length > 0,
//       profile.bloodGroup
//     ]

//     const filledCore = coreRequired.filter(isFilled).length
//     const coreScore = (filledCore / coreRequired.length) * 50

//     const filledProfessional = professionalFields.filter(isFilled).length
//     const professionalScore = (filledProfessional / professionalFields.length) * 30

//     const filledEnhancement = enhancementFields.filter(isFilled).length
//     const enhancementScore = (filledEnhancement / enhancementFields.length) * 20

//     return Math.round(coreScore + professionalScore + enhancementScore)
//   }

//   // Get missing fields for profile completion
//   const getMissingFields = (profile) => {
//     if (!profile) return []

//     const isFilled = (value) => {
//       if (Array.isArray(value)) return value.length > 0
//       if (typeof value === 'object' && value !== null) {
//         if ("years" in value || "months" in value || "days" in value) {
//           return (value.years ?? 0) > 0 || (value.months ?? 0) > 0 || (value.days ?? 0) > 0
//         }
//         return Object.keys(value).length > 0
//       }
//       return value !== null && value !== undefined && value !== ""
//     }

//     const fieldNames = {
//       firstName: 'First Name',
//       lastName: 'Last Name',
//       email: 'Email',
//       phone: 'Phone Number',
//       address: 'Address',
//       location: 'Location',
//       birthDate: 'Birth Date',
//       gender: 'Gender',
//       nationalId: 'National ID',
//       maritalStatus: 'Marital Status',
//       nationality: 'Nationality',
//       bloodGroup: 'Blood Group',
//       joiningDate: 'Joining Date',
//       skills: 'Skills',
//       workExperience: 'Work Experience',
//       currentProject: 'Current Project',
//       interests: 'Interests',
//       linkedIn: 'LinkedIn Profile',
//       gitHub: 'GitHub Profile',
//       photo: 'Profile Photo',
//       resume: 'Resume',
//       certifications: 'Certifications',
//       completedProjects: 'Completed Projects'
//     }

//     const missing = []
    
//     // Check core required fields first (highest priority)
//     if (!isFilled(profile.userId?.firstName)) missing.push(fieldNames.firstName)
//     if (!isFilled(profile.userId?.lastName)) missing.push(fieldNames.lastName)
//     if (!isFilled(profile.userId?.email)) missing.push(fieldNames.email)
//     if (!isFilled(profile.phone)) missing.push(fieldNames.phone)
//     if (!isFilled(profile.location)) missing.push(fieldNames.location)
//     if (!isFilled(profile.birthDate)) missing.push(fieldNames.birthDate)
//     if (!isFilled(profile.gender)) missing.push(fieldNames.gender)
    
//     // Check professional fields
//     if (!isFilled(profile.skills?.length > 0)) missing.push(fieldNames.skills)
//     if (!isFilled(profile.workExperience?.years > 0 || profile.workExperience?.months > 0 || profile.workExperience?.days > 0)) missing.push(fieldNames.workExperience)
//     if (!isFilled(profile.currentProject)) missing.push(fieldNames.currentProject)
//     if (!isFilled(profile.address)) missing.push(fieldNames.address)
//     if (!isFilled(profile.nationalId)) missing.push(fieldNames.nationalId)
//     if (!isFilled(profile.maritalStatus)) missing.push(fieldNames.maritalStatus)
//     if (!isFilled(profile.nationality)) missing.push(fieldNames.nationality)
//     if (!isFilled(profile.joiningDate)) missing.push(fieldNames.joiningDate)
//     if (!isFilled(profile.completedProjects > 0)) missing.push(fieldNames.completedProjects)
    
//     // Check enhancement fields
//     if (!isFilled(profile.linkedIn)) missing.push(fieldNames.linkedIn)
//     if (!isFilled(profile.gitHub)) missing.push(fieldNames.gitHub)
//     if (!isFilled(profile.photo?.url)) missing.push(fieldNames.photo)
//     if (!isFilled(profile.resume?.url)) missing.push(fieldNames.resume)
//     if (!isFilled(profile.certifications?.length > 0)) missing.push(fieldNames.certifications)
//     if (!isFilled(profile.interests?.length > 0)) missing.push(fieldNames.interests)
//     if (!isFilled(profile.bloodGroup)) missing.push(fieldNames.bloodGroup)

//     return missing.slice(0, 5) // Show up to 5 missing fields
//   }

//   // Close user menu when clicking outside
//   useEffect(() => {
//     const handleClickOutside = (event) => {
//       if (showUserMenu && !event.target.closest('.user-dropdown')) {
//         setShowUserMenu(false)
//       }
//     }

//     document.addEventListener('mousedown', handleClickOutside)
//     return () => {
//       document.removeEventListener('mousedown', handleClickOutside)
//     }
//   }, [showUserMenu])

//   // Close sidebar on mobile when clicking outside
//   useEffect(() => {
//     const handleClickOutside = (event) => {
//       if (sidebarOpen && !event.target.closest('.employee-sidebar') && !event.target.closest('.menu-btn')) {
//         setSidebarOpen(false)
//       }
//     }

//     document.addEventListener('mousedown', handleClickOutside)
//     return () => {
//       document.removeEventListener('mousedown', handleClickOutside)
//     }
//   }, [sidebarOpen])

//   const handleLogout = async () => {
//     try {
//       setLoading(true)
//       setSidebarOpen(false)
//       setShowUserMenu(false)
//       AuthService.logout()
//       setUser(null)
//       await new Promise(resolve => setTimeout(resolve, 100))
//       window.location.href = '/login'
//     } catch (error) {
//       console.error('Error during logout:', error)
//       AuthService.logout()
//       window.location.href = '/login'
//     }
//   }

//   const handleProfileClick = () => {
//     setShowProfileModal(true)
//   }

//   const handleProfileUpdate = async (updatedProfile) => {
//     setEmployeeProfile(updatedProfile)
//     setShowProfileModal(false)
//     // Reload profile data to get updated information including interests
//     await loadEmployeeProfile()
//     // Also refresh dashboard data in case it affects stats
//     await loadDashboardData()
//   }

//   const handleInterestSelectionComplete = async (selectedInterests) => {
//     try {
//       if (selectedInterests.length > 0) {
//         // Save interests to profile
//         await EmployeeProfileService.saveEmployeeInterests(selectedInterests)
//         // Reload profile to get updated data
//         await loadEmployeeProfile()
//       }
//       setShowInterestSelection(false)
//     } catch (error) {
//       console.error('Error saving interests:', error)
//       // Still hide the interest selection even if there's an error
//       setShowInterestSelection(false)
//     }
//   }

//   const renderDashboard = () => {
//     const profileCompletion = calculateProfileCompletion(employeeProfile)
//     const missingFields = getMissingFields(employeeProfile)
    
//     const stats = [
//       {
//         title: 'Profile Completion',
//         value: `${profileCompletion}%`,
//         change: profileCompletion >= 90 ? 'Excellent' : 
//                 profileCompletion >= 80 ? 'Complete' : 
//                 profileCompletion >= 60 ? 'Good Progress' : 
//                 profileCompletion >= 40 ? 'Getting There' : 'Needs Work',
//         changeType: profileCompletion >= 80 ? 'positive' : 
//                    profileCompletion >= 60 ? 'positive' : 
//                    profileCompletion >= 40 ? 'neutral' : 'negative',
//         icon: User,
//         variant: 'primary',
//         missingFields: missingFields,
//         completionLevel: profileCompletion >= 90 ? 'excellent' : 
//                         profileCompletion >= 80 ? 'complete' : 
//                         profileCompletion >= 60 ? 'good' : 
//                         profileCompletion >= 40 ? 'progress' : 'needs-work'
//       },
//       {
//         title: 'Active Applications',
//         value: dashboardLoading ? '...' : (dashboardData.activeApplications || 0).toString(),
//         change: dashboardLoading ? 'Loading...' : 
//                 (dashboardData.activeApplications || 0) > 0 ? 'Active' : 'None',
//         changeType: (dashboardData.activeApplications || 0) > 0 ? 'positive' : 'neutral',
//         icon: Briefcase,
//         variant: 'primary',
//         loading: dashboardLoading
//       },
//       {
//         title: 'Completed Courses',
//         value: dashboardLoading ? '...' : (dashboardData.completedCourses || 0).toString(),
//         change: dashboardLoading ? 'Loading...' : 
//                 (dashboardData.completedCourses || 0) > 0 ? 'Great job!' : 'Start learning',
//         changeType: (dashboardData.completedCourses || 0) > 0 ? 'positive' : 'neutral',
//         icon: BookOpen,
//         variant: 'primary',
//         loading: dashboardLoading
//       },
//       {
//         title: 'Notifications',
//         value: dashboardLoading ? '...' : (dashboardData.unreadNotifications || 0).toString(),
//         change: dashboardLoading ? 'Loading...' : 
//                 (dashboardData.unreadNotifications || 0) > 0 ? `${dashboardData.unreadNotifications} unread` : 'All read',
//         changeType: (dashboardData.unreadNotifications || 0) > 0 ? 'positive' : 'neutral',
//         icon: Bell,
//         variant: 'primary',
//         badge: (dashboardData.unreadNotifications || 0) > 0 ? dashboardData.unreadNotifications : null,
//         loading: dashboardLoading
//       },
//     ]

//   return (
//       <div className="employee-page-container fade-in">
//         {/* Welcome Section */}
//         <div className="employee-welcome-section">
//           <h1>Welcome back, {user?.firstName}!</h1>
//           <p>Here's what's happening with your professional development today.</p>
//         </div>

//         {/* Stats Grid */}
//         <div className="employee-dashboard-grid">
//           {stats.map((stat, index) => (
//             <div key={index} className={`employee-stat-card ${stat.variant} ${stat.loading ? 'loading' : ''}`}>
//               <div className="employee-stat-header">
//                 <div className={`employee-stat-icon ${stat.variant}`}>
//                   <stat.icon size={24} />
//                 </div>
//                 {/* badge removed per request */}
//           </div>
//               <div className="employee-stat-value">{stat.value}</div>
//               <div className="employee-stat-label">{stat.title}</div>
//               {stat.title === 'Profile Completion' && (
//                 <div className="employee-profile-progress">
//                   <div className="employee-progress-bar">
//                     <div 
//                       className={`employee-progress-fill ${stat.completionLevel}`}
//                       style={{ width: `${profileCompletion}%` }}
//                     ></div>
//                   </div>
//                   <div className="employee-progress-text">
//                     {profileCompletion >= 90 ? '🎉 Excellent profile!' :
//                      profileCompletion >= 80 ? '✅ Profile complete!' :
//                      profileCompletion >= 60 ? '👍 Great progress!' :
//                      profileCompletion >= 40 ? '📈 Keep going!' : '💪 Let\'s build your profile!'}
//                   </div>
//                 </div>
//               )}
//               {stat.title === 'Profile Completion' && stat.missingFields && stat.missingFields.length > 0 && (
//                 <div className="employee-missing-fields">
//                   <p className="employee-missing-fields-title">Missing fields:</p>
//                   <ul className="employee-missing-fields-list">
//                     {stat.missingFields.map((field, index) => (
//                       <li key={index} className="employee-missing-field-item">
//                         {field}
//                       </li>
//                     ))}
//                   </ul>
//                 </div>
//               )}
//               <div className={`employee-stat-change ${stat.changeType}`}>
//                 <TrendingUp size={16} />
//                 <span>{stat.title === 'Profile Completion' ? stat.change : `${stat.change} from last week`}</span>
//               </div>
//             </div>
//           ))}
//         </div>

//         {/* Quick Actions */}
//         <div className="employee-quick-actions">
//           <h2>Quick Actions</h2>
//           <div className="employee-actions-grid">
//             <button className="employee-action-card" onClick={() => handleTabChange('profile')}>
//               <User size={24} />
//               <span>Update Profile</span>
//             </button>
//             <button className="employee-action-card" onClick={() => handleTabChange('gig-board')}>
//               <Briefcase size={24} />
//               <span>Browse Projects</span>
//             </button>
//             <button className="employee-action-card" onClick={() => handleTabChange('learning')}>
//               <BookOpen size={24} />
//               <span>Start Learning</span>
//             </button>
//             <button className="employee-action-card" onClick={() => handleTabChange('matches')}>
//               <Target size={24} />
//               <span>View Matches</span>
//             </button>
//           </div>
//         </div>

//         {/* Recent Activity */}
//         <div className="employee-recent-activity">
//           <h2>Recent Activity</h2>
//           <div className="employee-activity-list">
//             <div className="employee-activity-item">
//               <div className="employee-activity-icon">
//                 <BookOpen size={20} />
//               </div>
//               <div className="employee-activity-content">
//                 <h4>Completed React Fundamentals Course</h4>
//                 <p>2 hours ago</p>
//               </div>
//             </div>
//             <div className="employee-activity-item">
//               <div className="employee-activity-icon">
//                 <Briefcase size={20} />
//               </div>
//               <div className="employee-activity-content">
//                 <h4>Applied to Web Development Project</h4>
//                 <p>1 day ago</p>
//               </div>
//             </div>
//             <div className="employee-activity-item">
//               <div className="employee-activity-icon">
//                 <Target size={20} />
//               </div>
//               <div className="employee-activity-content">
//                 <h4>New project match found</h4>
//                 <p>3 days ago</p>
//               </div>
//             </div>
//           </div>
//         </div>
//         <div className="employee-chatbot-section">
//           <Chatbot /> 
//         </div>
//           </div>
//     )
//   }

//   const renderProfile = () => (
//     <div className="employee-page-container">
//       <div className="employee-dashboard-header">
//         <div className="employee-header-left">
//           <h1>My Profile</h1>
//           <p>Manage your personal information and professional details.</p>
//         </div>
//       </div>
//       <div className="employee-content">
//         <EmployeeProfile
//           user={user}
//           onUpdate={handleProfileUpdate}
//           onClose={() => setShowProfileModal(false)}
//           isModal={false}
//         />
//       </div>
//     </div>
//   )

//   const renderMatches = () => (
//     <div className="employee-page-container">
//       <MyMatches />
//     </div>
//   )

//   const renderGigBoard = () => (
//     <div className="employee-page-container">
//       <GigBoard />
//     </div>
//   )

//   const renderLearning = () => (
//     <LearningDashboard userId={user?._id} />
//   )

//   const renderMessages = () => (
//     <div className="employee-page-container">
//       <EmployeeChat />
//     </div>
//   )

//   const renderNotifications = () => (
//     <div className="employee-page-container">
//       <div className="employee-dashboard-header">
//         <div className="employee-header-left">
//           <h1>Notifications</h1>
//           <p>Stay updated with important announcements and updates.</p>
//         </div>
//       </div>
//       <EmployeeNotifications notifications={notifications} loading={notificationsLoading} onRefresh={refreshNotifications} />
//     </div>
//   )

//   const renderHelp = () => (
//     <div className="employee-page-container">
//       <HelpAndSupport />
//     </div>
//   )


//   if (loading || !interestsLoaded) {
//     return (
//       <div className="employee-loading-container">
//         <div className="employee-loading-spinner"></div>
//         <p>Loading dashboard...</p>
//       </div>
//     )
//   }

//   // Show interest selection if user hasn't selected interests yet
//   if (showInterestSelection) {
//     return (
//       <InterestSelection 
//         onComplete={handleInterestSelectionComplete}
//         user={user}
//       />
//     )
//   }

//   return (
//     <div className="employee-dashboard">
//       {/* Mobile Menu Button */}
//       <button
//         className="employee-menu-btn"
//         onClick={() => setSidebarOpen(!sidebarOpen)}
//       >
//         <Menu size={24} />
//       </button>

//       {/* Sidebar */}
//       <div className={`employee-sidebar-container ${sidebarOpen ? 'open' : ''}`}>
//         <EmployeeSidebar
//           currentPage={activeTab}
//           setCurrentPage={handleTabChange}
//           user={user}
//           profile={employeeProfile}
//           onLogout={handleLogout}
//           onClose={() => setSidebarOpen(false)}
//           onProfileClick={handleProfileClick}
//         />
//       </div>

//       {/* Main Content */}
//       <main className="employee-main-content">
//         <div className="employee-content">
//           <Routes>
//             <Route path="/" element={renderDashboard()} />
//             <Route path="/dashboard" element={renderDashboard()} />
//             <Route path="/profile" element={renderProfile()} />
//             <Route path="/matches" element={renderMatches()} />
//             <Route path="/gig-board" element={renderGigBoard()} />
//             <Route path="/learning" element={renderLearning()} />
//             <Route path="/messages" element={renderMessages()} />
//             <Route path="/notifications" element={renderNotifications()} />
          
//             <Route path="/help" element={renderHelp()} />
//           </Routes>
//         </div>
//       </main>

//       {/* Profile Modal */}
//       {showProfileModal && (
//         <EmployeeProfileModal
//           user={user}
//           onUpdate={handleProfileUpdate}
//           onClose={() => setShowProfileModal(false)}
//           isOpen={showProfileModal}
//         />
//       )}
//     </div>
//   )
// }

// export default EmployeeDashboard



import React, { useState, useEffect } from 'react'
import { Routes, Route, useLocation, useNavigate } from 'react-router-dom'
import AuthService from '../services/AuthService.js'
import EmployeeProfileService from '../services/EmployeeProfileService.js'
import DashboardService from '../services/DashboardService.js'
import MatchesService from '../services/MatchesService.js'
import EmployeeSidebar from '../components/Employee/EmployeeSidebar.jsx'
import EmployeeProfile from '../components/Employee/EmployeeProfile.jsx'
import EmployeeProfileModal from '../components/Employee/EmployeeProfileModal.jsx'
import EmployeeMatches from '../components/Employee/EmployeeMatches.jsx'
import GigBoard from '../components/Employee/GigBoard.jsx'
import EmployeeChat from '../components/Employee/EmployeeChat.jsx'
import InterestSelection from '../components/Employee/InterestSelection.jsx'
import MyMatches from '../components/Employee/MyMatches.jsx'
import LearningDashboard from '../components/Employee/LearningDashboard.jsx'

import HelpAndSupport from '../components/Employee/HelpAndSupport.jsx'
import Chatbot from '../components/Employee/chatbot.jsx'

import EmployeeNotificationService from '../services/EmployeeNotificationService.js'
import { useCallback } from 'react'
import EmployeeNotifications from '../components/Employee/EmployeeNotifications.jsx'

import './EmployeeDashboard.css'

// Icons (using Lucide React for modern icons)
import {
  LayoutDashboard,
  User,
  Target,
  Briefcase,
  BookOpen,
  MessageCircle,
  Bell,
  HelpCircle,
  TrendingUp,
  Calendar,
  Award,
  Activity,
  ChevronDown,
  Menu,
  X,
  Search,
  Filter,
  Plus
} from 'lucide-react'

function EmployeeDashboard() {
  const location = useLocation()
  const navigate = useNavigate()
  const [user, setUser] = useState(null)
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const [refreshTrigger, setRefreshTrigger] = useState(0);

  // Get current tab from URL path
  const getCurrentTab = () => {
    const path = location.pathname
    if (path === '/employee' || path === '/employee/') return 'dashboard'
    const tab = path.split('/employee/')[1]
    return tab || 'dashboard'
  }
  
  const [activeTab, setActiveTab] = useState(getCurrentTab())
  const [loading, setLoading] = useState(true)
  const [showUserMenu, setShowUserMenu] = useState(false)
  const [showProfileModal, setShowProfileModal] = useState(false)
  const [employeeProfile, setEmployeeProfile] = useState(null)
  const [dashboardData, setDashboardData] = useState({
    activeApplications: 0,
    completedCourses: 0,
    totalNotifications: 0,
    unreadNotifications: 0,
    completedProjects: 0,
    totalProjects: 0,
    pendingApplications: 0,
     totalApplications: 0
  })
  const [dashboardLoading, setDashboardLoading] = useState(true)
  const [showInterestSelection, setShowInterestSelection] = useState(false)
  const [interestsLoaded, setInterestsLoaded] = useState(false)
  const [notifications, setNotifications] = useState([])
  const [notificationsLoading, setNotificationsLoading] = useState(false)

  // useEffect(() => {
  //   const currentUser = AuthService.getCurrentUser()
  //   setUser(currentUser)
  //   loadEmployeeProfile()
  //   loadMatchesData()
  //   setLoading(false)
  // }, [])
useEffect(() => {
  const currentUser = AuthService.getCurrentUser()
  setUser(currentUser)
  loadEmployeeProfile()
  setLoading(false)
}, [])

useEffect(() => {
  if (user?._id) {
    loadMatchesData()
  }
}, [user?._id])

  // Sync activeTab with URL changes
  useEffect(() => {
    const newTab = getCurrentTab()
    setActiveTab(newTab)
  }, [location.pathname])

  // Function to handle tab changes with navigation
  const handleTabChange = (tab) => {
    setActiveTab(tab)
    if (tab === 'dashboard') {
      navigate('/employee')
    } else {
      navigate(`/employee/${tab}`)
    }
  }

  const refreshNotifications = useCallback(async () => {
    try {
      if (!user?._id) return
      setNotificationsLoading(true)
      const list = await EmployeeNotificationService.listForUser(user._id)
      setNotifications(list)
      // update dashboard counts as well
      const total = Array.isArray(list) ? list.length : 0
      const unread = Array.isArray(list) ? list.filter(n => !n.read).length : 0
      console.log('Notification counts:', { total, unread, list })
      setDashboardData(prev => ({ ...prev, totalNotifications: total, unreadNotifications: unread }))
    } catch (e) {
      console.error('Error loading notifications:', e)
    } finally {
      setNotificationsLoading(false)
    }
  }, [user?._id])

  useEffect(() => {
    if (activeTab === 'notifications') {
      refreshNotifications()
    }
  }, [activeTab, refreshNotifications])

  // Refresh notification count when user changes
  useEffect(() => {
    if (user?._id) {
      refreshNotifications()
    }
  }, [user?._id, refreshNotifications])

  const loadEmployeeProfile = async () => {
    try {
      const profileData = await EmployeeProfileService.getMyProfile()
      setEmployeeProfile(profileData)
      
      // Check if user has interests selected
      if (profileData && (!profileData.interests || profileData.interests.length === 0)) {
        setShowInterestSelection(true)
      } else {
        setShowInterestSelection(false)
      }
      setInterestsLoaded(true)
    } catch (error) {
      console.error('Error loading employee profile:', error)
      setInterestsLoaded(true)
    }
  }

  const loadDashboardData = async () => {
    try {
      setDashboardLoading(true)
      const data = await DashboardService.getDashboardData()
         setDashboardData(prev => ({
      ...prev,  // ✅ preserve previous values (like notifications)
      ...data,  // merge in new dashboard data
    }));
    } catch (error) {
      console.error('Error loading dashboard data:', error)
      // Keep default values on error
    } finally {
      setDashboardLoading(false)
    }
  }

  // Load dashboard data when user is available
  useEffect(() => {
    if (user?._id) {
      loadDashboardData()
    }
  }, [user?._id])

  // 🔁 Re-run dashboard + matches + notifications when refreshTrigger changes
useEffect(() => {
  if (user?._id) {
    loadDashboardData();
    loadMatchesData();
    refreshNotifications();
  }
}, [refreshTrigger]);


  // const loadMatchesData = async () => {
  //   try {
  //     const [projects, applications] = await Promise.all([
  //       MatchesService.getRecommendedProjects().catch(() => []),
  //       MatchesService.getMyApplications().catch(() => [])
  //     ])
      
  //     const pendingApplications = Array.isArray(applications) ? applications.filter(a => a.status === 'Pending').length : 0
      
  //     setDashboardData(prev => ({
  //       ...prev,
  //       totalProjects: Array.isArray(projects) ? projects.length : 0,
  //       pendingApplications
  //     }))
  //   } catch (error) {
  //     console.error('Error loading matches data:', error)
  //   }
const loadMatchesData = async () => {
  try {
    setDashboardLoading(true)
    const applications = await MatchesService.getMyApplications().catch(() => [])
    console.log('📦 Applications fetched:', applications)
    const totalApplications = Array.isArray(applications) ? applications.length : 0

    setDashboardData(prev => ({
      ...prev,  // ✅ preserve existing notification counts, etc.
      totalApplications,
    }));
      console.log('✅ Updated dashboard data:', JSON.stringify({
      ...dashboardData,
      totalApplications,
    }, null, 2));

    
  } catch (error) {
    console.error('Error loading matches data:', error)
  } finally {
    setDashboardLoading(false)
  }
}

 // Load dashboard data when user is available
  useEffect(() => {
    if (user?._id) {
      loadMatchesData()
    }
  }, [user?._id])

  // Calculate profile completion percentage
  const calculateProfileCompletion = (profile) => {
    if (!profile) return 0

    const isFilled = (value) => {
      if (Array.isArray(value)) return value.length > 0
      if (typeof value === 'object' && value !== null) {
        if ("years" in value || "months" in value || "days" in value) {
          return (value.years ?? 0) > 0 || (value.months ?? 0) > 0 || (value.days ?? 0) > 0
        }
        return Object.keys(value).length > 0
      }
      return value !== null && value !== undefined && value !== ""
    }

    // Core required fields (50% weight) - Essential for basic profile
    const coreRequired = [
      profile.userId?.firstName,
      profile.userId?.lastName,
      profile.userId?.email,
      profile.phone,
      profile.location,
      profile.birthDate,
      profile.gender
    ]

    // Professional fields (30% weight) - Important for career development
    const professionalFields = [
      profile.skills?.length > 0,
      profile.workExperience?.years > 0 || profile.workExperience?.months > 0 || profile.workExperience?.days > 0,
      profile.completedProjects > 0,
      profile.currentProject, // Current project assignment
      profile.address,
      profile.nationalId,
      profile.maritalStatus,
      profile.nationality,
      profile.joiningDate
    ]

    // Enhancement fields (20% weight) - Nice to have
    const enhancementFields = [
      profile.linkedIn,
      profile.gitHub,
      profile.photo?.url,
      profile.resume?.url,
      profile.certifications?.length > 0,
      profile.interests?.length > 0,
      profile.bloodGroup
    ]

    const filledCore = coreRequired.filter(isFilled).length
    const coreScore = (filledCore / coreRequired.length) * 50

    const filledProfessional = professionalFields.filter(isFilled).length
    const professionalScore = (filledProfessional / professionalFields.length) * 30

    const filledEnhancement = enhancementFields.filter(isFilled).length
    const enhancementScore = (filledEnhancement / enhancementFields.length) * 20

    return Math.round(coreScore + professionalScore + enhancementScore)
  }

  // Get missing fields for profile completion
  const getMissingFields = (profile) => {
    if (!profile) return []

    const isFilled = (value) => {
      if (Array.isArray(value)) return value.length > 0
      if (typeof value === 'object' && value !== null) {
        if ("years" in value || "months" in value || "days" in value) {
          return (value.years ?? 0) > 0 || (value.months ?? 0) > 0 || (value.days ?? 0) > 0
        }
        return Object.keys(value).length > 0
      }
      return value !== null && value !== undefined && value !== ""
    }

    const fieldNames = {
      firstName: 'First Name',
      lastName: 'Last Name',
      email: 'Email',
      phone: 'Phone Number',
      address: 'Address',
      location: 'Location',
      birthDate: 'Birth Date',
      gender: 'Gender',
      nationalId: 'National ID',
      maritalStatus: 'Marital Status',
      nationality: 'Nationality',
      bloodGroup: 'Blood Group',
      joiningDate: 'Joining Date',
      skills: 'Skills',
      workExperience: 'Work Experience',
      currentProject: 'Current Project',
      interests: 'Interests',
      linkedIn: 'LinkedIn Profile',
      gitHub: 'GitHub Profile',
      photo: 'Profile Photo',
      resume: 'Resume',
      certifications: 'Certifications',
      completedProjects: 'Completed Projects'
    }

    const missing = []
    
    // Check core required fields first (highest priority)
    if (!isFilled(profile.userId?.firstName)) missing.push(fieldNames.firstName)
    if (!isFilled(profile.userId?.lastName)) missing.push(fieldNames.lastName)
    if (!isFilled(profile.userId?.email)) missing.push(fieldNames.email)
    if (!isFilled(profile.phone)) missing.push(fieldNames.phone)
    if (!isFilled(profile.location)) missing.push(fieldNames.location)
    if (!isFilled(profile.birthDate)) missing.push(fieldNames.birthDate)
    if (!isFilled(profile.gender)) missing.push(fieldNames.gender)
    
    // Check professional fields
    if (!isFilled(profile.skills?.length > 0)) missing.push(fieldNames.skills)
    if (!isFilled(profile.workExperience?.years > 0 || profile.workExperience?.months > 0 || profile.workExperience?.days > 0)) missing.push(fieldNames.workExperience)
    if (!isFilled(profile.currentProject)) missing.push(fieldNames.currentProject)
    if (!isFilled(profile.address)) missing.push(fieldNames.address)
    if (!isFilled(profile.nationalId)) missing.push(fieldNames.nationalId)
    if (!isFilled(profile.maritalStatus)) missing.push(fieldNames.maritalStatus)
    if (!isFilled(profile.nationality)) missing.push(fieldNames.nationality)
    if (!isFilled(profile.joiningDate)) missing.push(fieldNames.joiningDate)
    if (!isFilled(profile.completedProjects > 0)) missing.push(fieldNames.completedProjects)
    
    // Check enhancement fields
    if (!isFilled(profile.linkedIn)) missing.push(fieldNames.linkedIn)
    if (!isFilled(profile.gitHub)) missing.push(fieldNames.gitHub)
    if (!isFilled(profile.photo?.url)) missing.push(fieldNames.photo)
    if (!isFilled(profile.resume?.url)) missing.push(fieldNames.resume)
    if (!isFilled(profile.certifications?.length > 0)) missing.push(fieldNames.certifications)
    if (!isFilled(profile.interests?.length > 0)) missing.push(fieldNames.interests)
    if (!isFilled(profile.bloodGroup)) missing.push(fieldNames.bloodGroup)

    return missing.slice(0, 5) // Show up to 5 missing fields
  }

  // Close user menu when clicking outside
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (showUserMenu && !event.target.closest('.user-dropdown')) {
        setShowUserMenu(false)
      }
    }

    document.addEventListener('mousedown', handleClickOutside)
    return () => {
      document.removeEventListener('mousedown', handleClickOutside)
    }
  }, [showUserMenu])

  
useEffect(() => {
  const onCustomRefresh = () => {
    setRefreshTrigger(prev => prev + 1);
  };

  const onStorage = (e) => {
    if (e.key === 'dashboardRefresh') {
      setRefreshTrigger(prev => prev + 1);
    }
  };

  window.addEventListener('dashboardRefresh', onCustomRefresh);
  window.addEventListener('storage', onStorage);

  return () => {
    window.removeEventListener('dashboardRefresh', onCustomRefresh);
    window.removeEventListener('storage', onStorage);
  };
}, []);

useEffect(() => {
  if (activeTab === 'dashboard' && user?._id) {
    setRefreshTrigger(prev => prev + 1);
  }
}, [activeTab, user?._id]);

  // Prevent body scroll when sidebar is open on mobile
  useEffect(() => {
    if (sidebarOpen && window.innerWidth <= 768) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
    }
    return () => {
      document.body.style.overflow = '';
    };
  }, [sidebarOpen])

  const handleLogout = async () => {
    try {
      setLoading(true)
      setSidebarOpen(false)
      setShowUserMenu(false)
      AuthService.logout()
      setUser(null)
      await new Promise(resolve => setTimeout(resolve, 100))
      window.location.href = '/login'
    } catch (error) {
      console.error('Error during logout:', error)
      AuthService.logout()
      window.location.href = '/login'
    }
  }

  const handleProfileClick = () => {
    setShowProfileModal(true)
  }

  const handleProfileUpdate = async (updatedProfile) => {
    setEmployeeProfile(updatedProfile)
    setShowProfileModal(false)
    // Reload profile data to get updated information including interests
    await loadEmployeeProfile()
    // Also refresh dashboard data in case it affects stats
    await loadDashboardData()
  }

  const handleInterestSelectionComplete = async (selectedInterests) => {
    try {
      if (selectedInterests.length > 0) {
        // Save interests to profile
        await EmployeeProfileService.saveEmployeeInterests(selectedInterests)
        // Reload profile to get updated data
        await loadEmployeeProfile()
      }
      setShowInterestSelection(false)
    } catch (error) {
      console.error('Error saving interests:', error)
      // Still hide the interest selection even if there's an error
      setShowInterestSelection(false)
    }
  }

  const renderDashboard = () => {
    const profileCompletion = calculateProfileCompletion(employeeProfile)
    const missingFields = getMissingFields(employeeProfile)
    
    const stats = [
      {
        title: 'Profile Completion',
        value: `${profileCompletion}%`,
        change: profileCompletion >= 90 ? 'Excellent' : 
                profileCompletion >= 80 ? 'Complete' : 
                profileCompletion >= 60 ? 'Good Progress' : 
                profileCompletion >= 40 ? 'Getting There' : 'Needs Work',
        changeType: profileCompletion >= 80 ? 'positive' : 
                   profileCompletion >= 60 ? 'positive' : 
                   profileCompletion >= 40 ? 'neutral' : 'negative',
        icon: User,
        variant: 'primary',
        missingFields: missingFields,
        completionLevel: profileCompletion >= 90 ? 'excellent' : 
                        profileCompletion >= 80 ? 'complete' : 
                        profileCompletion >= 60 ? 'good' : 
                        profileCompletion >= 40 ? 'progress' : 'needs-work'
      },
      // {
      //   title: 'Active Applications',
      //   value: dashboardLoading ? '...' : (dashboardData.activeApplications || 0).toString(),
      //   change: dashboardLoading ? 'Loading...' : 
      //           (dashboardData.activeApplications || 0) > 0 ? 'Active' : 'None',
      //   changeType: (dashboardData.activeApplications || 0) > 0 ? 'positive' : 'neutral',
      //   icon: Briefcase,
      //   variant: 'primary',
      //   loading: dashboardLoading
      // },

      {
  title: 'Project Applications',
  value: dashboardLoading ? '...' : (dashboardData.totalApplications || 0).toString(),
  change: dashboardLoading ? 'Loading....' : 
          (dashboardData.totalApplications || 0) > 0 ? 'Applications found' : 'No applications yet',
  changeType: (dashboardData.totalApplications || 0) > 0 ? 'positive' : 'neutral',
  icon: Briefcase,
  variant: 'primary',
  loading: dashboardLoading
},

      {
        title: 'Completed Courses',
        value: dashboardLoading ? '...' : (dashboardData.completedCourses || 0).toString(),
        change: dashboardLoading ? 'Loading...' : 
                (dashboardData.completedCourses || 0) > 0 ? 'Great job!' : 'Start learning',
        changeType: (dashboardData.completedCourses || 0) > 0 ? 'positive' : 'neutral',
        icon: BookOpen,
        variant: 'primary',
        loading: dashboardLoading
      },
      {
        title: 'Notifications',
        value: dashboardLoading ? '...' : (dashboardData.unreadNotifications || 0).toString(),
        change: dashboardLoading ? 'Loading...' : 
                (dashboardData.unreadNotifications || 0) > 0 ? `${dashboardData.unreadNotifications} unread` : 'All read',
        changeType: (dashboardData.unreadNotifications || 0) > 0 ? 'positive' : 'neutral',
        icon: Bell,
        variant: 'primary',
        badge: (dashboardData.unreadNotifications || 0) > 0 ? dashboardData.unreadNotifications : null,
        loading: dashboardLoading
      },
    ]

  return (
      <div className="employee-page-container fade-in">
        {/* Welcome Section */}
        <div className="employee-welcome-section">
          <h1>Welcome back, {user?.firstName}!</h1>
          <p>Here's what's happening with your professional development today.</p>
        </div>

        {/* Stats Grid */}
        <div className="employee-dashboard-grid">
          {stats.map((stat, index) => (
            <div key={index} className={`employee-stat-card ${stat.variant} ${stat.loading ? 'loading' : ''}`}>
              <div className="employee-stat-header">
                <div className={`employee-stat-icon ${stat.variant}`}>
                  <stat.icon size={24} />
                </div>
                {/* badge removed per request */}
          </div>
              <div className="employee-stat-value">{stat.value}</div>
              <div className="employee-stat-label">{stat.title}</div>
              {stat.title === 'Profile Completion' && (
                <div className="employee-profile-progress">
                  <div className="employee-progress-bar">
                    <div 
                      className={`employee-progress-fill ${stat.completionLevel}`}
                      style={{ width: `${profileCompletion}%` }}
                    ></div>
                  </div>
                  <div className="employee-progress-text">
                    {profileCompletion >= 90 ? '🎉 Excellent profile!' :
                     profileCompletion >= 80 ? '✅ Profile complete!' :
                     profileCompletion >= 60 ? '👍 Great progress!' :
                     profileCompletion >= 40 ? '📈 Keep going!' : '💪 Let\'s build your profile!'}
                  </div>
                </div>
              )}
              {stat.title === 'Profile Completion' && stat.missingFields && stat.missingFields.length > 0 && (
                <div className="employee-missing-fields">
                  <p className="employee-missing-fields-title">Missing fields:</p>
                  <ul className="employee-missing-fields-list">
                    {stat.missingFields.map((field, index) => (
                      <li key={index} className="employee-missing-field-item">
                        {field}
                      </li>
                    ))}
                  </ul>
                </div>
              )}
              <div className={`employee-stat-change ${stat.changeType}`}>
                <TrendingUp size={16} />
                <span>{stat.title === 'Profile Completion' ? stat.change : `${stat.change} from last week`}</span>
              </div>
            </div>
          ))}
        </div>

        {/* Quick Actions */}
        <div className="employee-quick-actions">
          <h2>Quick Actions</h2>
          <div className="employee-actions-grid">
            <button className="employee-action-card" onClick={() => handleTabChange('profile')}>
              <User size={24} />
              <span>Update Profile</span>
            </button>
            <button className="employee-action-card" onClick={() => handleTabChange('gig-board')}>
              <Briefcase size={24} />
              <span>Browse Projects</span>
            </button>
            <button className="employee-action-card" onClick={() => handleTabChange('learning')}>
              <BookOpen size={24} />
              <span>Start Learning</span>
            </button>
            <button className="employee-action-card" onClick={() => handleTabChange('matches')}>
              <Target size={24} />
              <span>View Matches</span>
            </button>
          </div>
        </div>

        {/* Recent Activity */}
        <div className="employee-recent-activity">
          <h2>Recent Activity</h2>
          <div className="employee-activity-list">
            <div className="employee-activity-item">
              <div className="employee-activity-icon">
                <BookOpen size={20} />
              </div>
              <div className="employee-activity-content">
                <h4>Completed React Fundamentals Course</h4>
                <p>2 hours ago</p>
              </div>
            </div>
            <div className="employee-activity-item">
              <div className="employee-activity-icon">
                <Briefcase size={20} />
              </div>
              <div className="employee-activity-content">
                <h4>Applied to Web Development Project</h4>
                <p>1 day ago</p>
              </div>
            </div>
            <div className="employee-activity-item">
              <div className="employee-activity-icon">
                <Target size={20} />
              </div>
              <div className="employee-activity-content">
                <h4>New project match found</h4>
                <p>3 days ago</p>
              </div>
            </div>
          </div>
        </div>
        <div className="employee-chatbot-section">
          <Chatbot /> 
        </div>
          </div>
    )
  }

  const renderProfile = () => (
    <div className="employee-page-container">
      <div className="employee-dashboard-header">
        <div className="employee-header-left">
          <h1>My Profile</h1>
          <p>Manage your personal information and professional details.</p>
        </div>
      </div>
      <div className="employee-content">
        <EmployeeProfile
          user={user}
          onUpdate={handleProfileUpdate}
          onClose={() => setShowProfileModal(false)}
          isModal={false}
        />
      </div>
    </div>
  )

  const renderMatches = () => (
    <div className="employee-page-container">
      <MyMatches />
    </div>
  )

  const renderGigBoard = () => (
    <div className="employee-page-container">
      <GigBoard />
    </div>
  )

  const renderLearning = () => (
    <LearningDashboard userId={user?._id} />
  )

  const renderMessages = () => (
    <div className="employee-page-container">
      <EmployeeChat />
    </div>
  )

  const renderNotifications = () => (
    <div className="employee-page-container">
      <div className="employee-dashboard-header">
        <div className="employee-header-left">
          <h1>Notifications</h1>
          <p>Stay updated with important announcements and updates.</p>
        </div>
      </div>
      <EmployeeNotifications notifications={notifications} loading={notificationsLoading} onRefresh={refreshNotifications} />
    </div>
  )

  const renderHelp = () => (
    <div className="employee-page-container">
      <HelpAndSupport />
    </div>
  )


  if (loading || !interestsLoaded) {
    return (
      <div className="employee-loading-container">
        <div className="employee-loading-spinner"></div>
        <p>Loading dashboard...</p>
      </div>
    )
  }

  // Show interest selection if user hasn't selected interests yet
  if (showInterestSelection) {
    return (
      <InterestSelection 
        onComplete={handleInterestSelectionComplete}
        user={user}
      />
    )
  }

  return (
    <div className="employee-dashboard">
      {/* Mobile Menu Button */}
      <button
        className="employee-menu-btn"
        onClick={(e) => {
          e.stopPropagation();
          setSidebarOpen(!sidebarOpen);
        }}
        aria-label={sidebarOpen ? "Close menu" : "Open menu"}
      >
        {sidebarOpen ? <X size={24} /> : <Menu size={24} />}
      </button>

      {/* Backdrop overlay for mobile */}
      <div 
        className={`employee-sidebar-backdrop ${sidebarOpen ? 'open' : ''}`}
        onClick={() => setSidebarOpen(false)}
      />

      {/* Sidebar */}
      <div className={`employee-sidebar-container ${sidebarOpen ? 'open' : ''}`}>
        <EmployeeSidebar
          currentPage={activeTab}
          setCurrentPage={handleTabChange}
          user={user}
          profile={employeeProfile}
          onLogout={handleLogout}
          onClose={() => setSidebarOpen(false)}
          onProfileClick={handleProfileClick}
        />
      </div>

      {/* Main Content */}
      <main className="employee-main-content">
        <div className="employee-content">
          <Routes>
            <Route path="/" element={renderDashboard()} />
            <Route path="/dashboard" element={renderDashboard()} />
            <Route path="/profile" element={renderProfile()} />
            <Route path="/matches" element={renderMatches()} />
            <Route path="/gig-board" element={renderGigBoard()} />
            <Route path="/learning" element={renderLearning()} />
            <Route path="/messages" element={renderMessages()} />
            <Route path="/notifications" element={renderNotifications()} />
          
            <Route path="/help" element={renderHelp()} />
          </Routes>


        </div>
      </main>

      {/* Profile Modal */}
      {showProfileModal && (
        <EmployeeProfileModal
          user={user}
          onUpdate={handleProfileUpdate}
          onClose={() => setShowProfileModal(false)}
          isOpen={showProfileModal}
        />
      )}
    </div>
  )
}

export default EmployeeDashboard