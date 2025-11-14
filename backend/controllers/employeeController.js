
// controllers/employeeController.js
const Employee = require("../models/Employee");
const User = require("../models/User");
const fs = require("fs");
const path = require("path");

// ✅ Get logged-in employee profile
const getMyProfile = async (req, res) => {
  try {
    const employee = await Employee.findOne({ userId: req.user._id })
      // ✅ Populate currentProject with only the title
      .populate({
        path: "currentProject",
        select: "title", // fetch only project name
      })
    
    .populate({
    path: "userId",
    select: "-password",
    populate: { // nested populate
      path: "assignedManager",
      select: "firstName lastName email employeeId role"
    }
  });
      

    if (!employee) {
      return res.status(404).json({ message: "Employee profile not found" });
    }
  // ✅ Optional: return only the project title to frontend
    const employeeObj = employee.toObject();
    employeeObj.currentProject = employeeObj.currentProject?.title || null;
    
    
    res.json(employeeObj);
  } catch (error) {
    console.error("❌ Error fetching employee profile:", error);
    res
      .status(500)
      .json({ message: "Error fetching profile", error: error.message });
  }
};

// ✅ Update logged-in employee profile
const updateMyProfile = async (req, res) => {
  try {
    
    const {
      address,
      phone,
      linkedIn,
      gitHub,
      skills,
      workExperience,
      currentProject,
      completedProjects,
      location,
      birthDate,
      gender,
      firstName,
      lastName,

      // 🔹 New fields
      nationalId,
      maritalStatus,
      nationality,
      bloodGroup,
      joiningDate,
    } = req.body;

    // 🔹 Find employee profile by logged-in userId
    const employee = await Employee.findOne({ userId: req.user._id });
    if (!employee) {
      return res.status(404).json({ message: "Employee profile not found" });
    }
    
    // ---------------- VALIDATE REQUIRED FIELDS ----------------
    const errors = [];
    
    // Validate First Name
    if (firstName !== undefined) {
      if (!firstName || firstName.trim() === '') {
        errors.push('First Name is required');
      } else if (firstName.trim().length < 2) {
        errors.push('First Name must be at least 2 characters long');
      }
    }
    
    // Validate Last Name
    if (lastName !== undefined) {
      if (!lastName || lastName.trim() === '') {
        errors.push('Last Name is required');
      } else if (lastName.trim().length < 2) {
        errors.push('Last Name must be at least 2 characters long');
      }
    }
    
    // Validate Phone
    if (phone !== undefined) {
      if (!phone || phone.trim() === '') {
        errors.push('Phone is required');
      } else {
        // Phone validation - only allow digits
        const phoneRegex = /^\d+$/;
        if (!phoneRegex.test(phone)) {
          errors.push('Phone number must contain only numbers');
        } else if (phone.length < 10) {
          errors.push('Phone number must be at least 10 digits');
        }
      }
    }
    
    // Validate Location
    if (location !== undefined) {
      if (!location || location.trim() === '') {
        errors.push('Location is required');
      } else if (location.trim().length < 2) {
        errors.push('Location must be at least 2 characters long');
      }
    }
    
    if (errors.length > 0) {
      return res.status(400).json({ 
        message: 'Validation errors',
        errors 
      });
    }
    
    // ---------------- UPDATE USER FIELDS ----------------
    // Update firstName and lastName on the User model
    if (firstName !== undefined || lastName !== undefined) {
      const userUpdate = {};
      if (firstName !== undefined) userUpdate.firstName = firstName.trim();
      if (lastName !== undefined) userUpdate.lastName = lastName.trim();
      await User.findByIdAndUpdate(req.user._id, userUpdate, { new: true });
    }

    // ---------------- TEXT FIELDS ----------------
    //if (address !== undefined) employee.address = address;
    if (address !== undefined) {
  if (address === "") {
    employee.address = null; // or use delete employee.address;
  } else {
    employee.address = address;
  }
}
    if (phone !== undefined) employee.phone = phone;
    if (linkedIn !== undefined) employee.linkedIn = linkedIn;
    if (gitHub !== undefined) employee.gitHub = gitHub;

    // ✅ Skills with levels (accepts array of skill objects)
    if (skills !== undefined) {
      let skillsArray = skills;
      
      // Handle JSON string format from FormData
      if (typeof skills === 'string') {
        try {
          skillsArray = JSON.parse(skills);
        } catch (error) {
          console.error('Error parsing skills JSON:', error);
          skillsArray = [];
        }
      }
      
      if (Array.isArray(skillsArray)) {
        // Validate and format skills
        employee.skills = skillsArray.map(skill => {
          if (typeof skill === 'string') {
            // Handle legacy string format - convert to object with default level
            return {
              name: skill.trim(),
              level: 'beginner'
            };
          } else if (typeof skill === 'object' && skill.name) {
            // Handle new object format
            return {
              name: skill.name.trim(),
              level: skill.level || 'beginner'
            };
          }
          return null;
        }).filter(skill => skill !== null);
      }
      employee.markModified("skills");
    }

    // ✅ Work Experience (validate object shape)
    if (workExperience !== undefined) {
      let workExpObj = workExperience;

      // Handle JSON string format from FormData
      if (typeof workExperience === 'string') {
        try {
          workExpObj = JSON.parse(workExperience);
        } catch (error) {
          console.error('Error parsing workExperience JSON:', error);
          workExpObj = null;
        }
      }

      if (
        workExpObj &&
        typeof workExpObj === "object" &&
        ("years" in workExpObj ||
          "months" in workExpObj ||
          "days" in workExpObj)
      ) {
        employee.workExperience = {
          years: workExpObj.years ?? employee.workExperience.years,
          months: workExpObj.months ?? employee.workExperience.months,
          days: workExpObj.days ?? employee.workExperience.days,
        };
      }
    }

   // if (currentProject !== undefined) employee.currentProject = currentProject;
    if (completedProjects !== undefined)
      employee.completedProjects = completedProjects;
    if (location !== undefined) employee.location = location;

    // ---------------- NEW FIELDS ----------------
    if (birthDate !== undefined) {
      const parsedDate = new Date(birthDate);
      if (!isNaN(parsedDate)) {
        employee.birthDate = parsedDate;
      } else {
        return res.status(400).json({ message: "Invalid birthDate format" });
      }
    }

    // if (gender !== undefined) {
    //   const allowedGenders = ["Male", "Female", "Other"];
    //   if (allowedGenders.includes(gender)) {
    //     employee.gender = gender;
    //   } else {
    //     return res.status(400).json({ message: "Invalid gender value" });
    //   }
    // }


    if (gender !== undefined) {
  if (gender === null || gender === "") {
    employee.gender = null;
  } else {
    const allowedGenders = ["Male", "Female", "Other"];
    if (allowedGenders.includes(gender)) {
      employee.gender = gender;
    } else {
      return res.status(400).json({ message: "Invalid gender value" });
    }
  }
}

    if (nationalId !== undefined) employee.nationalId = nationalId;

    if (maritalStatus !== undefined) {
      const allowedStatuses = [
        "Single",
        "Married",
        "Divorced",
        "Widowed",
        "Other",
      ];
      if (allowedStatuses.includes(maritalStatus)) {
        employee.maritalStatus = maritalStatus;
      } else {
        return res.status(400).json({ message: "Invalid maritalStatus value" });
      }
    }

    if (nationality !== undefined) employee.nationality = nationality;

    // if (bloodGroup !== undefined) {
    //   const allowedBloodGroups = [
    //     "A+",
    //     "A-",
    //     "B+",
    //     "B-",
    //     "AB+",
    //     "AB-",
    //     "O+",
    //     "O-",
    //     "Other",
    //   ];
    //   if (allowedBloodGroups.includes(bloodGroup)) {
    //     employee.bloodGroup = bloodGroup;
    //   } else {
    //     return res.status(400).json({ message: "Invalid bloodGroup value" });
    //   }
    // }
if (bloodGroup !== undefined) {
  if (bloodGroup === null || bloodGroup === "") {
    employee.bloodGroup = null;
  } else {
    const allowedBloodGroups = [
      "A+", "A-", "B+", "B-", "AB+", "AB-", "O+", "O-", "Other"
    ];
    if (allowedBloodGroups.includes(bloodGroup)) {
      employee.bloodGroup = bloodGroup;
    } else {
      return res.status(400).json({ message: "Invalid bloodGroup value" });
    }
  }
}


    if (joiningDate !== undefined) {
      const parsedDate = new Date(joiningDate);
      if (!isNaN(parsedDate)) {
        employee.joiningDate = parsedDate;
      } else {
        return res.status(400).json({ message: "Invalid joiningDate format" });
      }
    }

    // ---------------- FILE UPLOADS ----------------
    if (req.files) {
      console.log('📁 Files received:', Object.keys(req.files));
      
      // Photo
      if (req.files.photo && req.files.photo[0]) {
        console.log('📸 Photo file received:', req.files.photo[0].originalname);
        employee.photo = {
          url: req.files.photo[0].secure_url || req.files.photo[0].path,
          originalName: req.files.photo[0].originalname,
          mimeType: req.files.photo[0].mimetype,
          size: req.files.photo[0].size,
          uploadedBy: req.user.firstName + " " + req.user.lastName
        };
        console.log(' Photo updated:', employee.photo);
      }

      // Resume
      if (req.files.resume && req.files.resume[0]) {
        const file = req.files.resume[0];
        employee.resume = {
          url: file.secure_url || file.path,
          originalName: file.originalname,
          mimeType: file.mimetype,
          size: file.size,
          uploadedBy: req.user.firstName + " " + req.user.lastName
        };
      } else if (req.body.resume === 'DELETE') {
        // Handle resume deletion
        const filePath = employee.resume?.url;
        if (filePath && fs.existsSync(filePath)) {
          try {
            fs.unlinkSync(filePath);
          } catch (err) {
            console.error('Error deleting resume file:', err);
          }
        }
        employee.resume = null;
      }

      // Certifications - handle deletions first
      if (req.body.deleteCertifications) {
        try {
          const urlsToDelete = JSON.parse(req.body.deleteCertifications);
          if (Array.isArray(urlsToDelete) && urlsToDelete.length > 0) {
            // Delete files from disk
            urlsToDelete.forEach(url => {
              if (fs.existsSync(url)) {
                try {
                  fs.unlinkSync(url);
                } catch (err) {
                  console.error('Error deleting certification file:', err);
                }
              }
            });
            // Remove from employee certifications array
            employee.certifications = employee.certifications.filter(
              cert => !urlsToDelete.includes(cert.url)
            );
          }
        } catch (err) {
          console.error('Error parsing deleteCertifications:', err);
        }
      }

      // Certifications - handle new uploads
      if (req.files.certifications?.length > 0) {
        const existingCerts = employee.certifications || [];
        const newCerts = req.files.certifications.map(file => ({
          originalName: file.originalname,
          mimeType: file.mimetype,
          size: file.size,
          url: file.secure_url || file.path,
          uploadedBy: req.user.firstName + " " + req.user.lastName
        }));
        employee.certifications = [...existingCerts, ...newCerts].slice(0, 6);
      }
    }



    await employee.save();

    res.json({
      message: "Profile updated successfully",
      employee,
    });
  } catch (error) {
    console.error("❌ Error updating employee profile:", error);
    res
      .status(500)
      .json({ message: "Error updating profile", error: error.message });
  }
};
// ✅ Delete resume or photo
const deleteDocument = async (req, res) => {
  const { field } = req.params;
  try {
    const employee = await Employee.findOne({ userId: req.user._id });
    if (!employee) return res.status(404).json({ message: "Employee not found" });

    if (!["photo", "resume"].includes(field)) {
      return res.status(400).json({ message: "Invalid field to delete" });
    }

      // Delete file from disk
    const filePath = employee[field]?.url;
    if (filePath && fs.existsSync(filePath)) {
      fs.unlinkSync(filePath);
    }

    employee[field] = null;
    await employee.save();

    res.json({ message: `${field} deleted successfully` });
  } catch (err) {
    console.error("❌ Delete error:", err);
    res.status(500).json({ message: "Server error" });
  }
};

// ✅ Delete certification by ID
// ✅ Delete certification by ID
// Delete certification by URL
const deleteCertification = async (req, res) => {
  try {
    const { url } = req.params; // encoded URL
    const decodedUrl = decodeURIComponent(url);

    const employee = await Employee.findOne({ userId: req.user._id });
    if (!employee) return res.status(404).json({ message: "Employee not found" });

    // Find cert by URL
    const cert = employee.certifications.find(c => c.url === decodedUrl);
    if (!cert) return res.status(404).json({ message: "Certification not found" });

    // Optional: delete from Cloudinary if you store publicId
    // if (cert.publicId) await cloudinary.uploader.destroy(cert.publicId);

    // Remove from array
    employee.certifications = employee.certifications.filter(c => c.url !== decodedUrl);
    await employee.save();

    res.json({ message: "Certification deleted successfully" });
  } catch (err) {
    console.error("❌ Delete certification error:", err);
    res.status(500).json({ message: "Failed to delete certification" });
  }
};
const saveEmployeeInterests = async (req, res) => {
  try {
    const userId = req.user._id; // from auth middleware
    const { interests } = req.body;

    if (!interests || interests.length === 0) {
      return res.status(400).json({ message: "No interests provided" });
    }

    // ✅ find Employee by userId reference
    const updatedEmployee = await Employee.findOneAndUpdate(
      { userId },              // match employee by userId
      { interests },
      { new: true }
    );

    if (!updatedEmployee) {
      return res.status(404).json({ message: "Employee profile not found" });
    }

    res.json({
      message: "Interests saved successfully",
      employee: updatedEmployee,
    });
  } catch (err) {
    console.error("Error saving interests:", err);
    res.status(500).json({ message: "Server error" });
  }
};

// ✅ Download employee file (resume, photo, or certification)
const downloadEmployeeFile = async (req, res) => {
  try {
    const { type, url } = req.query; // type = 'resume' | 'photo' | 'certification'
    if (!type) return res.status(400).json({ message: "File type is required" });

    const employee = await Employee.findOne({ userId: req.user._id });
    if (!employee) return res.status(404).json({ message: "Employee not found" });

    let file;
    if (type === "resume") {
      file = employee.resume;
    } else if (type === "photo") {
      file = employee.photo;
    } else if (type === "certification") {
      if (!url) return res.status(400).json({ message: "Certification URL is required" });
      file = employee.certifications.find(c => c.url === decodeURIComponent(url));
    } else {
      return res.status(400).json({ message: "Invalid file type" });
    }

    if (!file || !file.url) return res.status(404).json({ message: "File not found" });

    // Fetch file from Cloudinary (or public URL)
    const fetch = require("node-fetch"); // ensure node-fetch v2
    const response = await fetch(file.url);
    if (!response.ok) return res.status(500).json({ message: "Failed to fetch file" });

    const buffer = await response.buffer();

    // Send as attachment for download
    res.setHeader("Content-Disposition", `attachment; filename="${file.originalName}"`);
    res.setHeader("Content-Type", file.mimeType || "application/octet-stream");
    res.send(buffer);
  } catch (err) {
    console.error("❌ Download error:", err);
    res.status(500).json({ message: "Failed to download file" });
  }
};

module.exports = {
  getMyProfile,
  updateMyProfile,
  deleteDocument,       // ⬅️ export new controller
  deleteCertification, 
  saveEmployeeInterests, // ⬅️ export new controller
  downloadEmployeeFile, // <-- add this
};







// // controllers/employeeController.js
// const Employee = require("../models/Employee");
// const User = require("../models/User");
// const fs = require("fs");
// const path = require("path");

// // ✅ Get logged-in employee profile
// const getMyProfile = async (req, res) => {
//   try {
//     const employee = await Employee.findOne({ userId: req.user._id })
//       // ✅ Populate currentProject with only the title
//       .populate({
//         path: "currentProject",
//         select: "title", // fetch only project name
//       })
    
//     .populate({
//     path: "userId",
//     select: "-password",
//     populate: { // nested populate
//       path: "assignedManager",
//       select: "firstName lastName email employeeId role"
//     }
//   });
      

//     if (!employee) {
//       return res.status(404).json({ message: "Employee profile not found" });
//     }
//   // ✅ Optional: return only the project title to frontend
//     const employeeObj = employee.toObject();
//     employeeObj.currentProject = employeeObj.currentProject?.title || null;
//     res.json(employeeObj);
//   } catch (error) {
//     console.error("❌ Error fetching employee profile:", error);
//     res
//       .status(500)
//       .json({ message: "Error fetching profile", error: error.message });
//   }
// };

// // ✅ Update logged-in employee profile
// const updateMyProfile = async (req, res) => {
//   try {
    
//     const {
//       address,
//       phone,
//       linkedIn,
//       gitHub,
//       skills,
//       workExperience,
//       currentProject,
//       completedProjects,
//       location,
//       birthDate,
//       gender,

//       // 🔹 New fields
//       nationalId,
//       maritalStatus,
//       nationality,
//       bloodGroup,
//       joiningDate,
//     } = req.body;

//     // 🔹 Find employee profile by logged-in userId
//     const employee = await Employee.findOne({ userId: req.user._id });
//     if (!employee) {
//       return res.status(404).json({ message: "Employee profile not found" });
//     }

//     // ---------------- TEXT FIELDS ----------------
//     //if (address !== undefined) employee.address = address;
//     if (address !== undefined) {
//   if (address === "") {
//     employee.address = null; // or use delete employee.address;
//   } else {
//     employee.address = address;
//   }
// }
//     if (phone !== undefined) employee.phone = phone;
//     if (linkedIn !== undefined) employee.linkedIn = linkedIn;
//     if (gitHub !== undefined) employee.gitHub = gitHub;

//     // ✅ Fix: Skills (accepts both array & comma-separated string)
//     if (skills !== undefined) {
//       if (Array.isArray(skills)) {
//         employee.skills = skills;
//       } else if (typeof skills === "string") {
//         employee.skills = skills
//           .split(",")
//           .map((s) => s.trim())
//           .filter((s) => s.length > 0);
//       }
//       employee.markModified("skills");
//     }

//     // ✅ Work Experience (validate object shape)
//     if (workExperience !== undefined) {
//       if (
//         typeof workExperience === "object" &&
//         ("years" in workExperience ||
//           "months" in workExperience ||
//           "days" in workExperience)
//       ) {
//         employee.workExperience = {
//           years: workExperience.years ?? employee.workExperience.years,
//           months: workExperience.months ?? employee.workExperience.months,
//           days: workExperience.days ?? employee.workExperience.days,
//         };
//       }
//     }

//    // if (currentProject !== undefined) employee.currentProject = currentProject;
//     if (completedProjects !== undefined)
//       employee.completedProjects = completedProjects;
//     if (location !== undefined) employee.location = location;

//     // ---------------- NEW FIELDS ----------------
//     if (birthDate !== undefined) {
//       const parsedDate = new Date(birthDate);
//       if (!isNaN(parsedDate)) {
//         employee.birthDate = parsedDate;
//       } else {
//         return res.status(400).json({ message: "Invalid birthDate format" });
//       }
//     }

//     if (gender !== undefined) {
//       const allowedGenders = ["Male", "Female", "Other"];
//       if (allowedGenders.includes(gender)) {
//         employee.gender = gender;
//       } else {
//         return res.status(400).json({ message: "Invalid gender value" });
//       }
//     }

//     if (nationalId !== undefined) employee.nationalId = nationalId;

//     if (maritalStatus !== undefined) {
//       const allowedStatuses = [
//         "Single",
//         "Married",
//         "Divorced",
//         "Widowed",
//         "Other",
//       ];
//       if (allowedStatuses.includes(maritalStatus)) {
//         employee.maritalStatus = maritalStatus;
//       } else {
//         return res.status(400).json({ message: "Invalid maritalStatus value" });
//       }
//     }

//     if (nationality !== undefined) employee.nationality = nationality;

//     if (bloodGroup !== undefined) {
//       const allowedBloodGroups = [
//         "A+",
//         "A-",
//         "B+",
//         "B-",
//         "AB+",
//         "AB-",
//         "O+",
//         "O-",
//         "Other",
//       ];
//       if (allowedBloodGroups.includes(bloodGroup)) {
//         employee.bloodGroup = bloodGroup;
//       } else {
//         return res.status(400).json({ message: "Invalid bloodGroup value" });
//       }
//     }

//     if (joiningDate !== undefined) {
//       const parsedDate = new Date(joiningDate);
//       if (!isNaN(parsedDate)) {
//         employee.joiningDate = parsedDate;
//       } else {
//         return res.status(400).json({ message: "Invalid joiningDate format" });
//       }
//     }

//     // ---------------- FILE UPLOADS ----------------
//     if (req.files) {
//       // Photo
//       if (req.files.photo && req.files.photo[0]) {
//         employee.photo = {
//          // url: req.files.photo[0].path,
//          url: req.files.photo[0].secure_url || req.files.photo[0].path,
//           originalName: req.files.photo[0].originalname,
//           mimeType: req.files.photo[0].mimetype,
//           size: req.files.photo[0].size,
//           uploadedBy: req.user.firstName + " " + req.user.lastName
//         };
//       }

//       // Resume
//       // if (req.files.resume && req.files.resume[0]) {
//       //    const file = req.files.resume[0];
//   // const ext = file.originalname.split(".").pop().toLowerCase();
//   // const isRaw = ["pdf", "doc", "docx", "txt"].includes(ext);
//       //   employee.resume = {
//       //     //url: req.files.resume[0].path,
//       //      //url: req.files.resume[0].secure_url || req.files.resume[0].path, // ✅ use secure_url
//       //     url: isRaw ? file.path : file.secure_url, // ✅ raw files use public path
//       //      originalName: req.files.resume[0].originalname,
//       //     mimeType: req.files.resume[0].mimetype,
//       //     size: req.files.resume[0].size,
//       //     uploadedBy: req.user.firstName + " " + req.user.lastName
//       //   };
//       // }

//       //  if (req.files.certifications?.length > 0) {
//       //   // Merge new certifications with existing ones
//       //   const existingCerts = employee.certifications || [];
//       //   const newCerts = req.files.certifications.map(file => ({
//       //     originalName: file.originalname,
//       //     mimeType: file.mimetype,
//       //     size: file.size,
//       //     //url: file.path,
//       //      url: file.secure_url || file.path, // ✅ secure_url ensures public access
//       //     uploadedBy: req.user.firstName + " " + req.user.lastName
//       //   }));
//       //   // Limit total to 5
//       //   employee.certifications = [...existingCerts, ...newCerts].slice(0, 5);
//       // }}
    
// // if (req.files.certifications?.length > 0) {
// //   const existingCerts = employee.certifications || [];
// //   const newCerts = req.files.certifications.map(file => {
// //     const ext = file.originalname.split(".").pop().toLowerCase();
// //     const isRaw = ["pdf", "doc", "docx", "txt"].includes(ext);
// //     return {
// //       originalName: file.originalname,
// //       mimeType: file.mimetype,
// //       size: file.size,
// //       url: isRaw ? file.path : file.secure_url, // ✅ raw files use public path
// //       uploadedBy: req.user.firstName + " " + req.user.lastName
// //     };
// //   });
// //   employee.certifications = [...existingCerts, ...newCerts].slice(0, 5);
// // }}


// if (req.files.resume && req.files.resume[0]) {
//   const file = req.files.resume[0];
//   employee.resume = {
//     url: file.secure_url, // ✅ always use secure_url
//     originalName: file.originalname,
//     mimeType: file.mimetype,
//     size: file.size,
//     uploadedBy: req.user.firstName + " " + req.user.lastName
//   };
// }

// // Certifications
// if (req.files.certifications?.length > 0) {
//   const existingCerts = employee.certifications || [];
//   const newCerts = req.files.certifications.map(file => ({
//     originalName: file.originalname,
//     mimeType: file.mimetype,
//     size: file.size,
//     url: file.secure_url, // ✅ always use secure_url
//     uploadedBy: req.user.firstName + " " + req.user.lastName
//   }));
//   employee.certifications = [...existingCerts, ...newCerts].slice(0, 5);
// }
//     }



//     await employee.save();

//     res.json({
//       message: "Profile updated successfully",
//       employee,
//     });
//   } catch (error) {
//     console.error("❌ Error updating employee profile:", error);
//     res
//       .status(500)
//       .json({ message: "Error updating profile", error: error.message });
//   }
// };
// // ✅ Delete resume or photo
// const deleteDocument = async (req, res) => {
//   const { field } = req.params;
//   try {
//     const employee = await Employee.findOne({ userId: req.user._id });
//     if (!employee) return res.status(404).json({ message: "Employee not found" });

//     if (!["photo", "resume"].includes(field)) {
//       return res.status(400).json({ message: "Invalid field to delete" });
//     }

//       // Delete file from disk
//     const filePath = employee[field]?.url;
//     if (filePath && fs.existsSync(filePath)) {
//       fs.unlinkSync(filePath);
//     }

//     employee[field] = null;
//     await employee.save();

//     res.json({ message: `${field} deleted successfully` });
//   } catch (err) {
//     console.error("❌ Delete error:", err);
//     res.status(500).json({ message: "Server error" });
//   }
// };

// // ✅ Delete certification by ID
// // ✅ Delete certification by ID
// // Delete certification by URL
// const deleteCertification = async (req, res) => {
//   try {
//     const { url } = req.params; // encoded URL
//     const decodedUrl = decodeURIComponent(url);

//     const employee = await Employee.findOne({ userId: req.user._id });
//     if (!employee) return res.status(404).json({ message: "Employee not found" });

//     // Find cert by URL
//     const cert = employee.certifications.find(c => c.url === decodedUrl);
//     if (!cert) return res.status(404).json({ message: "Certification not found" });

//     // Optional: delete from Cloudinary if you store publicId
//     // if (cert.publicId) await cloudinary.uploader.destroy(cert.publicId);

//     // Remove from array
//     employee.certifications = employee.certifications.filter(c => c.url !== decodedUrl);
//     await employee.save();

//     res.json({ message: "Certification deleted successfully" });
//   } catch (err) {
//     console.error("❌ Delete certification error:", err);
//     res.status(500).json({ message: "Failed to delete certification" });
//   }
// };
// const saveEmployeeInterests = async (req, res) => {
//   try {
//     const userId = req.user._id; // from auth middleware
//     const { interests } = req.body;

//     if (!interests || interests.length === 0) {
//       return res.status(400).json({ message: "No interests provided" });
//     }

//     // ✅ find Employee by userId reference
//     const updatedEmployee = await Employee.findOneAndUpdate(
//       { userId },              // match employee by userId
//       { interests },
//       { new: true }
//     );

//     if (!updatedEmployee) {
//       return res.status(404).json({ message: "Employee profile not found" });
//     }

//     res.json({
//       message: "Interests saved successfully",
//       employee: updatedEmployee,
//     });
//   } catch (err) {
//     console.error("Error saving interests:", err);
//     res.status(500).json({ message: "Server error" });
//   }
// };

// // ✅ Download employee file (resume, photo, or certification)
// const downloadEmployeeFile = async (req, res) => {
//   try {
//     const { type, url } = req.query; // type = 'resume' | 'photo' | 'certification'
//     if (!type) return res.status(400).json({ message: "File type is required" });

//     const employee = await Employee.findOne({ userId: req.user._id });
//     if (!employee) return res.status(404).json({ message: "Employee not found" });

//     let file;
//     if (type === "resume") {
//       file = employee.resume;
//     } else if (type === "photo") {
//       file = employee.photo;
//     } else if (type === "certification") {
//       if (!url) return res.status(400).json({ message: "Certification URL is required" });
//       file = employee.certifications.find(c => c.url === decodeURIComponent(url));
//     } else {
//       return res.status(400).json({ message: "Invalid file type" });
//     }

//     if (!file || !file.url) return res.status(404).json({ message: "File not found" });

//     // Fetch file from Cloudinary (or public URL)
//     const fetch = require("node-fetch"); // ensure node-fetch v2
//     const response = await fetch(file.url);
//     if (!response.ok) return res.status(500).json({ message: "Failed to fetch file" });

//     const buffer = await response.buffer();

//     // Send as attachment for download
//     res.setHeader("Content-Disposition", `attachment; filename="${file.originalName}"`);
//     res.setHeader("Content-Type", file.mimeType || "application/octet-stream");
//     res.send(buffer);
//   } catch (err) {
//     console.error("❌ Download error:", err);
//     res.status(500).json({ message: "Failed to download file" });
//   }
// };

// module.exports = {
//   getMyProfile,
//   updateMyProfile,
//   deleteDocument,       // ⬅️ export new controller
//   deleteCertification, 
//   saveEmployeeInterests, // ⬅️ export new controller
//   downloadEmployeeFile, // <-- add this
// };