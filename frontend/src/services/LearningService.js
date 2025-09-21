import axios from "axios"
import AuthService from "./AuthService"
const api = axios.create({
  baseURL: "/api/learning",
})
// :white_tick: Fetch all available courses
const getAvailableCourses = async () => {
  const { data } = await api.get("/available-courses")
  return data.courses
}
// :white_tick: Apply for a course (add to learning path)
const applyForCourse = async (userId, courseId) => {
  const { data } = await api.post(`/${userId}/add`, { courseId })
  return data
}
// :white_tick: Get user learning path
const getLearningPath = async (userId) => {
  const { data } = await api.get(`/${userId}`)
  return data
}
// ✅ Fetch single course by ID
const getCourseById = async (courseId) => {
  const { data } = await api.get(`/courses/${courseId}`)
  return data
}

// :white_tick: Update course progress
const updateCourseProgress = async (userId, courseId, watchedDuration) => {
  const { data } = await api.put(`/${userId}/${courseId}/progress`, { watchedDuration })
  return data
}
// :white_tick: Progress summary
const getProgressSummary = async (userId) => {
  const { data } = await api.get(`/${userId}/progress-summary`)
  return data
}
// ✅ Cancel a course from learning path
const cancelCourse = async (userId, courseId) => {
  const { data } = await api.delete(`/${userId}/courses/${courseId}`)
  return data
}

const LearningService = {
  getAvailableCourses,
  applyForCourse,
  getLearningPath,
  updateCourseProgress,
  getProgressSummary,
  cancelCourse,
  getCourseById,   // ✅ new method
}
export default LearningService