import React, { useState, useEffect, useRef } from 'react'
import {
  X,
  Play,
  Pause,
  RotateCcw,
  CheckCircle,
  Clock,
  Star,
  Award,
  BookOpen,
  Download,
  Share2,
  Volume2,
  VolumeX,
  Maximize2,
  Settings
} from 'lucide-react'
import Swal from 'sweetalert2'
import './CourseModal.css'

const CourseModal = ({ 
  course, 
  onClose, 
  onUpdateProgress, 
  onUpdateStatus, 
  userId, 
  learningPath 
}) => {
  const [isPlaying, setIsPlaying] = useState(false)
  const [currentTime, setCurrentTime] = useState(0)
  const [duration, setDuration] = useState(0)
  const [volume, setVolume] = useState(1)
  const [isMuted, setIsMuted] = useState(false)
  const [isFullscreen, setIsFullscreen] = useState(false)
  const [showSettings, setShowSettings] = useState(false)
  const [playbackSpeed, setPlaybackSpeed] = useState(1)
  const [watchedDuration, setWatchedDuration] = useState(0)
  
  const videoRef = useRef(null)
  const progressIntervalRef = useRef(null)

  // Check if course is in learning path
  const courseInPath = learningPath?.courses?.find(c => c.course._id === course._id)
  const courseProgress = courseInPath?.progress || 0
  const courseStatus = courseInPath?.status || 'not started'

  useEffect(() => {
    if (courseInPath) {
      setWatchedDuration(courseInPath.watchedDuration || 0)
    }
  }, [courseInPath])

  useEffect(() => {
    // Start progress tracking when video is playing
    if (isPlaying) {
      progressIntervalRef.current = setInterval(() => {
        if (videoRef.current) {
          const currentTime = videoRef.current.currentTime
          setCurrentTime(currentTime)
          setWatchedDuration(currentTime)
          
          // Update progress every 5 seconds
          if (Math.floor(currentTime) % 5 === 0) {
            onUpdateProgress(course._id, currentTime)
          }
        }
      }, 1000)
    } else {
      if (progressIntervalRef.current) {
        clearInterval(progressIntervalRef.current)
      }
    }

    return () => {
      if (progressIntervalRef.current) {
        clearInterval(progressIntervalRef.current)
      }
    }
  }, [isPlaying, course._id, onUpdateProgress])

  const handlePlayPause = () => {
    if (videoRef.current) {
      if (isPlaying) {
        videoRef.current.pause()
      } else {
        videoRef.current.play()
      }
      setIsPlaying(!isPlaying)
    }
  }

  const handleSeek = (e) => {
    if (videoRef.current) {
      const rect = e.currentTarget.getBoundingClientRect()
      const clickX = e.clientX - rect.left
      const newTime = (clickX / rect.width) * duration
      videoRef.current.currentTime = newTime
      setCurrentTime(newTime)
    }
  }

  const handleVolumeChange = (e) => {
    const newVolume = parseFloat(e.target.value)
    setVolume(newVolume)
    if (videoRef.current) {
      videoRef.current.volume = newVolume
    }
    setIsMuted(newVolume === 0)
  }

  const handleMuteToggle = () => {
    if (videoRef.current) {
      if (isMuted) {
        videoRef.current.volume = volume
        setIsMuted(false)
      } else {
        videoRef.current.volume = 0
        setIsMuted(true)
      }
    }
  }

  const handleSpeedChange = (speed) => {
    setPlaybackSpeed(speed)
    if (videoRef.current) {
      videoRef.current.playbackRate = speed
    }
  }

  const handleRestart = () => {
    if (videoRef.current) {
      videoRef.current.currentTime = 0
      setCurrentTime(0)
      setWatchedDuration(0)
    }
  }

  const handleMarkComplete = async () => {
    try {
      await onUpdateStatus(course._id, 'completed')
      setIsPlaying(false)
      if (videoRef.current) {
        videoRef.current.pause()
      }
    } catch (error) {
      console.error('Error marking course as complete:', error)
    }
  }

  const handleStartCourse = async () => {
    try {
      await onUpdateStatus(course._id, 'in progress')
    } catch (error) {
      console.error('Error starting course:', error)
    }
  }

  const formatTime = (time) => {
    const minutes = Math.floor(time / 60)
    const seconds = Math.floor(time % 60)
    return `${minutes}:${seconds.toString().padStart(2, '0')}`
  }

  const getVideoResource = () => {
    return course.resources?.find(r => r.type === 'video')
  }

  const videoResource = getVideoResource()

  return (
    <div className="course-modal-overlay" onClick={onClose}>
      <div className="course-modal" onClick={(e) => e.stopPropagation()}>
        {/* Header */}
        <div className="course-modal-header">
          <div className="course-info">
            <h2>{course.title}</h2>
            <div className="course-meta">
              <span className="course-category">{course.category}</span>
              <span className="course-level">{course.level}</span>
              <span className="course-duration">{course.durationHours}h</span>
            </div>
          </div>
          <div className="course-actions">
            <button className="btn-icon" onClick={() => setShowSettings(!showSettings)}>
              <Settings size={20} />
            </button>
            <button className="btn-icon" onClick={onClose}>
              <X size={20} />
            </button>
          </div>
        </div>

        {/* Video Player */}
        <div className="course-video-container">
          {videoResource ? (
            <div className="video-player">
              <video
                ref={videoRef}
                src={videoResource.url}
                onLoadedMetadata={() => {
                  setDuration(videoRef.current.duration)
                }}
                onTimeUpdate={() => {
                  setCurrentTime(videoRef.current.currentTime)
                }}
                onEnded={() => {
                  setIsPlaying(false)
                  handleMarkComplete()
                }}
                className="course-video"
              />
              
              {/* Video Controls Overlay */}
              <div className="video-controls-overlay">
                <div className="video-progress" onClick={handleSeek}>
                  <div 
                    className="video-progress-bar"
                    style={{ width: `${(currentTime / duration) * 100}%` }}
                  ></div>
                </div>
                
                <div className="video-controls">
                  <div className="video-controls-left">
                    <button 
                      className="video-control-btn"
                      onClick={handlePlayPause}
                    >
                      {isPlaying ? <Pause size={24} /> : <Play size={24} />}
                    </button>
                    
                    <button 
                      className="video-control-btn"
                      onClick={handleRestart}
                    >
                      <RotateCcw size={20} />
                    </button>
                    
                    <div className="time-display">
                      {formatTime(currentTime)} / {formatTime(duration)}
                    </div>
                  </div>
                  
                  <div className="video-controls-right">
                    <button 
                      className="video-control-btn"
                      onClick={handleMuteToggle}
                    >
                      {isMuted ? <VolumeX size={20} /> : <Volume2 size={20} />}
                    </button>
                    
                    <input
                      type="range"
                      min="0"
                      max="1"
                      step="0.1"
                      value={isMuted ? 0 : volume}
                      onChange={handleVolumeChange}
                      className="volume-slider"
                    />
                    
                    <button 
                      className="video-control-btn"
                      onClick={() => setIsFullscreen(!isFullscreen)}
                    >
                      <Maximize2 size={20} />
                    </button>
                  </div>
                </div>
              </div>
            </div>
          ) : (
            <div className="no-video">
              <BookOpen size={48} />
              <h3>Video Not Available</h3>
              <p>This course doesn't have a video resource yet.</p>
            </div>
          )}
        </div>

        {/* Course Content */}
        <div className="course-content">
          <div className="course-description">
            <h3>About This Course</h3>
            <p>{course.description}</p>
          </div>

          {/* Progress Section */}
          {courseInPath && (
            <div className="course-progress-section">
              <h3>Your Progress</h3>
              <div className="progress-info">
                <div className="progress-bar">
                  <div 
                    className="progress-fill"
                    style={{ width: `${courseProgress}%` }}
                  ></div>
                </div>
                <span className="progress-text">{Math.round(courseProgress)}% Complete</span>
              </div>
              
              <div className="progress-actions">
                {courseStatus === 'not started' && (
                  <button 
                    className="btn-primary"
                    onClick={handleStartCourse}
                  >
                    <Play size={16} />
                    Start Course
                  </button>
                )}
                
                {courseStatus === 'in progress' && (
                  <button 
                    className="btn-success"
                    onClick={handleMarkComplete}
                  >
                    <CheckCircle size={16} />
                    Mark as Complete
                  </button>
                )}
                
                {courseStatus === 'completed' && (
                  <div className="course-completed">
                    <CheckCircle size={20} />
                    <span>Course Completed!</span>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* Course Resources */}
          {course.resources && course.resources.length > 0 && (
            <div className="course-resources">
              <h3>Course Resources</h3>
              <div className="resources-list">
                {course.resources.map((resource, index) => (
                  <div key={index} className="resource-item">
                    <div className="resource-icon">
                      {resource.type === 'video' ? <Play size={16} /> : <Download size={16} />}
                    </div>
                    <div className="resource-info">
                      <span className="resource-name">{resource.name}</span>
                      <span className="resource-type">{resource.type}</span>
                    </div>
                    <button className="btn-secondary">
                      <Download size={16} />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Settings Panel */}
        {showSettings && (
          <div className="course-settings">
            <h4>Playback Settings</h4>
            <div className="settings-group">
              <label>Playback Speed</label>
              <div className="speed-buttons">
                {[0.5, 0.75, 1, 1.25, 1.5, 2].map(speed => (
                  <button
                    key={speed}
                    className={`speed-btn ${playbackSpeed === speed ? 'active' : ''}`}
                    onClick={() => handleSpeedChange(speed)}
                  >
                    {speed}x
                  </button>
                ))}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}

export default CourseModal
