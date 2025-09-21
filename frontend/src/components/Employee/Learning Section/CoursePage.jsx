import { useEffect, useState } from "react"
import { useParams } from "react-router-dom"
import LearningService from "../../../services/LearningService"
import AuthService from "../../../services/AuthService"

function CoursePage() {
  const { courseId } = useParams()
  const [course, setCourse] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState("")

  useEffect(() => {
    const fetchCourse = async () => {
      try {
        const currentUser = AuthService.getCurrentUser()
        if (!currentUser?._id) throw new Error("You must be logged in")

        // ✅ Get full course details instead of path
        const courseData = await LearningService.getCourseById(courseId)
        setCourse(courseData)
      } catch (err) {
        setError(err.message || "Failed to load course")
      } finally {
        setLoading(false)
      }
    }
    fetchCourse()
  }, [courseId])

  if (loading) return <p>Loading...</p>
  if (error) return <p>{error}</p>

  return (
    <div className="course-page">
      <h2>{course.title}</h2>
      <p>{course.description}</p>

      {/* ✅ Render all video resources */}
      {course.resources?.map((res, idx) =>
        res.type === "video" ? (
          <div key={idx} style={{ marginTop: "20px" }}>
            <h4>{res.fileName}</h4>
            <video src={res.url} controls width="100%" />
          </div>
        ) : null
      )}

      {/* ✅ Render other resources like PDFs */}
      {course.resources?.map((res, idx) =>
        res.type !== "video" ? (
          <div key={idx} style={{ marginTop: "10px" }}>
            <a href={res.url} target="_blank" rel="noopener noreferrer">
              {res.fileName}
            </a>
          </div>
        ) : null
      )}
    </div>
  )
}

export default CoursePage
