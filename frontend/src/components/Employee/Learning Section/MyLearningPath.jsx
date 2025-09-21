import { useEffect, useState } from "react"
import AuthService from "../../../services/AuthService";
import LearningService from "../../../services/LearningService";
import Sidebar from "../Sidebar";
import { useNavigate } from "react-router-dom";
import CoursePage from "./CoursePage.jsx";
// import Topbar from "../Topbar";
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts"
import "./MyLearningPath.css"

function MyLearningPath() {
  const [path, setPath] = useState(null)
  const [summary, setSummary] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState("")
  const [selectedCourse, setSelectedCourse] = useState(null)
  const user = AuthService.getCurrentUser()

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [pathRes, summaryRes] = await Promise.all([
          LearningService.getLearningPath(user._id),
          LearningService.getProgressSummary(user._id),
        ])
        setPath(pathRes)
        setSummary(summaryRes)
        if (pathRes.courses && pathRes.courses.length > 0) {
          setSelectedCourse(pathRes.courses[0])
        }
      } catch (err) {
        setError("Failed to load learning path")
      } finally {
        setLoading(false)
      }
    }
    fetchData()
  }, [user._id])
const navigate = useNavigate();

const handleStartCourse = (courseId) => {
  navigate(`/employee/learning/course/${courseId}`);
};
  const handleCancelCourse = async (courseId) => {
    try {
      await LearningService.cancelCourse(user._id, courseId) // ✅ backend API call
      setPath((prev) => ({
        ...prev,
        courses: prev.courses.filter((c) => c.course._id !== courseId), // ✅ update state
      }))
      if (selectedCourse?.course._id === courseId) {
        setSelectedCourse(null)
      }
      alert("Course removed from your learning path.")
    } catch (err) {
      alert(err?.response?.data?.message || "Failed to cancel course")
    }
  }


  if (loading) return <p>Loading...</p>
  if (error) return <p>{error}</p>

  const getProgressData = (course) => {
    if (!course) return []
    return [
      { day: "Day 1", progress: 0 },
      { day: "Day 2", progress: Math.round(course.progress / 3) },
      { day: "Day 3", progress: Math.round(course.progress / 2) },
      { day: "Day 4", progress: Math.round(course.progress) },
    ]
  }

  return (
    <div className="learning-layout">

      <div className="learning-main">
        {/* <Topbar /> */}
        <div className="learning-content">
          <h2 className="learning-title">My Learning Path</h2>

          {summary && (
            <div className="summary-grid">
              <div className="summary-card total">
                <h4>Total</h4>
                <p>{summary.totalCourses}</p>
              </div>
              <div className="summary-card completed">
                <h4>Completed</h4>
                <p>{summary.completed}</p>
              </div>
              <div className="summary-card in-progress">
                <h4>In Progress</h4>
                <p>{summary.inProgress}</p>
              </div>
              <div className="summary-card not-started">
                <h4>Not Started</h4>
                <p>{summary.notStarted}</p>
              </div>
            </div>
          )}

          {!path || path.courses.length === 0 ? (
            <p>No courses applied yet.</p>
          ) : (
            <div className="course-grid">
              {path.courses.map((c) => (
                <div
                  key={c.course._id}
                  className={`course-card ${selectedCourse?.course._id === c.course._id ? "active" : ""
                    }`}
                  onMouseEnter={() => setSelectedCourse(c)}
                >
                  <h3>{c.course.title}</h3>
                  <p className="course-meta">
                    <span>Category: {c.course.category || "General"}</span> •{" "}
                    <span>Level: {c.course.level || "Beginner"}</span> •{" "}
                    {c.course.durationHours && (
                      <span>Duration: {c.course.durationHours}h</span>
                    )}
                  </p>

                  <p>Status: <strong>{c.status}</strong></p>

                  <div className="progress-wrapper">
                    <div className="progress-bar">
                      <div
                        className="progress-fill"
                        style={{ width: `${Math.round(c.progress)}%` }}
                      ></div>
                    </div>
                    <span className="progress-text">{Math.round(c.progress)}%</span>
                  </div>

       <button
  className="continue-btn"
  onClick={() => handleStartCourse(c.course._id)}
>
  {c.status.toLowerCase() === "completed"
    ? "Review"
    : c.status.toLowerCase() === "in progress"
      ? "Continue"
      : "Start"}
</button>
                  {/* ✅ New Cancel Button */}
                  <button
                    className="continue-btn"
                    onClick={() => handleCancelCourse(c.course._id)}
                  >
                    Delete
                  </button>

                </div>
              ))}
            </div>
          )}

          {selectedCourse && (
            <div className="chart-container">
              <h3>Progress Trend: {selectedCourse.course.title}</h3>
              <ResponsiveContainer>
                <LineChart data={getProgressData(selectedCourse)}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="day" />
                  <YAxis domain={[0, 100]} />
                  <Tooltip />
                  <Line
                    type="monotone"
                    dataKey="progress"
                    stroke={
                      selectedCourse.status === "Completed"
                        ? "green"
                        : selectedCourse.status === "In Progress"
                          ? "orange"
                          : "gray"
                    }
                    strokeWidth={2}
                  />
                </LineChart>
              </ResponsiveContainer>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

export default MyLearningPath
