import React, { useState, useEffect } from 'react'
import { 
  X, 
  Save, 
  BookOpen, 
  FileText, 
  Clock, 
  Users, 
  Tag,
  AlertCircle,
  CheckCircle,
  Loader2,
  Calendar,
  Award,
  Target
} from 'lucide-react'
import AdminService from '../../services/AdminService'
import Swal from 'sweetalert2'
import './CourseModal.css'

const CourseModal = ({ 
  course, 
  isOpen, 
  onClose, 
  onSave, 
  isEditMode = false 
}) => {
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    category: '',
    duration: '',
    difficulty: 'Beginner',
    skillsCovered: [],
    prerequisites: [],
    instructor: '',
    price: 0,
    status: 'Active',
    startDate: '',
    endDate: '',
    maxStudents: 0,
    objectives: []
  })
  const [errors, setErrors] = useState({})
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [newSkill, setNewSkill] = useState('')
  const [newPrerequisite, setNewPrerequisite] = useState('')
  const [newObjective, setNewObjective] = useState('')

  const categories = [
    'Programming', 'Web Development', 'Mobile Development', 'Data Science',
    'Machine Learning', 'Cloud Computing', 'DevOps', 'Cybersecurity',
    'UI/UX Design', 'Project Management', 'Business', 'Other'
  ]

  const difficulties = ['Beginner', 'Intermediate', 'Advanced', 'Expert']

  useEffect(() => {
    if (course) {
      setFormData({
        title: course.title || '',
        description: course.description || '',
        category: course.category || '',
        duration: course.duration || '',
        difficulty: course.difficulty || 'Beginner',
        skillsCovered: course.skillsCovered || [],
        prerequisites: course.prerequisites || [],
        instructor: course.instructor || '',
        price: course.price || 0,
        status: course.status || 'Active',
        startDate: course.startDate ? new Date(course.startDate).toISOString().split('T')[0] : '',
        endDate: course.endDate ? new Date(course.endDate).toISOString().split('T')[0] : '',
        maxStudents: course.maxStudents || 0,
        objectives: course.objectives || []
      })
    } else {
      setFormData({
        title: '',
        description: '',
        category: '',
        duration: '',
        difficulty: 'Beginner',
        skillsCovered: [],
        prerequisites: [],
        instructor: '',
        price: 0,
        status: 'Active',
        startDate: '',
        endDate: '',
        maxStudents: 0,
        objectives: []
      })
    }
    setErrors({})
  }, [course, isOpen])

  const handleInputChange = (e) => {
    const { name, value } = e.target
    setFormData(prev => {
      const newData = { ...prev, [name]: value }
      
      // Validate end date is after start date
      if (name === 'startDate' || name === 'endDate') {
        if (name === 'startDate' && newData.endDate && new Date(value) > new Date(newData.endDate)) {
          setErrors(prev => ({ ...prev, dateRange: 'End date must be after start date' }))
        } else if (name === 'endDate' && newData.startDate && new Date(value) < new Date(newData.startDate)) {
          setErrors(prev => ({ ...prev, dateRange: 'End date must be after start date' }))
        } else {
          setErrors(prev => {
            const newErrors = { ...prev }
            delete newErrors.dateRange
            return newErrors
          })
        }
      }
      
      return newData
    })
    
    // Clear error when user starts typing
    if (errors[name] && name !== 'dateRange') {
      setErrors(prev => ({
        ...prev,
        [name]: ''
      }))
    }
  }

  const addSkill = () => {
    const alphaWithSpaces = /^[A-Za-z\s]+$/
    if (!newSkill.trim()) return
    if (!alphaWithSpaces.test(newSkill.trim())) {
      setErrors(prev => ({ ...prev, skillsCovered: 'Skills must be letters and spaces only' }))
      return
    }
    if (!formData.skillsCovered.includes(newSkill.trim())) {
      setFormData(prev => ({
        ...prev,
        skillsCovered: [...prev.skillsCovered, newSkill.trim()]
      }))
      setNewSkill('')
    }
  }

  const removeSkill = (skillToRemove) => {
    setFormData(prev => ({
      ...prev,
      skillsCovered: prev.skillsCovered.filter(skill => skill !== skillToRemove)
    }))
  }

  const addPrerequisite = () => {
    const alphaWithSpaces = /^[A-Za-z\s]+$/
    if (!newPrerequisite.trim()) return
    if (!alphaWithSpaces.test(newPrerequisite.trim())) {
      setErrors(prev => ({ ...prev, prerequisites: 'Prerequisites must be letters and spaces only' }))
      return
    }
    if (!formData.prerequisites.includes(newPrerequisite.trim())) {
      setFormData(prev => ({
        ...prev,
        prerequisites: [...prev.prerequisites, newPrerequisite.trim()]
      }))
      setNewPrerequisite('')
    }
  }

  const removePrerequisite = (prerequisiteToRemove) => {
    setFormData(prev => ({
      ...prev,
      prerequisites: prev.prerequisites.filter(prerequisite => prerequisite !== prerequisiteToRemove)
    }))
  }

  const addObjective = () => {
    const alphaWithSpaces = /^[A-Za-z\s.,!?-]+$/
    if (!newObjective.trim()) return
    // Allow letters, spaces, and common punctuation (periods, commas, exclamation, question, hyphens)
    if (!alphaWithSpaces.test(newObjective.trim())) {
      setErrors(prev => ({ ...prev, objectives: 'Learning objectives must contain only letters, spaces, and basic punctuation (. , ! ? -)' }))
      return
    }
    // Clear error if valid
    if (errors.objectives) {
      setErrors(prev => {
        const newErrors = { ...prev }
        delete newErrors.objectives
        return newErrors
      })
    }
    if (!formData.objectives.includes(newObjective.trim())) {
      setFormData(prev => ({
        ...prev,
        objectives: [...prev.objectives, newObjective.trim()]
      }))
      setNewObjective('')
    }
  }

  const removeObjective = (objectiveToRemove) => {
    setFormData(prev => ({
      ...prev,
      objectives: prev.objectives.filter(objective => objective !== objectiveToRemove)
    }))
  }

  const validateForm = () => {
    const newErrors = {}
    const alphaWithSpaces = /^[A-Za-z\s]+$/
    const digitsOnly = /^\d+$/
    const inRangeYear = (d) => {
      if (!d) return true
      const y = new Date(d).getFullYear()
      return y >= 2001 && y <= 2099
    }

    if (!formData.title.trim()) {
      newErrors.title = 'Course title is required'
    } else if (formData.title.trim().length < 3) {
      newErrors.title = 'Course title must be at least 3 characters'
    } else if (!alphaWithSpaces.test(formData.title.trim())) {
      newErrors.title = 'Title must contain letters and spaces only'
    }

    if (!formData.description.trim()) {
      newErrors.description = 'Course description is required'
    } else if (formData.description.trim().length < 10) {
      newErrors.description = 'Course description must be at least 10 characters'
    } else if (!alphaWithSpaces.test(formData.description.trim())) {
      newErrors.description = 'Description must contain letters and spaces only'
    }

    if (!formData.category) {
      newErrors.category = 'Course category is required'
    }

    if (!formData.duration.trim()) {
      newErrors.duration = 'Course duration is required'
    } else if (!digitsOnly.test(formData.duration.trim())) {
      newErrors.duration = 'Duration must be numeric only (hours)'
    }

    if (!formData.instructor.trim()) {
      newErrors.instructor = 'Instructor name is required'
    }

    if (!inRangeYear(formData.startDate)) {
      newErrors.startDate = 'Start date year must be between 2001 and 2099'
    }
    if (!inRangeYear(formData.endDate)) {
      newErrors.endDate = 'End date year must be between 2001 and 2099'
    }
    if (formData.startDate && formData.endDate) {
      const s = new Date(formData.startDate)
      const e = new Date(formData.endDate)
      if (s > e) newErrors.dateRange = 'Start date cannot be after end date'
    }

    if (formData.skillsCovered.length === 0) {
      newErrors.skillsCovered = 'At least one skill is required'
    }

    if (formData.price < 0) {
      newErrors.price = 'Price cannot be negative'
    }

    if (formData.maxStudents < 1) {
      newErrors.maxStudents = 'Maximum students must be at least 1'
    }

    setErrors(newErrors)
    return newErrors
  }

  const handleSubmit = (e) => {
    e.preventDefault()

    console.log('CourseModal: Form submitted with data:', formData)

    const validationErrors = validateForm()
    if (Object.keys(validationErrors).length === 0) {
      console.log('CourseModal: Sending course data:', formData)
      onSave(formData)
    } else {
      console.log('CourseModal: Form validation failed')
      const missing = Object.values(validationErrors)
      Swal.fire({
        icon: 'error',
        title: 'Please fix the following',
        html: `<ul style="text-align:left; margin:0; padding-left:18px;">${missing.map(m => `<li>${m}</li>`).join('')}</ul>`,
        confirmButtonColor: '#14b8a6'
      })
    }
  }

  if (!isOpen) return null

  return (
    <div className="course-modal-overlay">
      <div className="course-modal-container">
        <div className="course-modal-header">
          <h2>{isEditMode ? 'Edit Course' : 'Create New Course'}</h2>
          <button className="close-btn" onClick={onClose}>
            <X size={24} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="course-modal-form">
          <div className="form-row">
            <div className="form-group">
              <label htmlFor="title" className="form-label">
                <BookOpen size={16} />
                Course Title *
              </label>
              <input
                type="text"
                id="title"
                name="title"
                value={formData.title}
                onChange={handleInputChange}
                placeholder="Enter course title"
                className={`form-input ${errors.title ? 'error' : ''}`}
              />
              {errors.title && <span className="error-text">{errors.title}</span>}
            </div>

            <div className="form-group">
              <label htmlFor="category" className="form-label">
                <Tag size={16} />
                Category *
              </label>
              <select
                id="category"
                name="category"
                value={formData.category}
                onChange={handleInputChange}
                className={`form-select ${errors.category ? 'error' : ''}`}
              >
                <option value="">Select category</option>
                {categories.map(cat => (
                  <option key={cat} value={cat}>{cat}</option>
                ))}
              </select>
              {errors.category && <span className="error-text">{errors.category}</span>}
            </div>
          </div>

          <div className="form-group">
            <label htmlFor="description" className="form-label">
              <FileText size={16} />
              Description *
            </label>
            <textarea
              id="description"
              name="description"
              value={formData.description}
              onChange={handleInputChange}
              placeholder="Enter course description"
              rows={4}
              className={`form-textarea ${errors.description ? 'error' : ''}`}
            />
            {errors.description && <span className="error-text">{errors.description}</span>}
          </div>

          <div className="form-row">
            <div className="form-group">
              <label htmlFor="duration" className="form-label">
                <Clock size={16} />
                Duration *
              </label>
              <input
                type="text"
                id="duration"
                name="duration"
                value={formData.duration || ''}
                onChange={handleInputChange}
                placeholder={isEditMode && !formData.duration ? "DURATION" : "e.g., 4 weeks, 40 hours"}
                className={`form-input ${errors.duration ? 'error' : ''}`}
              />
              {errors.duration && <span className="error-text">{errors.duration}</span>}
            </div>

            <div className="form-group">
              <label htmlFor="difficulty" className="form-label">
                <Target size={16} />
                Difficulty
              </label>
              <select
                id="difficulty"
                name="difficulty"
                value={formData.difficulty}
                onChange={handleInputChange}
                className="form-select"
              >
                {difficulties.map(diff => (
                  <option key={diff} value={diff}>{diff}</option>
                ))}
              </select>
            </div>
          </div>

          <div className="form-row">
            <div className="form-group">
              <label htmlFor="instructor" className="form-label">
                <Users size={16} />
                Instructor *
              </label>
              <input
                type="text"
                id="instructor"
                name="instructor"
                value={formData.instructor || ''}
                onChange={handleInputChange}
                placeholder={isEditMode && !formData.instructor ? "INSTRUCTOR" : "Enter instructor name"}
                className={`form-input ${errors.instructor ? 'error' : ''}`}
              />
              {errors.instructor && <span className="error-text">{errors.instructor}</span>}
            </div>

            <div className="form-group">
              <label htmlFor="price" className="form-label">
                <Award size={16} />
                Price
              </label>
              <input
                type="number"
                id="price"
                name="price"
                value={formData.price || ''}
                onChange={handleInputChange}
                placeholder={isEditMode && !formData.price ? "PRICE" : "0"}
                min="0"
                className={`form-input ${errors.price ? 'error' : ''}`}
              />
              {errors.price && <span className="error-text">{errors.price}</span>}
            </div>
          </div>

          <div className="form-row">
            <div className="form-group">
              <label htmlFor="maxStudents" className="form-label">
                <Users size={16} />
                Max Students
              </label>
              <input
                type="number"
                id="maxStudents"
                name="maxStudents"
                value={formData.maxStudents || ''}
                onChange={handleInputChange}
                placeholder={isEditMode && !formData.maxStudents ? "MAX STUDENT" : "0"}
                min="1"
                className={`form-input ${errors.maxStudents ? 'error' : ''}`}
              />
              {errors.maxStudents && <span className="error-text">{errors.maxStudents}</span>}
            </div>

            <div className="form-group">
              <label htmlFor="status" className="form-label">
                <CheckCircle size={16} />
                Status
              </label>
              <select
                id="status"
                name="status"
                value={formData.status}
                onChange={handleInputChange}
                className="form-select"
              >
                <option value="Active">Active</option>
                <option value="Inactive">Inactive</option>
                <option value="Draft">Draft</option>
              </select>
            </div>
          </div>

          <div className="form-row">
            <div className="form-group">
              <label htmlFor="startDate" className="form-label">
                <Calendar size={16} />
                Start Date
              </label>
              <input
                type="date"
                id="startDate"
                name="startDate"
                value={formData.startDate || ''}
                onChange={handleInputChange}
                placeholder={isEditMode && !formData.startDate ? "START DATE & END DATE" : ''}
                className="form-input"
              />
            </div>

            <div className="form-group">
              <label htmlFor="endDate" className="form-label">
                <Calendar size={16} />
                End Date
              </label>
              <input
                type="date"
                id="endDate"
                name="endDate"
                value={formData.endDate}
                onChange={handleInputChange}
                min={formData.startDate || ''}
                className={`form-input ${errors.dateRange ? 'error' : ''}`}
              />
              {errors.dateRange && <span className="error-text">{errors.dateRange}</span>}
            </div>
          </div>

          {/* Skills Covered */}
          <div className="form-group">
            <label className="form-label">
              <Tag size={16} />
              Skills Covered *
            </label>
            <div className="array-input-container">
              <div className="array-input">
                <input
                  type="text"
                  value={newSkill}
                  onChange={(e) => setNewSkill(e.target.value)}
                  placeholder="Add a skill"
                  className="form-input"
                  onKeyPress={(e) => e.key === 'Enter' && (e.preventDefault(), addSkill())}
                />
                <button type="button" className="add-btn" onClick={addSkill}>
                  Add
                </button>
              </div>
              <div className="array-items">
                {formData.skillsCovered.map((skill, index) => (
                  <span key={index} className="array-item" style={{paddingRight: '8px'}}>
                    {skill}
                  </span>
                ))}
              </div>
            </div>
            {errors.skillsCovered && <span className="error-text">{errors.skillsCovered}</span>}
          </div>

          {/* Prerequisites */}
          <div className="form-group">
            <label className="form-label">
              <BookOpen size={16} />
              Prerequisites
            </label>
            <div className="array-input-container">
              <div className="array-input">
                <input
                  type="text"
                  value={newPrerequisite}
                  onChange={(e) => setNewPrerequisite(e.target.value)}
                  placeholder="Add a prerequisite"
                  className="form-input"
                  onKeyPress={(e) => e.key === 'Enter' && (e.preventDefault(), addPrerequisite())}
                />
                <button type="button" className="add-btn" onClick={addPrerequisite}>
                  Add
                </button>
              </div>
              <div className="array-items">
                {formData.prerequisites.map((prerequisite, index) => (
                  <span key={index} className="array-item">
                    {prerequisite}
                    <button type="button" onClick={() => removePrerequisite(prerequisite)}>
                      <X size={14} />
                    </button>
                  </span>
                ))}
              </div>
            </div>
          </div>

          {/* Learning Objectives */}
          <div className="form-group">
            <label className="form-label">
              <Target size={16} />
              Learning Objectives
            </label>
            <div className="array-input-container">
              <div className="array-input">
                <input
                  type="text"
                  value={newObjective}
                  onChange={(e) => setNewObjective(e.target.value)}
                  placeholder="Add a learning objective"
                  className="form-input"
                  onKeyPress={(e) => e.key === 'Enter' && (e.preventDefault(), addObjective())}
                />
                <button type="button" className="add-btn" onClick={addObjective}>
                  Add
                </button>
              </div>
              <div className="array-items">
                {formData.objectives.map((objective, index) => (
                  <span key={index} className="array-item">
                    {objective}
                    <button type="button" onClick={() => removeObjective(objective)}>
                      <X size={14} />
                    </button>
                  </span>
                ))}
              </div>
            </div>
          </div>

          <div className="form-actions">
            <button type="button" className="btn-secondary" onClick={onClose}>
              Cancel
            </button>
            <button type="submit" className="btn-primary" disabled={isSubmitting}>
              {isSubmitting ? (
                <>
                  <Loader2 size={16} className="animate-spin" />
                  {isEditMode ? 'Updating...' : 'Creating...'}
                </>
              ) : (
                <>
                  <Save size={16} />
                  {isEditMode ? 'Update Course' : 'Create Course'}
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}

export default CourseModal
