import Announcement from '../models/Announcement.js'
export const createAnnouncement = async (req, res) => {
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
    } = req.body;

    // Validate title - must have at least 3 words
    if (!title || !title.trim()) {
      return res.status(400).json({ success: false, message: 'Title is required' });
    }
    const titleTrimmed = title.trim();
    const wordCount = titleTrimmed.split(/\s+/).filter(word => word.length > 0).length;
    if (wordCount < 3) {
      return res.status(400).json({ 
        success: false, 
        message: `Title must have at least 3 words (currently ${wordCount} word${wordCount === 1 ? '' : 's'})` 
      });
    }
    if (titleTrimmed.length > 100) {
      return res.status(400).json({ success: false, message: 'Title cannot exceed 100 characters' });
    }

    let attachmentUrl = null;
    if (req.file && req.file.path) {
      attachmentUrl = req.file.path; // URL from Cloudinary upload
    }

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
    });

    // 🔔 Emit real-time notification via Socket.IO
    const io = req.app.get('io');

    if (audience === 'All') {
      io.emit('announcement:new', announcement);
    } else if (audience === 'Managers') {
      io.to('role:Manager').emit('announcement:new', announcement);
    } else if (audience === 'Employees') {
      io.to('role:Employee').emit('announcement:new', announcement);
    } else if (audience === 'Department' && department) {
      io.to(`dept:${department}`).emit('announcement:new', announcement);
    }

    res.status(201).json({
      success: true,
      message: 'Announcement created successfully',
      data: announcement,
    });
  } catch (error) {
    console.error('❌ Error creating announcement:', error);
    res.status(500).json({ success: false, message: 'Server Error', error });
  }
};

// ==========================
// 🟡 GET ANNOUNCEMENTS
// (Filter based on audience & expiry)
// ==========================
export const getAnnouncements = async (req, res) => {
  try {
    const { role, department } = req.user // Assuming authMiddleware adds these fields

    const now = new Date()

    // Filter expired announcements
    const filter = {
      $or: [
        { expiryDate: { $exists: false } },
        { expiryDate: { $gte: now } }, // not expired
      ],
    }

    // Role-based visibility
    filter.$and = [
      {
        $or: [
          { audience: 'All' },
          { audience: role === 'Manager' ? 'Managers' : null },
          { audience: role === 'Employee' ? 'Employees' : null },
          {
            $and: [
              { audience: 'Department' },
              { department: department || null },
            ],
          },
        ].filter(Boolean),
      },
    ]

    const announcements = await Announcement.find(filter)
      .populate('createdBy', 'firstName lastName email role')
      .sort({ publishDate: -1 })

    res.json({
      success: true,
      count: announcements.length,
      data: announcements,
    })
  } catch (error) {
    console.error('❌ Error fetching announcements:', error)
    res.status(500).json({ success: false, message: 'Server Error', error })
  }
}
