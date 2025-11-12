// import React, { useState, useEffect } from 'react'
// import { Calendar, MapPin, Users, Target, FileText, Save, X } from 'lucide-react'
// import Swal from 'sweetalert2'
// import './ProjectModal.css'

// const ProjectModal = ({ project, onSave, onCancel, isViewMode = false }) => {
//   const [formData, setFormData] = useState({
//     title: '',
//     description: '',
//     department: '',
//     location: '',
//     availability: 'Onsite',
//     priority: 'Medium',
//     startDate: '',
//     endDate: '',
//     status: 'Draft',
//     rolesRequired: []
//   })
//   const [newRole, setNewRole] = useState({
//     role: '',
//     skills: '',
//     count: 1
//   })
//   const [loading, setLoading] = useState(false)

//   useEffect(() => {
//     if (project) {
//       setFormData({
//         title: project.title || '',
//         description: project.description || '',
//         department: project.department || '',
//         location: project.location || '',
//         availability: project.availability || 'Onsite',
//         priority: project.priority || 'Medium',
//         startDate: project.startDate ? new Date(project.startDate).toISOString().split('T')[0] : '',
//         endDate: project.endDate ? new Date(project.endDate).toISOString().split('T')[0] : '',
//         status: project.status || 'Draft',
//         rolesRequired: project.rolesRequired || []
//       })
//     }
//   }, [project])

//   const handleInputChange = (field, value) => {
//     setFormData(prev => ({
//       ...prev,
//       [field]: value
//     }))
//   }

//   const handleRoleAdd = () => {
//     if (newRole.role && newRole.skills && newRole.count > 0) {
//       const skillsArray = newRole.skills.split(',').map(skill => skill.trim()).filter(skill => skill)
//       setFormData(prev => ({
//         ...prev,
//         rolesRequired: [...prev.rolesRequired, {
//           role: newRole.role,
//           skills: skillsArray,
//           count: parseInt(newRole.count)
//         }]
//       }))
//       setNewRole({ role: '', skills: '', count: 1 })
//     }
//   }

//   const handleRoleRemove = (index) => {
//     setFormData(prev => ({
//       ...prev,
//       rolesRequired: prev.rolesRequired.filter((_, i) => i !== index)
//     }))
//   }

//   const handleSubmit = async (e) => {
//     e.preventDefault()
//     setLoading(true)
//     try {
//       await onSave(formData)
//     } catch (error) {
//       console.error('Error saving project:', error)
//     } finally {
//       setLoading(false)
//     }
//   }

//   return (
//     <div className="project-modal">
//       <form onSubmit={handleSubmit} className="project-form">
//         <div className="form-row">
//           <div className="form-group">
//             <label className="form-label">
//               <span className="label-text">Project Title</span>
//               <span className="required">*</span>
//             </label>
//             <input
//               type="text"
//               value={formData.title}
//               onChange={(e) => handleInputChange('title', e.target.value)}
//               required
//               placeholder="Enter project title"
//               className="form-input"
//               readOnly={isViewMode}
//             />
//           </div>

//           <div className="form-group">
//             <label className="form-label">
//               <span className="label-text">Department</span>
//               <span className="required">*</span>
//             </label>
//             <select
//               value={formData.department}
//               onChange={(e) => handleInputChange('department', e.target.value)}
//               className="form-select"
//               disabled={isViewMode}
//               required
//             >
//               <option value="">Select Department</option>
//               <option value="IT">IT</option>
//               <option value="HR">HR</option>
//               <option value="Finance">Finance</option>
//               <option value="Marketing">Marketing</option>
//               <option value="Sales">Sales</option>
//               <option value="Operations">Operations</option>
//               <option value="Engineering">Engineering</option>
//               <option value="Research & Development">Research & Development</option>
//               <option value="Customer Service">Customer Service</option>
//               <option value="Legal">Legal</option>
//             </select>
//           </div>
//         </div>

//         <div className="form-row">
//           <div className="form-group">
//             <label className="form-label">
//               <span className="label-text">Location</span>
//               <span className="required">*</span>
//             </label>
//             <input
//               type="text"
//               value={formData.location}
//               onChange={(e) => handleInputChange('location', e.target.value)}
//               required
//               placeholder="Enter location"
//               className="form-input"
//               readOnly={isViewMode}
//             />
//           </div>

//           <div className="form-group">
//             <label className="form-label">
//               <span className="label-text">Work Arrangement</span>
//             </label>
//             <select
//               value={formData.availability}
//               onChange={(e) => handleInputChange('availability', e.target.value)}
//               className="form-select"
//               disabled={isViewMode}
//             >
//               <option value="Onsite">Onsite</option>
//               <option value="Remote">Remote</option>
//               <option value="Hybrid">Hybrid</option>
//             </select>
//           </div>
//         </div>

//         <div className="form-group">
//           <label className="form-label">
//             <span className="label-text">Description</span>
//           </label>
//           <textarea
//             value={formData.description}
//             onChange={(e) => handleInputChange('description', e.target.value)}
//             placeholder="Enter project description"
//             rows={3}
//             className="form-textarea"
//             readOnly={isViewMode}
//           />
//         </div>

//         <div className="form-row">
//           <div className="form-group">
//             <label className="form-label">
//               <span className="label-text">Start Date</span>
//               <span className="required">*</span>
//             </label>
//             <input
//               type="date"
//               value={formData.startDate}
//               onChange={(e) => handleInputChange('startDate', e.target.value)}
//               required
//               className="form-input"
//               disabled={isViewMode}
//             />
//           </div>
          
//           <div className="form-group">
//             <label className="form-label">
//               <span className="label-text">End Date</span>
//               <span className="required">*</span>
//             </label>
//             <input
//               type="date"
//               value={formData.endDate}
//               onChange={(e) => handleInputChange('endDate', e.target.value)}
//               required
//               className="form-input"
//               disabled={isViewMode}
//             />
//           </div>
//         </div>

//         <div className="form-row">
//           <div className="form-group">
//             <label className="form-label">
//               <span className="label-text">Priority Level</span>
//             </label>
//             <select
//               value={formData.priority}
//               onChange={(e) => handleInputChange('priority', e.target.value)}
//               className="form-select"
//               disabled={isViewMode}
//             >
//               <option value="Low">Low</option>
//               <option value="Medium">Medium</option>
//               <option value="High">High</option>
//               <option value="Critical">Critical</option>
//             </select>
//           </div>
          
//           <div className="form-group">
//             <label className="form-label">
//               <span className="label-text">Project Status</span>
//             </label>
//             <select
//               value={formData.status}
//               onChange={async (e) => {
//                 const newStatus = e.target.value
//                 if (project && project.status !== newStatus) {
//                   // Show confirmation for status changes
//                   const statusMessages = {
//                     'Draft': 'Project will be saved as draft and not visible to employees',
//                     'Active': 'Project will be activated and visible to employees',
//                     'Completed': 'Project will be marked as completed',
//                     'On-Hold': 'Project will be put on hold'
//                   }
                  
//                   const result = await Swal.fire({
//                     title: 'Change Project Status',
//                     html: `${statusMessages[newStatus] || 'Change project status'}?<br><br><strong>Current:</strong> ${project.status}<br><strong>New:</strong> ${newStatus}`,
//                     icon: 'question',
//                     showCancelButton: true,
//                     confirmButtonColor: '#3b82f6',
//                     cancelButtonColor: '#6b7280',
//                     confirmButtonText: 'Yes, change it!',
//                     cancelButtonText: 'Cancel'
//                   })

//                   if (result.isConfirmed) {
//                     handleInputChange('status', newStatus)
//                   } else {
//                     // Reset to original value if cancelled
//                     e.target.value = formData.status
//                   }
//                 } else {
//                   handleInputChange('status', newStatus)
//                 }
//               }}
//               className="form-select"
//               disabled={isViewMode}
//             >
//               <option value="Draft">Draft</option>
//               <option value="Active">Active</option>
//               <option value="Completed">Completed</option>
//               <option value="On-Hold">On Hold</option>
//             </select>
//           </div>
//         </div>

//         <div className="form-section">
          
//           <div className="roles-container">
//             {formData.rolesRequired.map((role, index) => (
//               <div key={index} className="role-item">
//                 <div className="role-info">
//                   <div className="role-header">
//                     <span className="role-name">{role.role}</span>
//                     <span className="role-count">{role.count} position{role.count > 1 ? 's' : ''}</span>
//                   </div>
//                   <div className="role-skills">
//                     {role.skills.map((skill, skillIndex) => (
//                       <span key={skillIndex} className="skill-tag">{skill}</span>
//                     ))}
//                   </div>
//                 </div>
//                 <button
//                   type="button"
//                   className="remove-role-btn"
//                   onClick={() => handleRoleRemove(index)}
//                   title="Remove Role"
//                 >
//                   <X size={18} />
//                 </button>
//               </div>
//             ))}
//           </div>

//           {!isViewMode && (
//             <div className="add-role">
//               <div className="form-group">
//                 <label className="form-label">
//                   <span className="label-text">Role Title</span>
//                 </label>
//                 <input
//                   type="text"
//                   value={newRole.role}
//                   onChange={(e) => setNewRole(prev => ({ ...prev, role: e.target.value }))}
//                   placeholder="e.g., Frontend Developer"
//                   className="form-input"
//                 />
//               </div>
              
//               <div className="form-group">
//                 <label className="form-label">
//                   <span className="label-text">Skills (comma-separated)</span>
//                 </label>
//                 <input
//                   type="text"
//                   value={newRole.skills}
//                   onChange={(e) => setNewRole(prev => ({ ...prev, skills: e.target.value }))}
//                   placeholder="e.g., React, JavaScript, CSS"
//                   className="form-input"
//                 />
//               </div>
              
//               <div className="form-group">
//                 <label className="form-label">
//                   <span className="label-text">Number of Positions</span>
//                 </label>
//                 <input
//                   type="number"
//                   min="1"
//                   value={newRole.count}
//                   onChange={(e) => setNewRole(prev => ({ ...prev, count: parseInt(e.target.value) || 1 }))}
//                   className="form-input"
//                 />
//               </div>
              
//               <div className="form-group">
//                 <button
//                   type="button"
//                   className="add-role-btn"
//                   onClick={handleRoleAdd}
//                 >
//                   Add Role
//                 </button>
//               </div>
//             </div>
//           )}
//         </div>

//         {!isViewMode && (
//           <div className="form-actions">
//             <button
//               type="button"
//               className="cancel-btn"
//               onClick={onCancel}
//               disabled={loading}
//             >
//               <X size={16} />
//               Cancel
//             </button>
//             <button
//               type="submit"
//               className="save-btn"
//               disabled={loading}
//             >
//               <Save size={16} />
//               {loading ? 'Saving...' : (project ? 'Update Project' : 'Create Project')}
//             </button>
//           </div>
//         )}
        
//         {isViewMode && (
//           <div className="form-actions">
//             <button
//               type="button"
//               className="cancel-btn"
//               onClick={onCancel}
//             >
//               <X size={16} />
//               Close
//             </button>
//           </div>
//         )}
//       </form>
//     </div>
//   )
// }

// export default ProjectModal


import React, { useState, useEffect } from 'react'
import { Calendar, MapPin, Users, Target, FileText, Save, X } from 'lucide-react'
import Swal from 'sweetalert2'
import './ProjectModal.css'

const ProjectModal = ({ project, onSave, onCancel, isViewMode = false, onSwitchToEdit }) => {
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    department: '',
    location: '',
    availability: 'Onsite',
    priority: 'Medium',
    startDate: '',
    endDate: '',
    status: 'Draft',
    rolesRequired: []
  })
  const [newRole, setNewRole] = useState({
    role: '',
    skills: '',
    count: 1
  })
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    if (project) {
      setFormData({
        title: project.title || '',
        description: project.description || '',
        department: project.department || '',
        location: project.location || '',
        availability: project.availability || 'Onsite',
        priority: project.priority || 'Medium',
        startDate: project.startDate ? new Date(project.startDate).toISOString().split('T')[0] : '',
        endDate: project.endDate ? new Date(project.endDate).toISOString().split('T')[0] : '',
        status: project.status || 'Draft',
        rolesRequired: project.rolesRequired || []
      })
    }
  }, [project])

  const handleInputChange = (field, value) => {
    setFormData(prev => ({
      ...prev,
      [field]: value
    }))
  }

  const handleRoleAdd = () => {
    if (newRole.role && newRole.skills && newRole.count > 0) {
      const skillsArray = newRole.skills.split(',').map(skill => skill.trim()).filter(skill => skill)
      setFormData(prev => ({
        ...prev,
        rolesRequired: [...prev.rolesRequired, {
          role: newRole.role,
          skills: skillsArray,
          count: parseInt(newRole.count)
        }]
      }))
      setNewRole({ role: '', skills: '', count: 1 })
    }
  }

  const handleRoleRemove = (index) => {
    setFormData(prev => ({
      ...prev,
      rolesRequired: prev.rolesRequired.filter((_, i) => i !== index)
    }))
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setLoading(true)
    try {
      await onSave(formData)
    } catch (error) {
      console.error('Error saving project:', error)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="project-modal">
      <form onSubmit={handleSubmit} className="project-form">
        <div className="form-row">
          <div className="form-group">
            <label className="form-label">
              <span className="label-text">Project Title</span>
              <span className="required">*</span>
            </label>
            <input
              type="text"
              value={formData.title}
              onChange={(e) => handleInputChange('title', e.target.value)}
              required
              placeholder="Enter project title"
              className="form-input"
              readOnly={isViewMode}
            />
          </div>

         <div className="form-group">
  <label className="form-label">
    <span className="label-text">Department</span>
    <span className="required">*</span>
  </label>
  <select
    value={formData.department}
    onChange={(e) => handleInputChange('department', e.target.value)}
    className="form-select"
    disabled={isViewMode}
    required
  >
    <option value="">Select Department</option>
    <option value="Human Resources">Human Resources</option>
    <option value="Engineering">Engineering</option>
    <option value="Finance">Finance</option>
    <option value="Marketing">Marketing</option>
    <option value="Sales">Sales</option>
    <option value="Operations">Operations</option>
    <option value="Research & Development">Research & Development</option>
    <option value="Customer Support">Customer Support</option>
    <option value="Administration">Administration</option>
    <option value="Information Technology">Information Technology</option>
    <option value="Product Management">Product Management</option>
    <option value="Quality Assurance">Quality Assurance</option>
    <option value="Business Development">Business Development</option>
    <option value="Legal">Legal</option>
    <option value="Supply Chain">Supply Chain</option>
    <option value="Data Science">Data Science</option>
    <option value="Design">Design</option>
    <option value="Corporate Strategy">Corporate Strategy</option>
    <option value="Communications">Communications</option>
  </select>
</div>

        </div>

        <div className="form-row">
          <div className="form-group">
            <label className="form-label">
              <span className="label-text">Location</span>
              <span className="required">*</span>
            </label>
            {/* <input
              type="text"
              value={formData.location}
              onChange={(e) => handleInputChange('location', e.target.value)}
              required
              placeholder="Enter location"
              className="form-input"
              readOnly={isViewMode}
            /> */}
            <input
  type="text"
  value={formData.location}
  onChange={(e) => {
    const value = e.target.value;
    // Allow letters, numbers, spaces, commas, hyphens only
    const validValue = value.replace(/[^a-zA-Z0-9\s,-]/g, '');
    handleInputChange('location', validValue);
  }}
  required
  placeholder="Enter location (e.g., Mumbai, Pune)"
  className="form-input"
  readOnly={isViewMode}
/>

          </div>

          <div className="form-group">
            <label className="form-label">
              <span className="label-text">Work Arrangement</span>
            </label>
            <select
              value={formData.availability}
              onChange={(e) => handleInputChange('availability', e.target.value)}
              className="form-select"
              disabled={isViewMode}
            >
              <option value="Onsite">Onsite</option>
              <option value="Remote">Remote</option>
              <option value="Hybrid">Hybrid</option>
            </select>
          </div>
        </div>

        <div className="form-group">
          <label className="form-label">
            <span className="label-text">Description</span>
          </label>
          <textarea
            value={formData.description}
            onChange={(e) => handleInputChange('description', e.target.value)}
            placeholder="Enter project description"
            rows={3}
            className="form-textarea"
            readOnly={isViewMode}
          />
        </div>

        <div className="form-row">
          <div className="form-group">
            <label className="form-label">
              <span className="label-text">Start Date</span>
              <span className="required">*</span>
            </label>
            <input
              type="date"
              value={formData.startDate}
              onChange={(e) => handleInputChange('startDate', e.target.value)}
              required
              className="form-input"
              disabled={isViewMode}
            />
          </div>
          
          <div className="form-group">
            <label className="form-label">
              <span className="label-text">End Date</span>
              <span className="required">*</span>
            </label>
            <input
              type="date"
              value={formData.endDate}
              onChange={(e) => handleInputChange('endDate', e.target.value)}
              required
              className="form-input"
              disabled={isViewMode}
            />
          </div>
        </div>

        <div className="form-row">
          <div className="form-group">
            <label className="form-label">
              <span className="label-text">Priority Level</span>
            </label>
            <select
              value={formData.priority}
              onChange={(e) => handleInputChange('priority', e.target.value)}
              className="form-select"
              disabled={isViewMode}
            >
              <option value="Low">Low</option>
              <option value="Medium">Medium</option>
              <option value="High">High</option>
              <option value="Critical">Critical</option>
            </select>
          </div>
          
          <div className="form-group">
            <label className="form-label">
              <span className="label-text">Project Status</span>
            </label>
            <select
              value={formData.status}
              onChange={async (e) => {
                const newStatus = e.target.value
                if (project && project.status !== newStatus) {
                  // Show confirmation for status changes
                  const statusMessages = {
                    'Draft': 'Project will be saved as draft and not visible to employees',
                    'Active': 'Project will be activated and visible to employees',
                    'Completed': 'Project will be marked as completed',
                    'On-Hold': 'Project will be put on hold'
                  }
                  
                  const result = await Swal.fire({
                    title: 'Change Project Status',
                    html: `${statusMessages[newStatus] || 'Change project status'}?<br><br><strong>Current:</strong> ${project.status}<br><strong>New:</strong> ${newStatus}`,
                    icon: 'question',
                    showCancelButton: true,
                    confirmButtonColor: '#3b82f6',
                    cancelButtonColor: '#6b7280',
                    confirmButtonText: 'Yes, change it!',
                    cancelButtonText: 'Cancel'
                  })

                  if (result.isConfirmed) {
                    handleInputChange('status', newStatus)
                  } else {
                    // Reset to original value if cancelled
                    e.target.value = formData.status
                  }
                } else {
                  handleInputChange('status', newStatus)
                }
              }}
              className="form-select"
              disabled={isViewMode}
            >
              <option value="Draft">Draft</option>
              <option value="Active">Active</option>
              <option value="Completed">Completed</option>
              <option value="On-Hold">On Hold</option>
            </select>
          </div>
        </div>

        <div className="form-section">
          
          <div className="roles-container">
            {formData.rolesRequired.map((role, index) => (
              <div key={index} className="role-item">
                <div className="role-info">
                  <div className="role-header">
                    <span className="role-name">{role.role}</span>
                    <span className="role-count">{role.count} position{role.count > 1 ? 's' : ''}</span>
                  </div>
                  <div className="role-skills">
                    {role.skills.map((skill, skillIndex) => (
                      <span key={skillIndex} className="skill-tag">{skill}</span>
                    ))}
                  </div>
                </div>
                <button
                  type="button"
                  className="remove-role-btn"
                  onClick={() => handleRoleRemove(index)}
                  title="Remove Role"
                >
                  <X size={18} />
                </button>
              </div>
            ))}
          </div>

          {!isViewMode && (
            <div className="add-role">
              <div className="form-group">
                <label className="form-label">
                  <span className="label-text">Role Title</span>
                </label>
                <input
                  type="text"
                  value={newRole.role}
                  onChange={(e) => setNewRole(prev => ({ ...prev, role: e.target.value }))}
                  placeholder="e.g., Frontend Developer"
                  className="form-input"
                />
              </div>
              
              <div className="form-group">
                <label className="form-label">
                  <span className="label-text">Skills (comma-separated)</span>
                </label>
                <input
                  type="text"
                  value={newRole.skills}
                  onChange={(e) => setNewRole(prev => ({ ...prev, skills: e.target.value }))}
                  placeholder="e.g., React, JavaScript, CSS"
                  className="form-input"
                />
              </div>
              
              <div className="form-group">
                <label className="form-label">
                  <span className="label-text">Number of Positions</span>
                </label>
                <input
                  type="number"
                  min="1"
                  value={newRole.count}
                  onChange={(e) => setNewRole(prev => ({ ...prev, count: parseInt(e.target.value) || 1 }))}
                  className="form-input"
                />
              </div>
              
              <div className="form-group">
                <button
                  type="button"
                  className="add-role-btn"
                  onClick={handleRoleAdd}
                >
                  Add Role
                </button>
              </div>
            </div>
          )}
        </div>

        {!isViewMode && (
          <div className="form-actions">
            <button
              type="button"
              className="cancel-btn"
              onClick={onCancel}
              disabled={loading}
            >
              <X size={16} />
              Cancel
            </button>
            <button
              type="submit"
              className="save-btn"
              disabled={loading}
            >
              <Save size={16} />
              {loading ? 'Saving...' : (project ? 'Update Project' : 'Create Project')}
            </button>
          </div>
        )}
        
        {isViewMode && (
          <div className="form-actions view-mode">
            {onSwitchToEdit && (
              <button
                type="button"
                className="edit-btn"
                onClick={onSwitchToEdit}
              >
                Edit Project
              </button>
            )}
            <button
              type="button"
              className="cancel-btn"
              onClick={onCancel}
            >
              <X size={16} />
              Close
            </button>
          </div>
        )}
      </form>
    </div>
  )
}

export default ProjectModal  