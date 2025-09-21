import { useEffect, useState } from "react"
import { useNavigate } from "react-router-dom"
import AuthService from "../../../services/AuthService"
import LearningService from "../../../services/LearningService"
import "./SuggestedCourses.css"
import Sidebar from "../Sidebar"
//import CoursePage from "../components/Employee/Learning Section/CoursePage.jsx";
import CoursePage from "./CoursePage.jsx";
function SuggestedCourses() {
  const [courses, setCourses] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState("")
  const [applyingId, setApplyingId] = useState(null)
  const [searchQuery, setSearchQuery] = useState("")
  const [appliedCourses, setAppliedCourses] = useState([])  // ✅ Added
  const user = AuthService.getCurrentUser()
  const navigate = useNavigate()

  useEffect(() => {
    let mounted = true
    const fetchCourses = async () => {
      try {
        const list = await LearningService.getAvailableCourses()
        if (mounted) setCourses(Array.isArray(list) ? list : (list?.courses ?? []))
     // 2️⃣ Get user's learning path to know which courses are already applied
      const path = await LearningService.getLearningPath(user._id);
      if (mounted && path?.courses) {
        const applied = path.courses.map(c => c.course._id); // get all applied course IDs
        setAppliedCourses(applied);
      }
        } catch {
        if (mounted) setError("Failed to load courses")
      } finally {
        if (mounted) setLoading(false)
      }
    }
    fetchCourses()
    return () => { mounted = false }
  }, [])

  const handleApply = async (courseId) => {
    try {
      setApplyingId(courseId)
      await LearningService.applyForCourse(user._id, courseId)
       // ✅ mark this course as applied
      setAppliedCourses((prev) => [...prev, courseId])
      alert("Course added to your learning path!")
    } catch (err) {
      alert(err?.response?.data?.message || "Error applying for course")
    } finally {
      setApplyingId(null)
    }
  }

  const handleViewDetails = (courseId) => {
    // navigate to a new route like /courses/:id
    navigate(`/courses/${courseId}`)
  }

  const filteredCourses = courses.filter((course) => {
    const query = searchQuery.toLowerCase()
    return (
      course.title?.toLowerCase().includes(query) ||
      course.name?.toLowerCase().includes(query) ||
      course.category?.toLowerCase().includes(query) ||
      course.tags?.some((tag) => tag.toLowerCase().includes(query))
    )
  })
  

  return (
    <div className="dashboard-container">
    
      <div className="dashboard-main">
        <div className="dashboard-content">

          <h2 className="suggested-title">Suggested Courses</h2>

          {/* Search Bar */}
          <div className="search-bar">
            <input
              type="text"
              placeholder="Search Courses"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>

          {loading && <p>Loading...</p>}
          {error && <p>{error}</p>}

          <div className="course-grid">
            {filteredCourses.length > 0 ? (
              filteredCourses.map((course) => {
                const prereq = Array.isArray(course.prerequisites) ? course.prerequisites : []
                const skills = Array.isArray(course.skillsCovered) ? course.skillsCovered : []
                const tags = Array.isArray(course.tags) ? course.tags : []
                const videos = (course.resources || []).filter(r => r.type === "video")

                return (
                  <div key={course._id} className="course-card">
                    <h3>{course.title || course.name}</h3>
                    <p className="course-description">{course.description}</p>

                    <div className="course-info">
                      <div><strong>Category:</strong> {course.category || "General"}</div>
                      <div><strong>Level:</strong> {course.level || "beginner"}</div>
                      {course.durationHours && (
                        <div><strong>Duration:</strong> {course.durationHours} hours</div>
                      )}
                    </div>

                    {prereq.length > 0 && (
                      <div className="course-prereq">
                        <strong>Prerequisites:</strong> {prereq.join(", ")}
                      </div>
                    )}

                    {skills.length > 0 && (
                      <div className="course-skills">
                        <strong>Skills Covered:</strong> {skills.join(", ")}
                      </div>
                    )}

                    {tags.length > 0 && (
                      <div className="course-tags">
                        {tags.slice(0, 6).map((t) => (
                          <span key={t} className="course-tag">{t}</span>
                        ))}
                      </div>
                    )}

                    {/* Show video preview if exists */}
                    {videos.length > 0 && (
                      <div className="course-videos">
                        {videos.map((v, idx) => (
                          <video key={idx} src={v.url} controls width="100%" style={{ marginTop: "10px" }} />
                        ))}
                      </div>
                    )}

                    <div className="course-actions">
                     {appliedCourses.includes(course._id) ? (
                        <span className="apply-btn">✅ Applied</span> // ✅ show Applied text
                      ) : (
                      <button
                        onClick={() => handleApply(course._id)}
                        disabled={applyingId === course._id}
                        className="apply-btn"
                      >
                        {applyingId === course._id ? "Applying..." : "Apply"}
                      </button>
 )}
                      
                    </div>
                  </div>
                )
              })
            ) : (
              !loading && <p className="no-results">No courses found matching "{searchQuery}"</p>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}

export default SuggestedCourses
