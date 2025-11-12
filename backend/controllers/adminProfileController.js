const User = require('../models/User');

const sanitizeString = (value) => typeof value === 'string' ? value.trim() : value;

// ----------------------
// GET ADMIN PROFILE
// ----------------------
// const getMyAdminProfile = async (req, res) => {
//   try {
//     const user = await User.findById(req.user._id).select('-password');
//     if (!user) return res.status(404).json({ message: 'User not found' });

//     // Auto-set default company name for Admins if missing
//     if (user.role === 'Admin' && (!user.companyName || user.companyName.trim() === '')) {
//       user.companyName = 'Default Admin Company'; // set your default name here
//       await user.save();
//     }

//     const profile = user.toObject();
//     // For admins, return _id as adminId
//     if (!profile.adminId) profile.adminId = profile._id;

//     return res.json(profile);
//   } catch (error) {
//     return res.status(500).json({ message: 'Error fetching profile', error: error.message });
//   }
// };

// ----------------------
// GET ADMIN PROFILE — WITH LOGS
// ----------------------
const getMyAdminProfile = async (req, res) => {
  try {
    console.log('\n🟢 [GET /admin/profile] Request received');
    console.log('➡️ Authenticated user ID:', req.user?._id);

    const user = await User.findById(req.user._id).select('-password');

    if (!user) {
      console.log('❌ No user found for this ID');
      return res.status(404).json({ message: 'User not found' });
    }

    console.log('✅ User found:', {
      id: user._id,
      role: user.role,
      firstName: user.firstName,
      lastName: user.lastName,
      companyName: user.companyName || '(missing)',

    });

    // Auto-set default company name for Admins if missing
    if (user.role === 'Admin' && (!user.companyName || user.companyName.trim() === '')) {
      console.log('⚙️ Admin has no company name — setting default...');
      user.companyName = 'Default Admin Company';
      await user.save();
      console.log('✅ Default company name saved in DB');
    }

    const profile = user.toObject();
    if (!profile.adminId) profile.adminId = profile._id;

    console.log('📤 Sending response:');
      return res.json({ success: true, user: profile });
  } catch (error) {
    console.error('🔥 Error in getMyAdminProfile:', error);
    return res.status(500).json({
      message: 'Error fetching profile',
      error: error.message,
    });
  }
};



// ----------------------
// UPDATE ADMIN PROFILE
// ----------------------
const updateMyAdminProfile = async (req, res) => {
  try {
    console.log('AdminProfile:update: userId', req.user?._id);
    console.log('AdminProfile:update: body', req.body);

    const allowedFields = [
      'firstName', 'lastName', 'department',
      'address', 'phone', 'location', 'photo',
      'birthDate', 'gender', 'maritalStatus', 'nationality', 'bloodGroup',
      'nationalId', 'companyName' // ✅ added companyName
    ];

    const updates = {};
    for (const key of allowedFields) {
      if (req.body[key] !== undefined) {
        updates[key] = sanitizeString(req.body[key]);
      }
    }

    

    // -------------------
    // VALIDATIONS
    // -------------------
    const errors = [];

    if (updates.phone) {
      const digits = String(updates.phone).replace(/\D/g, '');
      if (digits.length !== 10) {
        errors.push('Phone must be exactly 10 digits');
      } else {
        updates.phone = digits;
      }
    }

    const noSpecials = /^[A-Za-z0-9 ]*$/;
    if (updates.address) {
      if (updates.address.length > 200) errors.push('Address must be under 200 characters');
      if (!noSpecials.test(updates.address)) errors.push('Address cannot contain special characters');
    }

    if (updates.location) {
      if (updates.location.length > 100) errors.push('Location must be under 100 characters');
      if (!noSpecials.test(updates.location)) errors.push('Location cannot contain special characters');
    }

    if (updates.firstName && !/^[A-Za-z ]+$/.test(updates.firstName)) {
      errors.push('First name may contain letters and spaces only');
    }
    if (updates.lastName && !/^[A-Za-z ]+$/.test(updates.lastName)) {
      errors.push('Last name may contain letters and spaces only');
    }

    if (updates.companyName) {
      if (!/^[A-Za-z0-9&\-. ]+$/.test(updates.companyName)) {
        errors.push('Company name may contain only letters, numbers, spaces, and .-& characters');
      }
      if (updates.companyName.length < 2 || updates.companyName.length > 100) {
        errors.push('Company name must be 2–100 characters long');
      }
    }

    if (updates.birthDate) {
      const d = new Date(updates.birthDate);
      if (isNaN(d.getTime())) errors.push('Invalid birthDate');
      else if (d > new Date()) errors.push('Birth date cannot be in the future');
      else updates.birthDate = d;
    }

    if (updates.gender && !['Male', 'Female', 'Other', null].includes(updates.gender)) {
      errors.push('Invalid gender');
    }

    if (updates.maritalStatus && !['Single','Married','Divorced','Widowed','Other'].includes(updates.maritalStatus)) {
      errors.push('Invalid marital status');
    }

    if (updates.nationality) {
      if (!/^[A-Za-z ]+$/.test(updates.nationality)) errors.push('Nationality may contain letters and spaces only');
      if (updates.nationality.length > 100) errors.push('Nationality must be under 100 characters');
    }

    if (updates.bloodGroup && !['A+','A-','B+','B-','AB+','AB-','O+','O-','Other'].includes(updates.bloodGroup)) {
      errors.push('Invalid blood group');
    }

    if (updates.nationalId) {
      if (!/^[A-Za-z0-9]+$/.test(updates.nationalId)) errors.push('National ID must be alphanumeric');
      if (updates.nationalId.length < 3 || updates.nationalId.length > 30) errors.push('National ID must be 3-30 characters');
    }

     if (req.body.photo) {
      updates.photo = { url: req.body.photo }; // save structured photo object
    }

    if (errors.length) {
      return res.status(400).json({ message: 'Validation failed', errors });
    }

    if (Object.keys(updates).length === 0) {
      return res.status(400).json({ message: 'No valid fields provided to update' });
    }

    // -------------------
    // HANDLE EMAIL UPDATE (OPTIONAL)
    // -------------------
    if (req.body.email !== undefined) {
      const newEmail = String(req.body.email).trim().toLowerCase();
      const current = await User.findById(req.user._id).select('email');
      if (current && current.email !== newEmail) {
        const exists = await User.findOne({ email: newEmail, _id: { $ne: req.user._id } });
        if (exists) return res.status(400).json({ message: 'Email already exists' });
        updates.email = newEmail;
      }
    }

    // -------------------
    // PERFORM UPDATE
    // -------------------
    const updated = await User.findByIdAndUpdate(
      req.user._id,
      updates,
      { new: true, runValidators: true }
    ).select('-password');

    console.log('AdminProfile:update: updated fields', Object.keys(updates));

    if (!updated) return res.status(404).json({ message: 'User not found' });

    return res.json({ message: 'Profile updated successfully', user: updated });

  } catch (error) {
    return res.status(500).json({ message: 'Error updating profile', error: error.message });
  }
};





module.exports = { getMyAdminProfile, updateMyAdminProfile };
