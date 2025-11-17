import Announcement from '../models/Announcement.js'

// 🟢 Get all announcements created by the logged-in admin
export const getAdminAnnouncements = async (req, res) => {
  try {
    const adminId = req.user._id
    const announcements = await Announcement.find({ createdBy: adminId })
      .sort({ createdAt: -1 })

    res.status(200).json({
      success: true,
      announcements,
    })
  } catch (error) {
    console.error('❌ Error fetching admin announcements:', error)
    res.status(500).json({ success: false, message: 'Server Error', error })
  }
}

// 🟢 Create announcement (reuses same logic, but ensures createdBy is admin)
export const createAdminAnnouncement = async (req, res) => {
  try {
    const {
      title,
      message,
      publishDate,
      expiryDate,
      category,
      audience,
      department,
      priority,
    } = req.body

    // Validate title - must have at least 3 words
    if (!title || !title.trim()) {
      return res.status(400).json({ success: false, message: 'Title is required' })
    }
    const titleTrimmed = title.trim()
    const wordCount = titleTrimmed.split(/\s+/).filter(word => word.length > 0).length
    if (wordCount < 3) {
      return res.status(400).json({ 
        success: false, 
        message: `Title must have at least 3 words (currently ${wordCount} word${wordCount === 1 ? '' : 's'})` 
      })
    }
    if (titleTrimmed.length > 100) {
      return res.status(400).json({ success: false, message: 'Title cannot exceed 100 characters' })
    }

    const attachmentUrl = req.file?.path || null

    const announcement = await Announcement.create({
      title: titleTrimmed,
      message,
      publishDate: publishDate || Date.now(),
      expiryDate,
      category: category || 'Other',
      audience,
      department: audience === 'Department' ? department : null,
      attachmentUrl,
      priority,
      createdBy: req.user._id,
    })

    res.status(201).json({
      success: true,
      message: 'Announcement created successfully',
      announcement,
    })
  } catch (error) {
    console.error('❌ Error creating admin announcement:', error)
    res.status(500).json({ success: false, message: 'Server Error', error })
  }
}

// 🟢 Update announcement
export const updateAdminAnnouncement = async (req, res) => {
  try {
    const { id } = req.params
    const updateData = req.body
    const updated = await Announcement.findByIdAndUpdate(id, updateData, { new: true })

    res.json({
      success: true,
      announcement: updated,
    })
  } catch (error) {
    console.error('❌ Error updating admin announcement:', error)
    res.status(500).json({ success: false, message: 'Server Error', error })
  }
}

// 🟢 Delete announcement
export const deleteAdminAnnouncement = async (req, res) => {
  try {
    const { id } = req.params
    await Announcement.findByIdAndDelete(id)
    res.json({ success: true, message: 'Announcement deleted successfully' })
  } catch (error) {
    console.error('❌ Error deleting admin announcement:', error)
    res.status(500).json({ success: false, message: 'Server Error', error })
  }
}
