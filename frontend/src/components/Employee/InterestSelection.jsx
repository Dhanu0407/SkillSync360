import React, { useState, useEffect } from 'react'
import { Check, ArrowRight, Sparkles, Target, Code, Brain, Database, Briefcase, Coffee } from 'lucide-react'
import EmployeeProfileService from '../../services/EmployeeProfileService.js'
import Swal from 'sweetalert2'
import './InterestSelection.css'

const InterestSelection = ({ onComplete, user }) => {
  const [selectedInterests, setSelectedInterests] = useState([])
  const [loading, setLoading] = useState(false)
  const [saving, setSaving] = useState(false)

  // Predefined interest categories with icons and descriptions
  const interestCategories = [
    {
      id: 'web-development',
      name: 'Web Development',
      icon: Code,
      description: 'Building websites and web applications',
      color: '#14b8a6'
    },
    {
      id: 'ai-ml',
      name: 'AI & Machine Learning',
      icon: Brain,
      description: 'Artificial Intelligence and Data Science',
      color: '#0d9488'
    },
    {
      id: 'react-js',
      name: 'React JS',
      icon: Sparkles,
      description: 'Modern JavaScript library for UI',
      color: '#06b6d4'
    },
    {
      id: 'fullstack',
      name: 'Full Stack Development',
      icon: Database,
      description: 'End-to-end application development',
      color: '#10b981'
    },
    {
      id: 'project-management',
      name: 'Project Management',
      icon: Target,
      description: 'Leading and managing projects',
      color: '#f59e0b'
    },
    {
      id: 'python',
      name: 'Python',
      icon: Coffee,
      description: 'Versatile programming language',
      color: '#ef4444'
    },
    {
      id: 'java',
      name: 'Java',
      icon: Briefcase,
      description: 'Enterprise-level programming',
      color: '#84cc16'
    },
    {
      id: 'data-science',
      name: 'Data Science',
      icon: Brain,
      description: 'Analyzing and interpreting data',
      color: '#ec4899'
    },
    {
      id: 'cloud-computing',
      name: 'Cloud Computing',
      icon: Database,
      description: 'AWS, Azure, Google Cloud platforms',
      color: '#6366f1'
    },
    {
      id: 'mobile-development',
      name: 'Mobile Development',
      icon: Code,
      description: 'iOS and Android app development',
      color: '#0d9488'
    },
    {
      id: 'cybersecurity',
      name: 'Cybersecurity',
      icon: Target,
      description: 'Protecting systems and data',
      color: '#dc2626'
    },
    {
      id: 'devops',
      name: 'DevOps',
      icon: Briefcase,
      description: 'Development and operations integration',
      color: '#7c3aed'
    }
  ]

  useEffect(() => {
    // Load existing interests if any
    loadExistingInterests()
  }, [])

  const loadExistingInterests = async () => {
    try {
      setLoading(true)
      // This will be handled by the parent component
      // We'll get existing interests from props
    } catch (error) {
      console.error('Error loading existing interests:', error)
    } finally {
      setLoading(false)
    }
  }

  const toggleInterest = (interestId) => {
    setSelectedInterests(prev => {
      if (prev.includes(interestId)) {
        return prev.filter(id => id !== interestId)
      } else {
        return [...prev, interestId]
      }
    })
  }

  const handleSave = async () => {
    if (selectedInterests.length === 0) {
      Swal.fire({
        icon: 'warning',
        title: 'No Interests Selected',
        text: 'Please select at least one interest to continue.',
        confirmButtonColor: '#14b8a6'
      })
      return
    }

    try {
      setSaving(true)
      
      // Get interest names from selected IDs
      const interestNames = selectedInterests.map(id => {
        const category = interestCategories.find(cat => cat.id === id)
        return category ? category.name : id
      })

      console.log('Saving interests:', interestNames)

      // Use the EmployeeProfileService
      await EmployeeProfileService.saveEmployeeInterests(interestNames)
      
      console.log('Interests saved successfully')
      
      Swal.fire({
        icon: 'success',
        title: 'Interests Saved!',
        text: 'Your interests have been saved successfully.',
        confirmButtonColor: '#14b8a6',
        timer: 2000,
        showConfirmButton: false
      }).then(() => {
        onComplete(interestNames)
      })
    } catch (error) {
      console.error('Error saving interests:', error)
      console.error('Error details:', error.response?.data || error.message)
      
      Swal.fire({
        icon: 'error',
        title: 'Save Failed',
        text: `Failed to save interests: ${error.response?.data?.message || error.message}`,
        confirmButtonColor: '#14b8a6'
      })
    } finally {
      setSaving(false)
    }
  }

  const handleSkip = () => {
    onComplete([])
  }

  if (loading) {
    return (
      <div className="interest-selection-container">
        <div className="interest-loading">
          <div className="interest-spinner"></div>
          <p>Loading your interests...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="interest-selection-container">
      <div className="interest-header">
        <div className="interest-welcome">
          <h1>Welcome to SkillSync, {user?.firstName}! 👋</h1>
          <p>Let's personalize your experience by selecting your areas of interest.</p>
        </div>
        <div className="interest-progress">
          <div className="interest-progress-bar">
            <div 
              className="interest-progress-fill" 
              style={{ width: `${(selectedInterests.length / 3) * 100}%` }}
            ></div>
          </div>
          <span className="interest-progress-text">
            {selectedInterests.length} of 3+ selected
          </span>
        </div>
      </div>

      <div className="interest-content">
        <div className="interest-categories">
          <h2>What interests you most? (Select 3 or more)</h2>
          <div className="interest-grid">
            {interestCategories.map((category) => {
              const IconComponent = category.icon
              const isSelected = selectedInterests.includes(category.id)
              
              return (
                <div
                  key={category.id}
                  className={`interest-card ${isSelected ? 'selected' : ''}`}
                  onClick={() => toggleInterest(category.id)}
                  style={{ '--card-color': category.color }}
                >
                  <div className="interest-card-icon">
                    <IconComponent size={24} />
                  </div>
                  <div className="interest-card-content">
                    <h3>{category.name}</h3>
                    <p>{category.description}</p>
                  </div>
                  <div className="interest-card-check">
                    {isSelected && <Check size={20} />}
                  </div>
                </div>
              )
            })}
          </div>
        </div>

        <div className="interest-actions">
          <button 
            className="interest-skip-btn"
            onClick={handleSkip}
          >
            Skip for now
          </button>
          <button 
            className="interest-continue-btn"
            onClick={handleSave}
            disabled={selectedInterests.length < 3 || saving}
          >
            {saving ? (
              <>
                <div className="interest-spinner-small"></div>
                Saving...
              </>
            ) : (
              <>
                Continue to Dashboard
                <ArrowRight size={16} />
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  )
}

export default InterestSelection
