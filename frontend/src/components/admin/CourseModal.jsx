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
import './CourseModal.css'

const DURATION_LIMITS = {
  hour: 24,
  week: 52,
  months: 12,
  year: 1
}

const DURATION_UNIT_LABELS = {
  hour: 'hours',
  week: 'weeks',
  months: 'months',
  year: 'year'
}

const COURSE_START_MIN_DATE = new Date('2025-11-01T00:00:00')
const COURSE_START_MAX_DATE = new Date('2026-10-31T23:59:59')
const COURSE_END_ABSOLUTE_MAX_DATE = new Date('2099-12-31T23:59:59')

const COURSE_START_MIN_DATE_STRING = '2025-11-01'
const COURSE_START_MAX_DATE_STRING = '2026-10-31'

const getDurationLimit = (unit) => DURATION_LIMITS[unit] ?? 9999

const getDurationUnitLabel = (unit) => DURATION_UNIT_LABELS[unit] ?? 'units'

const formatDate = (date) => {
  if (!(date instanceof Date) || Number.isNaN(date.getTime())) {
    return ''
  }
  return date.toISOString().split('T')[0]
}

const getMaxEndDate = (startDate) => {
  const baseDate = startDate ? new Date(startDate) : COURSE_START_MAX_DATE
  if (Number.isNaN(baseDate.getTime())) return formatDate(COURSE_END_ABSOLUTE_MAX_DATE)

  const maxDate = new Date(baseDate)
  maxDate.setFullYear(maxDate.getFullYear() + 1)

  const finalDate = maxDate > COURSE_END_ABSOLUTE_MAX_DATE ? COURSE_END_ABSOLUTE_MAX_DATE : maxDate

  return formatDate(finalDate)
}

const CourseModal = ({ 
  course, 
  isOpen, 
  onClose, 
  onSave, 
  isEditMode = false ,
onDeleteResource,
 onEdit ,
   onDelete,
   onEditResource // ← Make sure this is included here
}) => {
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    category: '',
    duration: '',
    durationValue: '',
    durationUnit: 'hour',
    difficulty: 'Beginner',
    skillsCovered: [],
    prerequisites: [],
    instructor: '',
    price: 0,
    status: 'Active',
    startDate: '',
    endDate: '',
    maxStudents: 0,
    objectives: [],
     videos: [], // New field
  pdfs: [] ,   // New field
  existingVideos: [] // For old videos from server
  })
  const [errors, setErrors] = useState({})
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [newSkill, setNewSkill] = useState('')
  const [newPrerequisite, setNewPrerequisite] = useState('')
  const [newObjective, setNewObjective] = useState('')
  const [formError, setFormError] = useState('')
  const [touchedFields, setTouchedFields] = useState({})

  const minStartDateValue = COURSE_START_MIN_DATE_STRING
  const maxStartDateValue = COURSE_START_MAX_DATE_STRING
  const maxEndDateValue = getMaxEndDate(formData.startDate || maxStartDateValue)

  const categories = [
    'Programming', 'Web Development', 'Mobile Development', 'Data Science',
    'Machine Learning', 'Cloud Computing', 'DevOps', 'Cybersecurity',
    'UI/UX Design', 'Project Management', 'Business', 'Other'
  ]

  const difficulties = ['Beginner', 'Intermediate', 'Advanced', 'Expert']

  useEffect(() => {
      if (!isOpen) return
    if (course) {
         // Filter resources by type
    const videos = course.resources.filter(r => r.type === 'video')||[];
    const pdfs = course.resources.filter(r => r.type === 'document')||[];
      setFormData({
        title: course.title || '',
        description: course.description || '',
        category: course.category || '',
        duration: course.duration || '',
        durationValue: course.durationValue || (course.duration ? course.duration.toString().split(/\s+/)[0] : '') || '',
        durationUnit: course.durationUnit || (course.duration ? (course.duration.toString().split(/\s+/)[1]?.toLowerCase() || 'hour') : 'hour'),
        difficulty: course.difficulty || 'Beginner',
        skillsCovered: course.skillsCovered || [],
        prerequisites: course.prerequisites || [],
        instructor: course.instructor || '',
        price: course.price || 0,
        status: course.status || 'Active',
        startDate: course.startDate ? new Date(course.startDate).toISOString().split('T')[0] : '',
        endDate: course.endDate ? new Date(course.endDate).toISOString().split('T')[0] : '',
        maxStudents: course.maxStudents || 0,
        objectives: course.objectives || [],
       videos,
      pdfs
      
      })
    } else {
       const videos = [];
    const pdfs = [];
      setFormData({

        title: '',
        description: '',
        category: '',
        duration: '',
        durationValue: '',
        durationUnit: 'hour',
        difficulty: 'Beginner',
        skillsCovered: [],
        prerequisites: [],
        instructor: '',
        price: 0,
        status: 'Active',
        startDate: '',
        endDate: '',
        maxStudents: 0,
        objectives: [],
         videos: [], // <-- add this
      pdfs: []  ,  // <-- add this
      
      })
       console.log('[Modal] Synced formData with course resources:', { videos, pdfs });
    }
    setErrors({})
    setFormError('')
    setTouchedFields({})
  }, [course, isOpen])
// When modal opens, sync only once
// useEffect(() => {
//   if (!isOpen || !course) return; // ✅ exit early if modal is closed or course is null

//   const courseVideos = course.resources?.filter(r => r.type === 'video') || [];
//   const coursePDFs = course.resources?.filter(r => r.type === 'document') || [];

//   setFormData(prev => ({
//     ...prev,
//     title: course.title || prev.title,
//     description: course.description || prev.description,
//     category: course.category || prev.category,
//     duration: course.duration || prev.duration,
//     durationValue: course.durationValue || prev.durationValue,
//     durationUnit: course.durationUnit || prev.durationUnit,
//     difficulty: course.difficulty || prev.difficulty,
//     skillsCovered: course.skillsCovered || prev.skillsCovered,
//     prerequisites: course.prerequisites || prev.prerequisites,
//     instructor: course.instructor || prev.instructor,
//     price: course.price || prev.price,
//     status: course.status || prev.status,
//     startDate: course.startDate ? new Date(course.startDate).toISOString().split('T')[0] : prev.startDate,
//     endDate: course.endDate ? new Date(course.endDate).toISOString().split('T')[0] : prev.endDate,
//     maxStudents: course.maxStudents || prev.maxStudents,
//     objectives: course.objectives || prev.objectives,
//     videos: courseVideos,
//     pdfs: coursePDFs
//   }));

//   console.log('[Modal] Synced formData with updated course resources:', { videos: courseVideos, pdfs: coursePDFs });
// }, [course?.resources, isOpen]);

  const handleInputChange = (e) => {
    const { name, value } = e.target
    setFormData(prev => {
      const newData = { ...prev, [name]: value }
      
      // Validate description - minimum 50 words and maximum 200 words
      if (name === 'description') {
        const trimmedValue = value.trim()
        if (trimmedValue) {
          const wordCount = trimmedValue.split(/\s+/).filter(word => word.length > 0).length
          if (wordCount < 50) {
            setErrors(prev => ({ ...prev, description: `Description must have at least 50 words (currently ${wordCount} words)` }))
          } else if (wordCount > 200) {
            setErrors(prev => ({ ...prev, description: `Description cannot exceed 200 words (currently ${wordCount} words)` }))
          } else {
            setErrors(prev => {
              const newErrors = { ...prev }
              delete newErrors.description
              return newErrors
            })
          }
        } else {
          setErrors(prev => {
            const newErrors = { ...prev }
            delete newErrors.description
            return newErrors
          })
        }
      }
      
      // Validate instructor name - letters, spaces, periods, hyphens, apostrophes only, max 50 chars
      if (name === 'instructor') {
        const trimmedValue = value.trim()
        const validInstructorPattern = /^[A-Za-z\s.'-]*$/
        
        if (trimmedValue && !validInstructorPattern.test(trimmedValue)) {
          setErrors(prev => ({ ...prev, instructor: 'Instructor name can only contain letters, spaces, periods, hyphens, and apostrophes' }))
        } else if (trimmedValue && trimmedValue.length > 50) {
          setErrors(prev => ({ ...prev, instructor: 'Instructor name cannot exceed 50 characters' }))
        } else if (trimmedValue && trimmedValue.length < 2 && trimmedValue.length > 0) {
          setErrors(prev => ({ ...prev, instructor: 'Instructor name must be at least 2 characters' }))
        } else {
          setErrors(prev => {
            const newErrors = { ...prev }
            delete newErrors.instructor
            return newErrors
          })
        }
      }
      
      // Validate durationValue - max 9999 (allow input but show error)
      if (name === 'durationValue') {
        const numValue = parseFloat(value)
        const durationUnit = newData.durationUnit || 'hour'
        const maxLimit = getDurationLimit(durationUnit)
        const unitLabel = getDurationUnitLabel(durationUnit)

        if (value && value !== '' && Number.isFinite(numValue)) {
          if (numValue > maxLimit) {
            setErrors(prev => ({ ...prev, duration: `Duration value cannot exceed ${maxLimit} ${unitLabel}` }))
          } else if (numValue < 1) {
            setErrors(prev => ({ ...prev, duration: 'Duration value must be at least 1' }))
          } else {
            setErrors(prev => {
              const newErrors = { ...prev }
              delete newErrors.duration
              return newErrors
            })
          }
        } else {
          setErrors(prev => {
            const newErrors = { ...prev }
            delete newErrors.duration
            return newErrors
          })
        }
      }

      if (name === 'durationUnit') {
        const maxLimit = getDurationLimit(value)
        const unitLabel = getDurationUnitLabel(value)
        const currentValue = parseFloat(newData.durationValue)

        if (currentValue && Number.isFinite(currentValue)) {
          if (currentValue > maxLimit) {
            setErrors(prev => ({ ...prev, duration: `Duration value cannot exceed ${maxLimit} ${unitLabel}` }))
          } else if (currentValue < 1) {
            setErrors(prev => ({ ...prev, duration: 'Duration value must be at least 1' }))
          } else {
            setErrors(prev => {
              const newErrors = { ...prev }
              delete newErrors.duration
              return newErrors
            })
          }
        } else {
          setErrors(prev => {
            const newErrors = { ...prev }
            delete newErrors.duration
            return newErrors
          })
        }
      }
      
      // Validate maxStudents - max 500
      if (name === 'maxStudents') {
        const numValue = parseFloat(value) || 0
        if (value && value !== '' && numValue > 500) {
          setErrors(prev => ({ ...prev, maxStudents: 'Maximum students cannot exceed 500' }))
          return prev // Don't update if exceeds limit
        } else if (value && value !== '' && numValue < 1) {
          setErrors(prev => ({ ...prev, maxStudents: 'Maximum students must be at least 1' }))
          return prev // Don't update if below minimum
        } else {
          setErrors(prev => {
            const newErrors = { ...prev }
            delete newErrors.maxStudents
            return newErrors
          })
        }
      }
      
      // Validate price - max 6 digits
      if (name === 'price') {
        const numValue = parseFloat(value) || 0
        // Check if value exceeds 999999 (6 digits)
        if (value && value !== '' && numValue > 999999) {
          setErrors(prev => ({ ...prev, price: 'Price cannot exceed 999,999 (6 digits maximum)' }))
          return prev // Don't update if exceeds limit
        }
        // Check if the input string has more than 6 digits (excluding decimal point)
        if (value && value !== '') {
          const digitsOnly = value.toString().replace(/[^\d]/g, '')
          if (digitsOnly.length > 6) {
            setErrors(prev => ({ ...prev, price: 'Price cannot exceed 6 digits' }))
            return prev // Don't update if exceeds limit
          }
        }
        // Clear error if valid
        setErrors(prev => {
          const newErrors = { ...prev }
          delete newErrors.price
          return newErrors
        })
      }
      
      // Validate date constraints
      if (name === 'startDate' || name === 'endDate') {
        const minStartDate = COURSE_START_MIN_DATE
        const maxStartDate = COURSE_START_MAX_DATE
        const absoluteMaxEndDate = COURSE_END_ABSOLUTE_MAX_DATE

        if (name === 'startDate' && value) {
          const startDate = new Date(value)
          if (startDate < minStartDate) {
            setErrors(prev => ({ ...prev, startDate: 'Start date must be from November 1, 2025 onwards' }))
          } else if (startDate > maxStartDate) {
            setErrors(prev => ({ ...prev, startDate: 'Start date must be on or before October 31, 2026' }))
          } else if (startDate > absoluteMaxEndDate) {
            setErrors(prev => ({ ...prev, startDate: 'Start date cannot exceed December 31, 2099' }))
          } else {
            setErrors(prev => {
              const newErrors = { ...prev }
              delete newErrors.startDate
              return newErrors
            })
          }

          const endDate = newData.endDate ? new Date(newData.endDate) : null
          if (endDate) {
            const maxAllowedEnd = new Date(startDate)
            maxAllowedEnd.setFullYear(maxAllowedEnd.getFullYear() + 1)
            if (maxAllowedEnd > absoluteMaxEndDate) {
              maxAllowedEnd.setTime(absoluteMaxEndDate.getTime())
            }

            if (endDate < startDate) {
              setErrors(prev => ({ ...prev, dateRange: 'End date must be after start date' }))
            } else if (endDate > maxAllowedEnd) {
              setErrors(prev => ({ ...prev, dateRange: 'End date must be within one year of the start date' }))
            } else {
              setErrors(prev => {
                const newErrors = { ...prev }
                delete newErrors.dateRange
                return newErrors
              })
            }
          } else {
            setErrors(prev => {
              const newErrors = { ...prev }
              delete newErrors.dateRange
              return newErrors
            })
          }
        }

        if (name === 'endDate' && value) {
          const endDate = new Date(value)
          if (endDate > absoluteMaxEndDate) {
            setErrors(prev => ({ ...prev, endDate: 'End date cannot exceed December 31, 2099' }))
          } else if (endDate < minStartDate) {
            setErrors(prev => ({ ...prev, endDate: 'End date must be from November 1, 2025 onwards' }))
          } else {
            setErrors(prev => {
              const newErrors = { ...prev }
              delete newErrors.endDate
              return newErrors
            })
          }

          if (newData.startDate) {
            const startDate = new Date(newData.startDate)
            const maxAllowedEnd = new Date(startDate)
            maxAllowedEnd.setFullYear(maxAllowedEnd.getFullYear() + 1)
            if (maxAllowedEnd > absoluteMaxEndDate) {
              maxAllowedEnd.setTime(absoluteMaxEndDate.getTime())
            }

            if (endDate < startDate) {
              setErrors(prev => ({ ...prev, dateRange: 'End date must be after start date' }))
            } else if (endDate > maxAllowedEnd) {
              setErrors(prev => ({ ...prev, dateRange: 'End date must be within one year of the start date' }))
            } else {
              setErrors(prev => {
                const newErrors = { ...prev }
                delete newErrors.dateRange
                return newErrors
              })
            }
          } else {
            setErrors(prev => {
              const newErrors = { ...prev }
              delete newErrors.dateRange
              return newErrors
            })
          }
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

    if (name === 'durationValue' || name === 'durationUnit') {
      setErrors(prev => {
        const newErrors = { ...prev }
        delete newErrors.duration
        if (name === 'durationUnit') {
          delete newErrors.durationUnit
        }
        return newErrors
      })
    }
  }

  const addSkill = () => {
    const skillPattern = /^[A-Za-z\s.+#&()\/,-]+$/
    const trimmedSkill = newSkill.trim()

    if (!trimmedSkill) return

    setTouchedFields(prev => ({ ...prev, skillsCovered: true }))

    if (!skillPattern.test(trimmedSkill)) {
      setErrors(prev => ({ ...prev, skillsCovered: 'Skills can include letters, spaces, and characters like +, #, ., &, (, ), /, -' }))
      return
    }

    if (!formData.skillsCovered.includes(trimmedSkill)) {
      setFormData(prev => ({
        ...prev,
        skillsCovered: [...prev.skillsCovered, trimmedSkill]
      }))
      setErrors(prev => {
        const newErrors = { ...prev }
        delete newErrors.skillsCovered
        return newErrors
      })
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
    const trimmedPrerequisite = newPrerequisite.trim()
    const prerequisitePattern = /^[A-Za-z\s.+#&()\/,-]+$/

    if (!trimmedPrerequisite) {
      setTouchedFields(prev => ({ ...prev, prerequisites: true }))
      setErrors(prev => ({ ...prev, prerequisites: 'Please enter a prerequisite' }))
      return
    }

    if (trimmedPrerequisite.length > 100) {
      setTouchedFields(prev => ({ ...prev, prerequisites: true }))
      setErrors(prev => ({ ...prev, prerequisites: 'Prerequisite cannot exceed 100 characters' }))
      return
    }

    if (!prerequisitePattern.test(trimmedPrerequisite)) {
      setTouchedFields(prev => ({ ...prev, prerequisites: true }))
      setErrors(prev => ({ ...prev, prerequisites: 'Prerequisites can include letters, spaces, and characters like +, #, ., &, (, ), /, -' }))
      return
    }

    if (formData.prerequisites.includes(trimmedPrerequisite)) {
      setTouchedFields(prev => ({ ...prev, prerequisites: true }))
      setErrors(prev => ({ ...prev, prerequisites: 'This prerequisite has already been added' }))
      return
    }

    // Clear error and add prerequisite
    setErrors(prev => {
      const newErrors = { ...prev }
      delete newErrors.prerequisites
      return newErrors
    })

    setFormData(prev => ({
      ...prev,
      prerequisites: [...prev.prerequisites, trimmedPrerequisite]
    }))
    setNewPrerequisite('')
  }

  const removePrerequisite = (prerequisiteToRemove) => {
    setFormData(prev => ({
      ...prev,
      prerequisites: prev.prerequisites.filter(prerequisite => prerequisite !== prerequisiteToRemove)
    }))
  }

  const addObjective = () => {
    const trimmedObjective = newObjective.trim()
    
    if (!trimmedObjective) {
      setTouchedFields(prev => ({ ...prev, objectives: true }))
      setErrors(prev => ({ ...prev, objectives: 'Please enter a learning objective' }))
      return
    }
    
    if (trimmedObjective.length > 200) {
      setTouchedFields(prev => ({ ...prev, objectives: true }))
      setErrors(prev => ({ ...prev, objectives: 'Learning objective cannot exceed 200 characters' }))
      return
    }
    
    // Allow letters, spaces, and common punctuation (periods, commas, exclamation, question, hyphens)
    const alphaWithSpaces = /^[A-Za-z\s.,!?-]+$/
    if (!alphaWithSpaces.test(trimmedObjective)) {
      setTouchedFields(prev => ({ ...prev, objectives: true }))
      setErrors(prev => ({ ...prev, objectives: 'Learning objectives must contain only letters, spaces, and basic punctuation (. , ! ? -)' }))
      return
    }
    
    if (formData.objectives.includes(trimmedObjective)) {
      setTouchedFields(prev => ({ ...prev, objectives: true }))
      setErrors(prev => ({ ...prev, objectives: 'This learning objective has already been added' }))
      return
    }
    
    // Clear error and add objective
      setErrors(prev => {
        const newErrors = { ...prev }
        delete newErrors.objectives
        return newErrors
      })
    
      setFormData(prev => ({
        ...prev,
      objectives: [...prev.objectives, trimmedObjective]
      }))
      setNewObjective('')
  }

  const removeObjective = (objectiveToRemove) => {
    setFormData(prev => ({
      ...prev,
      objectives: prev.objectives.filter(objective => objective !== objectiveToRemove)
    }))
  }

  const getValidationErrors = (data) => {
    const newErrors = {}
    const digitsOnly = /^\d+$/
    const minStartDate = COURSE_START_MIN_DATE
    const maxStartDate = COURSE_START_MAX_DATE
    const maxEndDate = COURSE_END_ABSOLUTE_MAX_DATE
    const titleTrimmed = data.title.trim()
    const descriptionTrimmed = data.description.trim()
    const titleLength = titleTrimmed.length

    if (!titleLength) {
      newErrors.title = 'Course title is required'
    } else if (titleLength > 50) {
      newErrors.title = 'Course title cannot exceed 50 characters'
    }

    if (!descriptionTrimmed) {
      newErrors.description = 'Course description is required'
    } else {
      const wordCount = descriptionTrimmed.split(/\s+/).filter(word => word.length > 0).length
      if (wordCount < 50) {
        newErrors.description = `Course description must have at least 50 words (currently ${wordCount} words)`
      } else if (wordCount > 200) {
        newErrors.description = `Course description cannot exceed 200 words (currently ${wordCount} words)`
      }
    }

    if (!data.category) {
      newErrors.category = 'Course category is required'
    }

    if (!data.durationValue || data.durationValue.toString().trim() === '') {
      newErrors.duration = 'Course duration value is required'
    } else if (!digitsOnly.test(data.durationValue.toString().trim())) {
      newErrors.duration = 'Duration value must be numeric only'
    } else {
      const durationNum = parseInt(data.durationValue.toString().trim(), 10)
      const durationUnit = data.durationUnit || 'hour'
      const maxLimit = getDurationLimit(durationUnit)
      const unitLabel = getDurationUnitLabel(durationUnit)
      if (durationNum < 1) {
        newErrors.duration = 'Duration value must be at least 1'
      } else if (durationNum > maxLimit) {
        newErrors.duration = `Duration value cannot exceed ${maxLimit} ${unitLabel}`
      }
    }

    if (!data.durationUnit) {
      newErrors.durationUnit = 'Duration unit is required'
    }

    if (!data.instructor.trim()) {
      newErrors.instructor = 'Instructor name is required'
    } else {
      const instructorTrimmed = data.instructor.trim()
      const validInstructorPattern = /^[A-Za-z\s.'-]+$/
      if (!validInstructorPattern.test(instructorTrimmed)) {
        newErrors.instructor = 'Instructor name can only contain letters, spaces, periods, hyphens, and apostrophes'
      } else if (instructorTrimmed.length > 50) {
        newErrors.instructor = 'Instructor name cannot exceed 50 characters'
      } else if (instructorTrimmed.length < 2) {
        newErrors.instructor = 'Instructor name must be at least 2 characters'
      }
    }

    if (data.startDate) {
      const startDate = new Date(data.startDate)
      if (startDate < minStartDate) {
        newErrors.startDate = 'Start date must be from November 1, 2025 onwards'
      } else if (startDate > maxStartDate) {
        newErrors.startDate = 'Start date must be on or before October 31, 2026'
      } else if (startDate > maxEndDate) {
        newErrors.startDate = 'Start date cannot exceed December 31, 2099'
      }
    }

    if (data.endDate) {
      const endDate = new Date(data.endDate)
      if (endDate > maxEndDate) {
        newErrors.endDate = 'End date cannot exceed December 31, 2099'
      }
      if (endDate < minStartDate) {
        newErrors.endDate = 'End date must be from November 1, 2025 onwards'
      }
    }

    if (data.startDate && data.endDate) {
      const s = new Date(data.startDate)
      const e = new Date(data.endDate)
      if (s > e) {
        newErrors.dateRange = 'End date must be after start date'
      } else {
        const maxAllowedEnd = new Date(s)
        maxAllowedEnd.setFullYear(maxAllowedEnd.getFullYear() + 1)
        if (maxAllowedEnd > maxEndDate) {
          maxAllowedEnd.setTime(maxEndDate.getTime())
        }
        if (e > maxAllowedEnd) {
          newErrors.dateRange = 'End date must be within one year of the start date'
        }
      }
    }

    if (data.skillsCovered.length === 0) {
      newErrors.skillsCovered = 'At least one skill is required'
    }

    if (data.price < 0) {
      newErrors.price = 'Price cannot be negative'
    }
    if (data.price > 999999) {
      newErrors.price = 'Price cannot exceed 999,999 (6 digits maximum)'
    }

    if (data.maxStudents < 1) {
      newErrors.maxStudents = 'Maximum students must be at least 1'
    } else if (data.maxStudents > 500) {
      newErrors.maxStudents = 'Maximum students cannot exceed 500'
    }

    return newErrors
  }

  const validateForm = () => {
    const newErrors = getValidationErrors(formData)
    setErrors(newErrors)
    if (Object.keys(newErrors).length) {
      setTouchedFields(prev => {
        const updated = { ...prev }
        Object.keys(newErrors).forEach(key => {
          switch (key) {
            case 'duration':
              updated.durationValue = true
              updated.durationUnit = true
              break
            case 'durationUnit':
              updated.durationUnit = true
              break
            case 'dateRange':
              updated.startDate = true
              updated.endDate = true
              break
            default:
              updated[key] = true
          }
        })
        return updated
      })
    }
    return newErrors
  }

  const handleFieldBlur = (e) => {
    const { name } = e.target
    setTouchedFields(prev => ({ ...prev, [name]: true }))
    const newErrors = getValidationErrors(formData)
    setErrors(prev => {
      const updated = { ...prev }

      const applyError = (field) => {
        if (newErrors[field]) {
          updated[field] = newErrors[field]
        } else {
          delete updated[field]
        }
      }

      applyError(name)

      if (name === 'durationValue' || name === 'durationUnit') {
        applyError('duration')
        applyError('durationUnit')
      }

      if (name === 'startDate' || name === 'endDate') {
        applyError('startDate')
        applyError('endDate')
        applyError('dateRange')
      }

      if (name === 'price') {
        applyError('price')
      }

      if (name === 'maxStudents') {
        applyError('maxStudents')
      }

      return updated
    })
  }

  // const handleSubmit = (e) => {
  //   e.preventDefault()

  //   console.log('CourseModal: Form submitted with data:', formData)

  //   const validationErrors = validateForm()
  //   if (Object.keys(validationErrors).length === 0) {
  //     // Combine durationValue and durationUnit into duration string
  //     const submitData = {
  //       ...formData,
  //       duration: `${formData.durationValue} ${formData.durationUnit}`
  //     }
  //     console.log('CourseModal: Sending course data:', submitData)
  //     onSave(submitData)
  //   } else {
  //     console.log('CourseModal: Form validation failed')
  //     const missing = Object.values(validationErrors)
  //     Swal.fire({
  //       icon: 'error',
  //       title: 'Please fix the following',
  //       html: `<ul style="text-align:left; margin:0; padding-left:18px;">${missing.map(m => `<li>${m}</li>`).join('')}</ul>`,
  //       confirmButtonColor: '#14b8a6'
  //     })
  //   }
  // }
const handleDeleteVideo = (video, index) => {
  console.log('[Modal] Deleting video:', video, 'at index', index);

  setFormData(prev => {
    const updatedVideos = prev.videos.filter((_, i) => i !== index);
    console.log('[Modal] Updated videos:', updatedVideos);
    return { ...prev, videos: updatedVideos };
  });

  if (video._id &&onDelete) {
    console.log('[Modal] Calling onDelete for video:', video);
    onDelete(video);
  } else {
    console.log('[Modal] onDelete not defined');
  }
};

const handleDeletePDF = (pdf, index) => {
  console.log('[Modal] Deleting PDF:', pdf, 'at index', index);

  setFormData(prev => {
    const updatedPDFs = prev.pdfs.filter((_, i) => i !== index);
    console.log('[Modal] Updated PDFs:', updatedPDFs);
    return { ...prev, pdfs: updatedPDFs };
  });

  if (pdf._id &&onDelete) {
    console.log('[Modal] Calling onDelete for PDF:', pdf);
    onDelete(pdf);
  } else {
    console.log('[Modal] onDelete not defined');
  }
};


const handleSubmit = (e) => {
  e.preventDefault()

  console.log('CourseModal: Form submitted with data:', formData)

  // Validate the form as before
  const validationErrors = validateForm()
  if (Object.keys(validationErrors).length === 0) {
    // Create FormData for file uploads
    const submitData = new FormData()

    // Append all fields
    submitData.append('title', formData.title)
    submitData.append('description', formData.description)
    submitData.append('category', formData.category)
    submitData.append('duration', `${formData.durationValue} ${formData.durationUnit}`)
    submitData.append('difficulty', formData.difficulty)
    submitData.append('instructor', formData.instructor)
    submitData.append('price', formData.price)
    submitData.append('status', formData.status)
    submitData.append('startDate', formData.startDate)
    submitData.append('endDate', formData.endDate)
    submitData.append('maxStudents', formData.maxStudents)
    submitData.append('skillsCovered', JSON.stringify(formData.skillsCovered))
    submitData.append('prerequisites', JSON.stringify(formData.prerequisites))
    submitData.append('objectives', JSON.stringify(formData.objectives))
    // Append all files under 'resources'
    if ((formData.videos && formData.videos.length > 0) || (formData.pdfs && formData.pdfs.length > 0)) {
      formData.videos.forEach(video => submitData.append('resources', video))
      formData.pdfs.forEach(pdf => submitData.append('resources', pdf))
    }

    console.log('CourseModal: Sending course data (FormData)')

    // Call onSave with FormData
    onSave(submitData)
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

  const titleCharCount = formData.title?.trim().length || 0
  const descriptionWordCount = formData.description?.trim().split(/\s+/).filter(word => word.length > 0).length || 0
  const descriptionWordsRemaining = Math.max(50 - descriptionWordCount, 0)
  const descriptionWordsOver = Math.max(descriptionWordCount - 200, 0)
  let descriptionCounterClass = ''
  let descriptionHelperText = ''

  if (descriptionWordCount < 50) {
    descriptionCounterClass = 'warning'
    descriptionHelperText = `${descriptionWordsRemaining} more word${descriptionWordsRemaining === 1 ? '' : 's'} required (minimum 50 words)`
  } else if (descriptionWordCount > 200) {
    descriptionCounterClass = 'error'
    descriptionHelperText = `${descriptionWordsOver} word${descriptionWordsOver === 1 ? '' : 's'} over limit (maximum 200 words)`
  } else if (descriptionWordCount >= 50 && descriptionWordCount <= 200) {
    descriptionCounterClass = 'success'
    descriptionHelperText = `${descriptionWordCount}/200 words`
  }
  const titleCounterClassName = titleCharCount >= 50 ? 'char-counter warning' : 'char-counter'
  const descriptionCounterClassName = descriptionCounterClass ? `char-counter ${descriptionCounterClass}` : 'char-counter'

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
          {formError && (
            <div className="form-error-banner" role="alert">
              {formError}
            </div>
          )}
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
                onBlur={handleFieldBlur}
              placeholder="Enter course title"
              maxLength={50}
                className={`form-input ${errors.title ? 'error' : ''}`}
              />
              {errors.title && touchedFields.title && <span className="error-text">{errors.title}</span>}
            <div className={titleCounterClassName}>
              <span>{titleCharCount}/50 characters</span>
              {titleCharCount >= 50 && <span>Character limit reached</span>}
            </div>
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
                onBlur={handleFieldBlur}
                className={`form-select ${errors.category ? 'error' : ''}`}
              >
                <option value="">Select category</option>
                {categories.map(cat => (
                  <option key={cat} value={cat}>{cat}</option>
                ))}
              </select>
              {errors.category && touchedFields.category && <span className="error-text">{errors.category}</span>}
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
              onBlur={handleFieldBlur}
              placeholder="Enter course description (50-200 words)"
              rows={6}
              className={`form-textarea ${errors.description ? 'error' : ''}`}
            />
            {errors.description && touchedFields.description && <span className="error-text">{errors.description}</span>}
            {descriptionWordCount > 0 && (
              <div className={descriptionCounterClassName}>
                <span>{descriptionWordCount} words</span>
                {descriptionHelperText && <span>{descriptionHelperText}</span>}
              </div>
            )}
          </div>

          <div className="form-row">
            <div className="form-group">
              <label htmlFor="duration" className="form-label">
                <Clock size={16} />
                Duration *
              </label>
              <div style={{ display: 'flex', gap: '8px', alignItems: 'flex-start' }}>
              <input
                  type="number"
                  id="durationValue"
                  name="durationValue"
                  value={formData.durationValue || ''}
                onChange={handleInputChange}
                  onBlur={handleFieldBlur}
                  placeholder="e.g., 40"
                  min="1"
                  max={getDurationLimit(formData.durationUnit)}
                className={`form-input ${errors.duration ? 'error' : ''}`}
                  style={{ width: '200px', minWidth: '200px' }}
                />
                <select
                  id="durationUnit"
                  name="durationUnit"
                  value={formData.durationUnit || 'hour'}
                  onChange={handleInputChange}
                  onBlur={handleFieldBlur}
                  className={`form-select ${errors.durationUnit ? 'error' : ''}`}
                  style={{ minWidth: '150px' }}
                >
                  <option value="hour">Hour</option>
                  <option value="week">Week</option>
                  <option value="months">Months</option>
                  <option value="year">Year</option>
                </select>
              </div>
              {(errors.duration || errors.durationUnit) && (touchedFields.durationValue || touchedFields.durationUnit) && (
                <span className="error-text">{errors.duration || errors.durationUnit}</span>
              )}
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
                onBlur={handleFieldBlur}
                placeholder={isEditMode && !formData.instructor ? "INSTRUCTOR" : "Enter instructor name"}
                maxLength={50}
                className={`form-input ${errors.instructor ? 'error' : ''}`}
              />
              {errors.instructor && touchedFields.instructor && <span className="error-text">{errors.instructor}</span>}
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
                onBlur={handleFieldBlur}
                placeholder={isEditMode && !formData.price ? "PRICE" : "0"}
                min="0"
                max="999999"
                step="0.01"
                className={`form-input ${errors.price ? 'error' : ''}`}
              />
              {errors.price && touchedFields.price && <span className="error-text">{errors.price}</span>}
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
                onBlur={handleFieldBlur}
                placeholder={isEditMode && !formData.maxStudents ? "MAX STUDENT" : "0"}
                min="1"
                max="500"
                className={`form-input ${errors.maxStudents ? 'error' : ''}`}
              />
              {errors.maxStudents && touchedFields.maxStudents && <span className="error-text">{errors.maxStudents}</span>}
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
                onBlur={handleFieldBlur}
                placeholder={isEditMode && !formData.startDate ? "START DATE & END DATE" : ''}
                min={minStartDateValue}
                max={maxStartDateValue}
                className={`form-input ${errors.startDate ? 'error' : ''}`}
              />
              {errors.startDate && touchedFields.startDate && <span className="error-text">{errors.startDate}</span>}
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
                onBlur={handleFieldBlur}
                min={formData.startDate || minStartDateValue}
                max={maxEndDateValue}
                className={`form-input ${errors.endDate || errors.dateRange ? 'error' : ''}`}
              />
              {errors.endDate && touchedFields.endDate && <span className="error-text">{errors.endDate}</span>}
              {errors.dateRange && (touchedFields.startDate || touchedFields.endDate) && <span className="error-text">{errors.dateRange}</span>}
            </div>

</div>




{/* Videos Upload */}
 <div className="form-group">
  <label className="form-label">
    <FileText size={16} />
    Videos
  </label>
  <input
    type="file"
    accept="video/*"
    multiple
    onChange={(e) => {
      const files = Array.from(e.target.files)
      setFormData(prev => ({
        ...prev,
        videos: [...(prev.videos || []), ...files]
      }))
    }}
  />
  <div className="array-items">
{/* Videos */}
 <div className="video-list">
  {formData.videos.map((video, index) => (
    <div key={index} className="video-item" style={{ marginBottom: '4px' }}>
           {/* Video preview */}
        <div style={{ marginBottom: '4px' }}>
          {video instanceof File ? (
            <video
              src={URL.createObjectURL(video)}
              controls
              width="320" height="180" 
              style={{ display: 'block', marginBottom: '4px' }}
            />
          ) : (
            <video
              src={video.url}
              controls
              width="320" height="180"
              style={{ display: 'block', marginBottom: '4px' }}
            />
          )}
        </div>
      {/* File name */}
       <div>{video.fileName || video.name || video.url}</div>

      {/* Separate delete button */}
       <div style={{ marginTop: '2px' }}>
        <button
          type="button"
          onClick={() => handleDeleteVideo(video, index)}
          style={{ cursor: 'pointer' }}
            className="delete-btn"
        >
          Delete
        </button>
      </div>
    </div>
  ))} 


</div>
</div>
</div>




{/* PDFs Upload */}
<div className="form-group">
  <label className="form-label">
    <FileText size={16} />
    PDFs
  </label>
  <input
    type="file"
    accept="application/pdf"
    multiple
    onChange={(e) => {
      const files = Array.from(e.target.files)
      setFormData(prev => ({
        ...prev,
        pdfs: [...prev.pdfs, ...files]
      }))
    }}
  />
  <div className="array-items">
{/* PDFs */}
<div className="pdf-list">
  {formData.pdfs.map((pdf, index) => (
    <div key={index} className="pdf-item" style={{ marginBottom: '4px' }}>
      {/* File name */}
      <div>{pdf.fileName || pdf.name || pdf.url}</div>

      {/* Separate delete button */}
      <div style={{ marginTop: '2px' }}>
        <button
          type="button"
          onClick={() => handleDeletePDF(pdf, index)}
          style={{ cursor: 'pointer' }}
            className="delete-btn"
        >
          Delete
        </button>
      </div>
    </div>
  ))}
</div>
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
                  onChange={(e) => {
                    const value = e.target.value
                    setNewSkill(value)

                    if (errors.skillsCovered) {
                      const trimmedValue = value.trim()
                      const skillPattern = /^[A-Za-z\s.+#&()\/,-]+$/

                      if (!trimmedValue || skillPattern.test(trimmedValue)) {
                        setErrors(prev => {
                          const newErrors = { ...prev }
                          delete newErrors.skillsCovered
                          return newErrors
                        })
                      }
                    }
                  }}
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
            {errors.skillsCovered && touchedFields.skillsCovered && <span className="error-text">{errors.skillsCovered}</span>}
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
                  onChange={(e) => {
                    setNewPrerequisite(e.target.value)
                    // Clear error when user starts typing
                    if (errors.prerequisites) {
                      setErrors(prev => {
                        const newErrors = { ...prev }
                        delete newErrors.prerequisites
                        return newErrors
                      })
                    }
                  }}
                  placeholder="Add a prerequisite"
                  maxLength={100}
                  className={`form-input ${errors.prerequisites ? 'error' : ''}`}
                  onKeyPress={(e) => e.key === 'Enter' && (e.preventDefault(), addPrerequisite())}
                />
                <button type="button" className="add-btn" onClick={addPrerequisite}>
                  Add
                </button>
              </div>
              {errors.prerequisites && touchedFields.prerequisites && (
                <span className="error-text" style={{ display: 'block', marginTop: '8px', marginBottom: '8px' }}>
                  <AlertCircle size={14} style={{ display: 'inline-block', marginRight: '4px', verticalAlign: 'middle' }} />
                  {errors.prerequisites}
                </span>
              )}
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
                  onChange={(e) => {
                    setNewObjective(e.target.value)
                    // Clear error when user starts typing
                    if (errors.objectives) {
                      setErrors(prev => {
                        const newErrors = { ...prev }
                        delete newErrors.objectives
                        return newErrors
                      })
                    }
                  }}
                  placeholder="Add a learning objective"
                  maxLength={200}
                  className={`form-input ${errors.objectives ? 'error' : ''}`}
                  onKeyPress={(e) => e.key === 'Enter' && (e.preventDefault(), addObjective())}
                />
                <button type="button" className="add-btn" onClick={addObjective}>
                  Add
                </button>
              </div>
              {errors.objectives && touchedFields.objectives && (
                <span className="error-text" style={{ display: 'block', marginTop: '8px', marginBottom: '8px' }}>
                  <AlertCircle size={14} style={{ display: 'inline-block', marginRight: '4px', verticalAlign: 'middle' }} />
                  {errors.objectives}
                </span>
              )}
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
                  <Loader2 size={16} />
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
