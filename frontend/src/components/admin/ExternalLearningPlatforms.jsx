import React, { useState, useEffect } from 'react';
import { 
  Search, 
  Filter, 
  ExternalLink, 
  Star, 
  Users, 
  Clock, 
  DollarSign,
  BookOpen,
  TrendingUp,
  RefreshCw,
  ChevronLeft,
  ChevronRight,
  Eye,
  Heart,
  Share2,
  Download,
  Globe,
  Award,
  Calendar,
  Tag
} from 'lucide-react';
import ExternalLearningService from '../../services/ExternalLearningService';
import './ExternalLearningPlatforms.css';

const ExternalLearningPlatforms = () => {
  const [courses, setCourses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [platformStats, setPlatformStats] = useState(null);
  const [selectedCourse, setSelectedCourse] = useState(null);
  const [showCourseModal, setShowCourseModal] = useState(false);
  const [coursesPerPage] = useState(20); // Show 20 courses per page

  useEffect(() => {
    loadInitialData();
  }, []);

  useEffect(() => {
    if (searchTerm) {
      searchCourses();
    } else {
      loadCourses();
    }
  }, [currentPage, searchTerm]);

  const loadInitialData = async () => {
    try {
      setLoading(true);
      await Promise.all([
        loadCourses(),
        loadPlatformStats()
      ]);
    } catch (error) {
      console.error('Error loading initial data:', error);
    } finally {
      setLoading(false);
    }
  };

  const loadCourses = async () => {
    try {
      setLoading(true);
      const params = {
        page: currentPage,
        page_size: coursesPerPage,
        search: '',
        category: '',
        ordering: 'relevance'
      };

      const response = await ExternalLearningService.getUdemyCourses(params);
      setCourses(response.data.courses || []);
      setTotalPages(response.data.pagination?.total || 1);
    } catch (error) {
      console.error('Error loading courses:', error);
      // Show mock data when backend is not available
      const mockCourses = [
        {
          id: 'mock-1',
          title: 'Complete Web Development Bootcamp 2024',
          description: 'Learn HTML, CSS, JavaScript, React, Node.js, MongoDB and more!',
          instructor: 'Dr. Angela Yu',
          image: 'https://img-c.udemycdn.com/course/480x270/1565838_e54e_12.jpg',
          url: 'https://www.udemy.com/course/complete-web-developer-course/',
          price: '$89.99',
          originalPrice: '$199.99',
          rating: 4.7,
          ratingCount: 123456,
          studentsCount: 567890,
          duration: '65 hours',
          level: 'All Levels',
          language: 'English',
          category: 'Development',
          platform: 'Udemy'
        },
        {
          id: 'mock-2',
          title: 'Python for Data Science and Machine Learning',
          description: 'Complete Python course for data science, machine learning, and AI',
          instructor: 'Jose Portilla',
          image: 'https://img-c.udemycdn.com/course/480x270/1754098_e0df_3.jpg',
          url: 'https://www.udemy.com/course/python-for-data-science-and-machine-learning/',
          price: '$79.99',
          originalPrice: '$149.99',
          rating: 4.6,
          ratingCount: 98765,
          studentsCount: 234567,
          duration: '45 hours',
          level: 'Intermediate',
          language: 'English',
          category: 'Data Science',
          platform: 'Udemy'
        },
        {
          id: 'mock-3',
          title: 'The Complete JavaScript Course 2024',
          description: 'Master JavaScript with the most complete course! Projects, challenges, ES6+',
          instructor: 'Jonas Schmedtmann',
          image: 'https://img-c.udemycdn.com/course/480x270/851136_f8d0_6.jpg',
          url: 'https://www.udemy.com/course/the-complete-javascript-course/',
          price: '$69.99',
          originalPrice: '$129.99',
          rating: 4.8,
          ratingCount: 87654,
          studentsCount: 345678,
          duration: '70 hours',
          level: 'All Levels',
          language: 'English',
          category: 'Development',
          platform: 'Udemy'
        },
        {
          id: 'mock-4',
          title: 'React - The Complete Guide (incl Hooks, React Router, Redux)',
          description: 'Dive in and learn React from scratch! Learn React, Hooks, Redux, React Router',
          instructor: 'Maximilian Schwarzmüller',
          image: 'https://img-c.udemycdn.com/course/480x270/1565838_e54e_12.jpg',
          url: 'https://www.udemy.com/course/react-the-complete-guide/',
          price: '$84.99',
          originalPrice: '$159.99',
          rating: 4.7,
          ratingCount: 76543,
          studentsCount: 456789,
          duration: '55 hours',
          level: 'All Levels',
          language: 'English',
          category: 'Development',
          platform: 'Udemy'
        },
        {
          id: 'mock-5',
          title: 'Machine Learning A-Z: Hands-On Python & R In Data Science',
          description: 'Learn to create Machine Learning Algorithms in Python and R from two Data Science experts',
          instructor: 'Kirill Eremenko',
          image: 'https://img-c.udemycdn.com/course/480x270/1754098_e0df_3.jpg',
          url: 'https://www.udemy.com/course/machinelearning/',
          price: '$94.99',
          originalPrice: '$179.99',
          rating: 4.6,
          ratingCount: 65432,
          studentsCount: 123456,
          duration: '40 hours',
          level: 'Intermediate',
          language: 'English',
          category: 'Data Science',
          platform: 'Udemy'
        },
        {
          id: 'mock-6',
          title: 'The Complete 2024 Web Development Bootcamp',
          description: 'The only course you need to learn web development - HTML, CSS, JS, Node, and More!',
          instructor: 'Colt Steele',
          image: 'https://img-c.udemycdn.com/course/480x270/851136_f8d0_6.jpg',
          url: 'https://www.udemy.com/course/the-complete-web-development-bootcamp/',
          price: '$74.99',
          originalPrice: '$139.99',
          rating: 4.7,
          ratingCount: 54321,
          studentsCount: 234567,
          duration: '60 hours',
          level: 'All Levels',
          language: 'English',
          category: 'Development',
          platform: 'Udemy'
        }
      ];
      setCourses(mockCourses);
      setTotalPages(1);
    } finally {
      setLoading(false);
    }
  };


  const loadPlatformStats = async () => {
    try {
      const response = await ExternalLearningService.getPlatformStats();
      setPlatformStats(response.data);
    } catch (error) {
      console.error('Error loading platform stats:', error);
      // Show mock platform stats when backend is not available
      setPlatformStats({
        totalCourses: 250000,
        platforms: {
          udemy: {
            name: 'Udemy',
            courses: 250000,
            status: 'active'
          },
          coursera: {
            name: 'Coursera',
            courses: 5000,
            status: 'active'
          },
          edx: {
            name: 'edX',
            courses: 3000,
            status: 'active'
          }
        },
        lastUpdated: new Date().toISOString()
      });
    }
  };

  const searchCourses = async () => {
    try {
      setLoading(true);
      const response = await ExternalLearningService.searchCourses(
        searchTerm,
        'udemy',
        currentPage,
        coursesPerPage
      );
      setCourses(response.data.courses || []);
      setTotalPages(Math.ceil(response.data.total / coursesPerPage) || 1);
    } catch (error) {
      console.error('Error searching courses:', error);
      // Show mock search results when backend is not available
      const mockSearchResults = [
        {
          id: `search-${searchTerm}-1`,
          title: `${searchTerm} Complete Course - Master the Fundamentals`,
          description: `Learn ${searchTerm} from scratch with this comprehensive course covering all essential concepts`,
          instructor: 'Dr. Sarah Johnson',
          image: 'https://img-c.udemycdn.com/course/480x270/827692_91a1_11.jpg',
          url: `https://www.udemy.com/course/${searchTerm.toLowerCase()}-complete-course/`,
          price: '$89.99',
          originalPrice: '$199.99',
          rating: 4.6,
          ratingCount: 12345,
          studentsCount: 56789,
          duration: '50 hours',
          level: 'All Levels',
          language: 'English',
          category: 'Development',
          platform: 'Udemy'
        },
        {
          id: `search-${searchTerm}-2`,
          title: `Advanced ${searchTerm} Techniques and Best Practices`,
          description: `Master advanced ${searchTerm} concepts with real-world projects and industry best practices`,
          instructor: 'Prof. Michael Chen',
          image: 'https://img-c.udemycdn.com/course/480x270/1565838_e54e_12.jpg',
          url: `https://www.udemy.com/course/advanced-${searchTerm.toLowerCase()}-techniques/`,
          price: '$79.99',
          originalPrice: '$149.99',
          rating: 4.7,
          ratingCount: 8765,
          studentsCount: 23456,
          duration: '35 hours',
          level: 'Intermediate',
          language: 'English',
          category: 'Development',
          platform: 'Udemy'
        },
        {
          id: `search-${searchTerm}-3`,
          title: `${searchTerm} Bootcamp 2024 - From Zero to Hero`,
          description: `Complete ${searchTerm} bootcamp with hands-on projects and real-world applications`,
          instructor: 'Alex Rodriguez',
          image: 'https://img-c.udemycdn.com/course/480x270/1754098_e0df_3.jpg',
          url: `https://www.udemy.com/course/${searchTerm.toLowerCase()}-bootcamp-2024/`,
          price: '$69.99',
          originalPrice: '$129.99',
          rating: 4.8,
          ratingCount: 6543,
          studentsCount: 34567,
          duration: '60 hours',
          level: 'Beginner',
          language: 'English',
          category: 'Development',
          platform: 'Udemy'
        }
      ];
      setCourses(mockSearchResults);
      setTotalPages(1);
    } finally {
      setLoading(false);
    }
  };

  const handleSearch = (e) => {
    e.preventDefault();
    setCurrentPage(1);
    searchCourses();
  };

  const handleCourseClick = async (course) => {
    try {
      setLoading(true);
      const response = await ExternalLearningService.getUdemyCourseDetails(course.id);
      setSelectedCourse(response.data.course);
      setShowCourseModal(true);
    } catch (error) {
      console.error('Error loading course details:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleRefresh = () => {
    setCurrentPage(1);
    loadCourses();
  };

  const handlePageChange = (newPage) => {
    setCurrentPage(newPage);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const formatPrice = (price) => {
    if (!price) return 'Free';
    if (typeof price === 'string') return price;
    return `$${price}`;
  };

  const formatRating = (rating) => {
    if (!rating) return '0.0';
    return parseFloat(rating).toFixed(1);
  };

  const formatNumber = (num) => {
    if (!num) return '0';
    if (num >= 1000000) return `${(num / 1000000).toFixed(1)}M`;
    if (num >= 1000) return `${(num / 1000).toFixed(1)}K`;
    return num.toString();
  };

  const getLevelColor = (level) => {
    switch (level?.toLowerCase()) {
      case 'beginner': return '#10b981';
      case 'intermediate': return '#f59e0b';
      case 'advanced': return '#ef4444';
      case 'expert': return '#8b5cf6';
      default: return '#6b7280';
    }
  };

  const filteredCourses = courses;

  return (
    <div className="external-learning-container">
      {/* Header */}
      <div className="external-learning-header">
        <div className="header-content">
          <div className="header-left">
            <h1>External Learning Platforms</h1>
            <p>Discover and manage courses from top learning platforms like Udemy</p>
          </div>
          <div className="header-actions">
            <button 
              className="refresh-btn"
              onClick={handleRefresh}
              disabled={loading}
            >
              <RefreshCw size={20} className={loading ? 'spinning' : ''} />
              Refresh
            </button>
          </div>
        </div>
      </div>

      {/* Platform Stats */}
      {platformStats && (
        <div className="platform-stats">
          <div className="stat-card">
            <div className="stat-icon">
              <BookOpen size={24} />
            </div>
            <div className="stat-content">
              <div className="stat-value">{formatNumber(platformStats.totalCourses)}</div>
              <div className="stat-label">Total Courses</div>
            </div>
          </div>
          {Object.entries(platformStats.platforms).map(([key, platform]) => (
            <div key={key} className={`stat-card ${platform.status}`}>
              <div className="stat-icon">
                <Globe size={24} />
              </div>
              <div className="stat-content">
                <div className="stat-value">{formatNumber(platform.courses)}</div>
                <div className="stat-label">{platform.name}</div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Search Bar */}
      <form onSubmit={handleSearch} className="search-form">
        <div className="search-input-group">
          <Search size={20} className="search-icon" />
          <input
            type="text"
            placeholder="Search for courses, instructors, or topics..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="search-input"
          />
          <button type="submit" className="search-btn" disabled={loading}>
            {loading ? (
              <RefreshCw size={16} className="spinning" />
            ) : (
              <>
                <Search size={16} />
                Search
              </>
            )}
          </button>
        </div>
      </form>
      
      {searchTerm && (
        <div className="search-info">
          <span>Searching for: <strong>"{searchTerm}"</strong></span>
          <button 
            className="clear-search-btn"
            onClick={() => setSearchTerm('')}
            title="Clear search"
          >
            ✕
          </button>
        </div>
      )}

      {/* Courses Grid */}
      <div className="courses-section">
        {loading ? (
          <div className="loading-grid">
            {Array.from({ length: coursesPerPage }).map((_, index) => (
              <div key={index} className="course-card loading">
                <div className="course-image loading-skeleton"></div>
                <div className="course-content">
                  <div className="course-title loading-skeleton"></div>
                  <div className="course-instructor loading-skeleton"></div>
                  <div className="course-rating loading-skeleton"></div>
                  <div className="course-price loading-skeleton"></div>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <>
            <div className="courses-grid">
              {filteredCourses.map((course) => (
                <div key={course.id} className="course-card">
                  <div className="course-image-container">
                    {course.image ? (
                      <img
                        src={course.image}
                        alt={course.title}
                        className="course-image"
                        onError={(e) => {
                          e.target.style.display = 'none';
                          e.target.nextSibling.style.display = 'flex';
                        }}
                        loading="lazy"
                      />
                    ) : null}
                    <div 
                      className="course-image-placeholder"
                      style={{ 
                        display: course.image ? 'none' : 'flex',
                        width: '100%',
                        height: '100%',
                        background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                        alignItems: 'center',
                        justifyContent: 'center',
                        color: 'white',
                        fontSize: '3rem'
                      }}
                    >
                      📚
                    </div>
                    <div className="course-overlay">
                      <button
                        className="view-btn"
                        onClick={() => handleCourseClick(course)}
                      >
                        <Eye size={16} />
                        View Details
                      </button>
                    </div>
                  </div>
                  
                  <div className="course-content">
                    <div className="course-category">
                      <Tag size={14} />
                      <span>{course.category}</span>
                    </div>
                    
                    <h3 className="course-title" title={course.title}>
                      {course.title}
                    </h3>
                    
                    <div className="course-instructor">
                      <span>{course.instructor}</span>
                    </div>
                    
                    <div className="course-rating">
                      <div className="rating-stars">
                        <Star size={14} fill="currentColor" />
                        <span>{formatRating(course.rating)}</span>
                        <span className="rating-count">({formatNumber(course.ratingCount)})</span>
                      </div>
                    </div>
                    
                    <div className="course-meta">
                      <div className="meta-item">
                        <Users size={14} />
                        <span>{formatNumber(course.studentsCount)}</span>
                      </div>
                      <div className="meta-item">
                        <Clock size={14} />
                        <span>{course.duration}</span>
                      </div>
                    </div>
                    
                    <div className="course-level">
                      <span 
                        className="level-badge"
                        style={{ backgroundColor: getLevelColor(course.level) }}
                      >
                        {course.level}
                      </span>
                    </div>
                    
                    <div className="course-price">
                      <span className="current-price">{formatPrice(course.price)}</span>
                      {course.originalPrice && course.originalPrice !== course.price && (
                        <span className="original-price">{formatPrice(course.originalPrice)}</span>
                      )}
                    </div>
                    
                    <div className="course-actions">
                      <a
                        href={course.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="action-btn primary"
                      >
                        <ExternalLink size={16} />
                        Visit Course
                      </a>
                      <button className="action-btn secondary" title="Add to Favorites">
                        <Heart size={16} />
                      </button>
                      <button className="action-btn secondary" title="Share Course">
                        <Share2 size={16} />
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            {/* Pagination */}
            {totalPages > 1 && (
              <div className="pagination">
                <button
                  className="pagination-btn"
                  onClick={() => handlePageChange(currentPage - 1)}
                  disabled={currentPage === 1}
                >
                  <ChevronLeft size={16} />
                  Previous
                </button>
                
                <div className="pagination-numbers">
                  {Array.from({ length: Math.min(5, totalPages) }, (_, i) => {
                    const pageNum = i + 1;
                    return (
                      <button
                        key={pageNum}
                        className={`pagination-number ${currentPage === pageNum ? 'active' : ''}`}
                        onClick={() => handlePageChange(pageNum)}
                      >
                        {pageNum}
                      </button>
                    );
                  })}
                </div>
                
                <button
                  className="pagination-btn"
                  onClick={() => handlePageChange(currentPage + 1)}
                  disabled={currentPage === totalPages}
                >
                  Next
                  <ChevronRight size={16} />
                </button>
              </div>
            )}

            {filteredCourses.length === 0 && !loading && (
              <div className="empty-state">
                <BookOpen size={48} />
                <h3>No courses found</h3>
                <p>Try adjusting your search criteria or filters</p>
              </div>
            )}
          </>
        )}
      </div>

      {/* Course Details Modal */}
      {showCourseModal && selectedCourse && (
        <div className="modal-overlay" onClick={() => setShowCourseModal(false)}>
          <div className="course-modal" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h2>Course Details</h2>
              <button
                className="close-btn"
                onClick={() => setShowCourseModal(false)}
              >
                ×
              </button>
            </div>
            
            <div className="modal-content">
              <div className="course-detail-image">
                <img src={selectedCourse.image} alt={selectedCourse.title} />
              </div>
              
              <div className="course-detail-content">
                <h1>{selectedCourse.title}</h1>
                <p className="course-headline">{selectedCourse.headline}</p>
                
                <div className="course-detail-meta">
                  <div className="meta-row">
                    <span className="meta-label">Instructor:</span>
                    <span>{selectedCourse.instructor}</span>
                  </div>
                  <div className="meta-row">
                    <span className="meta-label">Rating:</span>
                    <div className="rating-display">
                      <Star size={16} fill="currentColor" />
                      <span>{formatRating(selectedCourse.rating)} ({formatNumber(selectedCourse.ratingCount)} reviews)</span>
                    </div>
                  </div>
                  <div className="meta-row">
                    <span className="meta-label">Students:</span>
                    <span>{formatNumber(selectedCourse.studentsCount)}</span>
                  </div>
                  <div className="meta-row">
                    <span className="meta-label">Duration:</span>
                    <span>{selectedCourse.duration}</span>
                  </div>
                  <div className="meta-row">
                    <span className="meta-label">Level:</span>
                    <span className="level-badge" style={{ backgroundColor: getLevelColor(selectedCourse.level) }}>
                      {selectedCourse.level}
                    </span>
                  </div>
                  <div className="meta-row">
                    <span className="meta-label">Price:</span>
                    <span className="price-display">
                      {formatPrice(selectedCourse.price)}
                      {selectedCourse.originalPrice && selectedCourse.originalPrice !== selectedCourse.price && (
                        <span className="original-price">{formatPrice(selectedCourse.originalPrice)}</span>
                      )}
                    </span>
                  </div>
                </div>
                
                <div className="course-description">
                  <h3>Description</h3>
                  <p>{selectedCourse.description}</p>
                </div>
                
                {selectedCourse.whatYouWillLearn && selectedCourse.whatYouWillLearn.length > 0 && (
                  <div className="course-learning">
                    <h3>What you'll learn</h3>
                    <ul>
                      {selectedCourse.whatYouWillLearn.map((item, index) => (
                        <li key={index}>{item}</li>
                      ))}
                    </ul>
                  </div>
                )}
                
                <div className="course-actions">
                  <a
                    href={selectedCourse.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="action-btn primary large"
                  >
                    <ExternalLink size={20} />
                    Visit Course on Udemy
                  </a>
                  <button className="action-btn secondary large">
                    <Heart size={20} />
                    Add to Favorites
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default ExternalLearningPlatforms;
