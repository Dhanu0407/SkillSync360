// [file name]: mlRecommendationService.js
const mongoose = require("mongoose");
const natural = require('natural');
const cosineSimilarity = require('compute-cosine-similarity');
const Employee = require("../models/Employee");
const Project = require("../models/Project");
const Application = require("../models/ApplicationProject");

// In-memory storage for model data
let modelData = {
  employeeVectors: new Map(),
  projectVectors: new Map(),
  skillIndex: new Map(),
  similarityMatrix: null,
  interactionMatrix: {},
  initialized: false
};

// ML Configuration
const ML_CONFIG = {
  vectorDimensions: 50,
  minSimilarity: 0.1,
  contentWeight: 0.6,
  collaborativeWeight: 0.4
};

// -----------------------------
// Initialize ML Recommendation System
// -----------------------------
exports.initializeRecommendationSystem = async () => {
  try {
    if (modelData.initialized) {
      return true;
    }

    console.log('Initializing ML Recommendation System...');
    
    await loadTrainingData();
    await buildSimilarityMatrices();
    await trainCollaborativeFiltering();
    
    modelData.initialized = true;
    console.log('ML Recommendation System initialized successfully');
    return true;
  } catch (error) {
    console.error('Error initializing recommendation system:', error);
    modelData.initialized = false;
    throw error;
  }
};

// -----------------------------
// Initialize ML System on Startup
// -----------------------------
exports.initializeOnStartup = async () => {
  try {
    console.log('🚀 Initializing ML Recommendation System on startup...');
    await exports.initializeRecommendationSystem();
    
    // Schedule periodic model updates (every 6 hours)
    setInterval(async () => {
      try {
        await exports.updateModelWithNewData();
        console.log('🔄 ML model auto-updated successfully');
      } catch (error) {
        console.error('❌ ML model auto-update failed:', error.message);
      }
    }, 6 * 60 * 60 * 1000); // 6 hours
    
    return { success: true, message: 'ML system initialized and scheduled' };
  } catch (error) {
    console.error('❌ ML system initialization failed:', error);
    return { success: false, error: error.message };
  }
};

// -----------------------------
// Get ML Project Recommendations for Employees
// -----------------------------
exports.getMLProjectRecommendations = async (userId, limit = 20, minConfidence = 0.3) => {
  try {
    const employee = await Employee.findOne({ userId });
    if (!employee) {
      throw new Error("Employee profile not found");
    }
    
    const employeeId = employee._id.toString();
    const employeeVector = modelData.employeeVectors.get(employeeId);
    
    if (!employeeVector) {
      throw new Error("Employee vector not found in ML model");
    }
    
    const recommendations = [];
    
    for (const [projectId, projectData] of modelData.projectVectors) {
      const similarity = calculateCosineSimilarity(employeeVector.vector, projectData.vector);
      
      if (similarity > ML_CONFIG.minSimilarity) {
        const collaborativeScore = calculateCollaborativeScore(employeeId, projectId);
        const fusedScore = (similarity * ML_CONFIG.contentWeight) + (collaborativeScore * ML_CONFIG.collaborativeWeight);
        
        if (fusedScore >= minConfidence) {
          recommendations.push({
            projectId,
            confidence: fusedScore,
            similarity,
            collaborativeScore,
            type: 'ml_hybrid'
          });
        }
      }
    }
    
    const sortedRecommendations = recommendations
      .sort((a, b) => b.confidence - a.confidence)
      .slice(0, limit);
    
    return await enrichMLRecommendations(sortedRecommendations, employeeId);
  } catch (error) {
    console.error('Error in getMLProjectRecommendations:', error);
    throw error;
  }
};

// -----------------------------
// Get ML Talent Recommendations for Managers
// -----------------------------
exports.getMLTalentRecommendations = async (projectId, limit = 20, minConfidence = 0.3) => {
  try {
    const project = await Project.findById(projectId);
    if (!project) {
      throw new Error("Project not found");
    }
    
    const projectData = modelData.projectVectors.get(projectId);
    if (!projectData) {
      throw new Error("Project vector not found in ML model");
    }
    
    const recommendations = [];
    
    for (const [employeeId, employeeData] of modelData.employeeVectors) {
      const similarity = calculateCosineSimilarity(projectData.vector, employeeData.vector);
      
      if (similarity > ML_CONFIG.minSimilarity) {
        recommendations.push({
          employeeId,
          confidence: similarity,
          similarity,
          type: 'ml_content_based'
        });
      }
    }
    
    const sortedRecommendations = recommendations
      .sort((a, b) => b.confidence - a.confidence)
      .slice(0, limit)
      .filter(rec => rec.confidence >= minConfidence);
    
    return await enrichTalentRecommendations(sortedRecommendations, projectId);
  } catch (error) {
    console.error('Error in getMLTalentRecommendations:', error);
    throw error;
  }
};

// -----------------------------
// Hybrid Recommendations (Fallback to rule-based if ML not ready)
// -----------------------------
exports.getHybridProjectRecommendations = async (userId, limit = 20) => {
  try {
    console.log(`🔍 Getting hybrid recommendations for user: ${userId}`);
    
    // Check if ML system is initialized
    if (!modelData.initialized) {
      console.log('⚠️ ML not initialized, using rule-based fallback');
      return await getRuleBasedProjectRecommendations(userId, limit);
    }

    const employee = await Employee.findOne({ userId });
    if (!employee) {
      throw new Error("Employee profile not found");
    }

    const employeeId = employee._id.toString();
    
    // Get ML recommendations
    let mlRecommendations = [];
    try {
      mlRecommendations = await exports.getMLProjectRecommendations(userId, limit * 2, 0.2);
    } catch (mlError) {
      console.warn('ML recommendations failed, using rule-based:', mlError.message);
      return await getRuleBasedProjectRecommendations(userId, limit);
    }

    // If ML returned good results, use them
    if (mlRecommendations && mlRecommendations.length >= 5) {
      return {
        recommendations: mlRecommendations.slice(0, limit),
        recommendationType: 'ml_hybrid',
        modelStatus: 'active',
        mlStats: {
          totalRecommendations: mlRecommendations.length,
          avgConfidence: mlRecommendations.reduce((sum, rec) => sum + (rec.confidence || 0), 0) / mlRecommendations.length
        }
      };
    }

    // Fallback to rule-based if ML results are poor
    console.log('🔄 ML results insufficient, falling back to rule-based');
    return await getRuleBasedProjectRecommendations(userId, limit);
    
  } catch (error) {
    console.error('Error in hybrid recommendations:', error);
    // Final fallback to rule-based
    return await getRuleBasedProjectRecommendations(userId, limit);
  }
};

// -----------------------------
// Helper Functions
// -----------------------------
const loadTrainingData = async () => {
  try {
    const employees = await Employee.find().populate('userId').populate('currentProject');
    const projects = await Project.find({ status: 'Active' });
    const applications = await Application.find().populate('employeeId').populate('projectId');

    await buildSkillVocabulary(employees, projects);
    await generateFeatureVectors(employees, projects, applications);
    
    console.log(`Loaded ${employees.length} employees, ${projects.length} projects, ${applications.length} applications`);
  } catch (error) {
    console.error('Error loading training data:', error);
    throw error;
  }
};

const buildSkillVocabulary = async (employees, projects) => {
  const skillSet = new Set();
  
  employees.forEach(employee => {
    if (employee.skills && Array.isArray(employee.skills)) {
      employee.skills.forEach(skill => {
        const skillName = extractSkillName(skill);
        if (skillName) skillSet.add(skillName);
      });
    }
  });
  
  projects.forEach(project => {
    if (project.rolesRequired && Array.isArray(project.rolesRequired)) {
      project.rolesRequired.forEach(role => {
        if (role.skills && Array.isArray(role.skills)) {
          role.skills.forEach(skill => {
            const skillName = extractSkillName(skill);
            if (skillName) skillSet.add(skillName);
          });
        }
      });
    }
  });
  
  const skillArray = Array.from(skillSet);
  modelData.skillIndex = new Map(skillArray.map((skill, index) => [skill, index]));
  
  console.log(`Built vocabulary with ${skillArray.length} unique skills`);
};

const extractSkillName = (skill) => {
  if (!skill) return null;
  
  if (typeof skill === 'string') {
    return skill.toLowerCase().trim();
  }
  
  if (typeof skill === 'object' && skill.name) {
    return skill.name.toLowerCase().trim();
  }
  
  return null;
};

const generateFeatureVectors = async (employees, projects, applications) => {
  try {
    const tfidf = new natural.TfIdf();
    const documents = [];
    
    employees.forEach(employee => {
      const skills = extractAllSkills(employee);
      if (skills.length > 0) {
        const doc = skills.join(' ');
        documents.push(doc);
        tfidf.addDocument(doc);
      }
    });
    
    projects.forEach(project => {
      const skills = extractProjectSkills(project);
      if (skills.length > 0) {
        const doc = skills.join(' ');
        documents.push(doc);
        tfidf.addDocument(doc);
      }
    });
    
    employees.forEach(employee => {
      const skills = extractAllSkills(employee);
      if (skills.length > 0) {
        const vector = generateTFIDFVector(tfidf, skills.join(' '), documents.length);
        modelData.employeeVectors.set(employee._id.toString(), {
          vector,
          skills,
          interests: employee.interests || [],
          location: employee.location,
          experience: employee.workExperience || employee.experience
        });
      }
    });
    
    projects.forEach(project => {
      const skills = extractProjectSkills(project);
      if (skills.length > 0) {
        const vector = generateTFIDFVector(tfidf, skills.join(' '), documents.length);
        modelData.projectVectors.set(project._id.toString(), {
          vector,
          skills,
          location: project.location,
          availability: project.availability,
          department: project.department
        });
      }
    });
    
    console.log(`Generated vectors for ${modelData.employeeVectors.size} employees and ${modelData.projectVectors.size} projects`);
  } catch (error) {
    console.error('Error generating feature vectors:', error);
    throw error;
  }
};

const extractAllSkills = (employee) => {
  const skills = new Set();
  
  if (employee.skills && Array.isArray(employee.skills)) {
    employee.skills.forEach(skill => {
      const skillName = extractSkillName(skill);
      if (skillName) skills.add(skillName);
    });
  }
  
  if (employee.interests && Array.isArray(employee.interests)) {
    employee.interests.forEach(interest => {
      skills.add(interest.toLowerCase().trim());
    });
  }
  
  return Array.from(skills);
};

const extractProjectSkills = (project) => {
  const skills = new Set();
  
  if (project.rolesRequired && Array.isArray(project.rolesRequired)) {
    project.rolesRequired.forEach(role => {
      if (role.skills && Array.isArray(role.skills)) {
        role.skills.forEach(skill => {
          const skillName = extractSkillName(skill);
          if (skillName) skills.add(skillName);
        });
      }
    });
  }
  
  if (project.department) {
    skills.add(project.department.toLowerCase().trim());
  }
  
  return Array.from(skills);
};

const generateTFIDFVector = (tfidf, document, totalDocs) => {
  const vector = [];
  const terms = new Set(document.split(' '));
  
  terms.forEach(term => {
    const scores = [];
    tfidf.tfidfs(term, (i, measure) => {
      scores.push(measure);
    });
    
    if (scores.length > 0) {
      const avgScore = scores.reduce((a, b) => a + b, 0) / scores.length;
      vector.push(avgScore);
    }
  });
  
  return normalizeVector(vector);
};

const normalizeVector = (vector) => {
  const magnitude = Math.sqrt(vector.reduce((sum, val) => sum + val * val, 0));
  if (magnitude === 0) return vector;
  return vector.map(val => val / magnitude);
};

const buildSimilarityMatrices = async () => {
  try {
    console.log('Building similarity matrices...');
    
    const employeeIds = Array.from(modelData.employeeVectors.keys());
    const projectIds = Array.from(modelData.projectVectors.keys());
    
    const employeeSimilarity = {};
    for (let i = 0; i < employeeIds.length; i++) {
      employeeSimilarity[employeeIds[i]] = {};
      const vecA = modelData.employeeVectors.get(employeeIds[i]).vector;
      
      for (let j = 0; j < employeeIds.length; j++) {
        if (i !== j) {
          const vecB = modelData.employeeVectors.get(employeeIds[j]).vector;
          const similarity = calculateCosineSimilarity(vecA, vecB);
          employeeSimilarity[employeeIds[i]][employeeIds[j]] = similarity;
        }
      }
    }
    
    modelData.similarityMatrix = {
      employeeSimilarity
    };
    
    console.log('Similarity matrices built successfully');
  } catch (error) {
    console.error('Error building similarity matrices:', error);
    throw error;
  }
};

const calculateCosineSimilarity = (vecA, vecB) => {
  if (!vecA || !vecB || vecA.length !== vecB.length) {
    return 0;
  }
  
  try {
    return cosineSimilarity(vecA, vecB);
  } catch (error) {
    console.error('Error calculating cosine similarity:', error);
    return 0;
  }
};

const trainCollaborativeFiltering = async () => {
  try {
    console.log('Training collaborative filtering model...');
    
    const applications = await Application.find()
      .select('employeeId projectId status createdAt')
      .populate('employeeId')
      .populate('projectId');
    
    const interactionMatrix = {};
    
    applications.forEach(app => {
      const employeeId = app.employeeId._id.toString();
      const projectId = app.projectId._id.toString();
      
      if (!interactionMatrix[employeeId]) {
        interactionMatrix[employeeId] = {};
      }
      
      let weight = 0;
      switch (app.status) {
        case 'Selected':
          weight = 1.0;
          break;
        case 'In Review':
          weight = 0.7;
          break;
        case 'Applied':
          weight = 0.5;
          break;
        default:
          weight = 0.1;
      }
      
      const daysSinceApplication = (new Date() - app.createdAt) / (1000 * 60 * 60 * 24);
      const timeDecay = Math.exp(-daysSinceApplication / 30);
      
      interactionMatrix[employeeId][projectId] = weight * timeDecay;
    });
    
    modelData.interactionMatrix = interactionMatrix;
    
    console.log('Collaborative filtering model trained successfully');
  } catch (error) {
    console.error('Error training collaborative filtering model:', error);
    throw error;
  }
};

const calculateCollaborativeScore = (employeeId, projectId) => {
  const userInteractions = modelData.interactionMatrix[employeeId] || {};
  
  if (userInteractions[projectId]) {
    return userInteractions[projectId];
  }
  
  const similarEmployees = findSimilarEmployees(employeeId, 5);
  let totalScore = 0;
  let count = 0;
  
  similarEmployees.forEach(simEmployee => {
    const simInteractions = modelData.interactionMatrix[simEmployee.employeeId] || {};
    if (simInteractions[projectId]) {
      totalScore += simInteractions[projectId] * simEmployee.similarity;
      count++;
    }
  });
  
  return count > 0 ? totalScore / count : 0;
};

const findSimilarEmployees = (employeeId, limit) => {
  const similarities = modelData.similarityMatrix.employeeSimilarity[employeeId];
  if (!similarities) return [];
  
  return Object.entries(similarities)
    .map(([otherEmployeeId, similarity]) => ({
      employeeId: otherEmployeeId,
      similarity
    }))
    .sort((a, b) => b.similarity - a.similarity)
    .slice(0, limit);
};

const enrichMLRecommendations = async (recommendations, employeeId) => {
  const projectIds = recommendations.map(rec => new mongoose.Types.ObjectId(rec.projectId));
  
  const projects = await Project.find({ _id: { $in: projectIds } })
    .select('title description department location availability rolesRequired startDate endDate');
  
  const projectMap = new Map();
  projects.forEach(project => {
    projectMap.set(project._id.toString(), project);
  });
  
  const employee = await Employee.findById(employeeId);
  
  return await Promise.all(
    recommendations.map(async (rec) => {
      const project = projectMap.get(rec.projectId);
      const existingApplication = await Application.findOne({
        employeeId: employeeId,
        projectId: rec.projectId
      });
      
      return {
        _id: project._id,
        title: project.title,
        description: project.description,
        department: project.department,
        location: project.location,
        availability: project.availability,
        roles: project.rolesRequired,
        startDate: project.startDate,
        endDate: project.endDate,
        matchScore: Math.round(rec.confidence * 100),
        confidence: rec.confidence,
        hasApplied: !!existingApplication,
        applicationStatus: existingApplication?.status,
        recommendationType: 'ml_hybrid',
        mlDetails: {
          contentSimilarity: rec.similarity,
          collaborativeScore: rec.collaborativeScore
        }
      };
    })
  );
};

const enrichTalentRecommendations = async (recommendations, projectId) => {
  const employeeIds = recommendations.map(rec => new mongoose.Types.ObjectId(rec.employeeId));
  
  const employees = await Employee.find({ _id: { $in: employeeIds } })
    .populate('userId', 'firstName lastName email')
    .populate('currentProject', 'title');
  
  const employeeMap = new Map();
  employees.forEach(employee => {
    employeeMap.set(employee._id.toString(), employee);
  });
  
  const project = await Project.findById(projectId);
  
  return recommendations.map(rec => {
    const employee = employeeMap.get(rec.employeeId);
    const employeeVector = modelData.employeeVectors.get(rec.employeeId);
    
    return {
      employeeId: rec.employeeId,
      userId: employee?.userId?._id,
      name: employee ? `${employee.userId.firstName} ${employee.userId.lastName}` : 'Unknown',
      email: employee?.userId?.email || 'N/A',
      skills: employee?.skills || [],
      location: employee?.location || 'N/A',
      experience: employee?.workExperience || employee?.experience,
      currentProject: employee?.currentProject,
      matchScore: Math.round(rec.confidence * 100),
      confidence: rec.confidence,
      recommendationType: 'ml_content_based',
      mlDetails: {
        similarity: rec.similarity,
        skillOverlap: employeeVector ? calculateSkillOverlap(employeeVector.skills, project) : 0
      }
    };
  }).filter(rec => rec.name !== 'Unknown');
};

const calculateSkillOverlap = (employeeSkills, project) => {
  if (!project.rolesRequired) return 0;
  
  const projectSkills = new Set();
  project.rolesRequired.forEach(role => {
    (role.skills || []).forEach(skill => {
      projectSkills.add(skill.toLowerCase().trim());
    });
  });
  
  const employeeSkillSet = new Set(employeeSkills.map(s => s.toLowerCase().trim()));
  let matches = 0;
  
  projectSkills.forEach(skill => {
    if (employeeSkillSet.has(skill)) {
      matches++;
    }
  });
  
  return projectSkills.size > 0 ? matches / projectSkills.size : 0;
};

// -----------------------------
// Rule-based Project Recommendations (Fallback)
// -----------------------------
const getRuleBasedProjectRecommendations = async (userId, limit) => {
  try {
    const employee = await Employee.findOne({ userId }).populate("userId");
    if (!employee) throw new Error("Employee profile not found");

    const projects = await Project.find({ status: "Active" })
      .select("title description rolesRequired department location availability");

    const recommendations = await Promise.all(
      projects.map(async (project) => {
        const matchScore = calculateRuleBasedMatchScore(employee, project.rolesRequired, project);
        
        const existingApplication = await Application.findOne({
          employeeId: employee._id,
          projectId: project._id
        });

        return {
          _id: project._id,
          title: project.title,
          description: project.description,
          department: project.department,
          location: project.location,
          availability: project.availability,
          roles: project.rolesRequired,
          matchScore,
          hasApplied: !!existingApplication,
          applicationStatus: existingApplication?.status,
          recommendationType: 'rule_based'
        };
      })
    );

    return {
      recommendations: recommendations.sort((a, b) => b.matchScore - a.matchScore).slice(0, limit),
      recommendationType: 'rule_based',
      modelStatus: 'fallback'
    };
  } catch (error) {
    console.error('Error in rule-based recommendations:', error);
    throw error;
  }
};

// -----------------------------
// Calculate Rule-based Match Score
// -----------------------------
const calculateRuleBasedMatchScore = (employee, projectRoles, project) => {
  const MATCH_WEIGHTS = {
    skills: 0.5,
    location: 0.15,
    availability: 0.15,
    experience: 0.1,
    certifications: 0.1,
  };

  let score = 0;

  // Skills matching
  const projectSkills = projectRoles.flatMap(r => 
    (r.skills || []).map(s => s.toLowerCase().trim())
  ).filter(skill => skill.length > 0);
  
  const employeeSkills = (employee.skills || [])
    .map(s => {
      if (typeof s === 'string') return s.toLowerCase().trim();
      if (s && typeof s === 'object' && s.name) return s.name.toLowerCase().trim();
      return '';
    })
    .filter(skill => skill.length > 0);
  
  const employeeSkillSet = new Set(employeeSkills);
  let skillMatches = 0;
  projectSkills.forEach(skill => {
    if (employeeSkillSet.has(skill)) skillMatches++;
  });
  
  const skillScore = projectSkills.length > 0 ? skillMatches / projectSkills.length : 0;
  score += skillScore * MATCH_WEIGHTS.skills;

  // Location matching
  let locationScore = 0;
  if (employee.location && project.location) {
    const employeeLocation = employee.location.toLowerCase().trim();
    const projectLocation = project.location.toLowerCase().trim();
    
    if (employeeLocation === projectLocation) {
      locationScore = 1;
    } else if (employeeLocation.includes(projectLocation) || projectLocation.includes(employeeLocation)) {
      locationScore = 0.7;
    } else if (projectLocation.includes('remote') || employeeLocation.includes('remote')) {
      locationScore = 0.5;
    }
  }
  score += locationScore * MATCH_WEIGHTS.location;

  // Availability matching
  let availabilityScore = 0;
  if (project.availability) {
    const projectAvailability = project.availability.toLowerCase();
    if (projectAvailability.includes('flexible') || projectAvailability.includes('remote')) {
      availabilityScore = 0.8;
    } else if (projectAvailability.includes('hybrid')) {
      availabilityScore = 0.6;
    } else {
      availabilityScore = 0.4;
    }
  }
  score += availabilityScore * MATCH_WEIGHTS.availability;

  // Experience matching
  let experienceScore = 0;
  if (employee.experience) {
    const totalMonths = (employee.experience.years || 0) * 12 + (employee.experience.months || 0);
    if (totalMonths >= 24) {
      experienceScore = 1;
    } else if (totalMonths >= 12) {
      experienceScore = 0.7;
    } else if (totalMonths >= 6) {
      experienceScore = 0.4;
    } else {
      experienceScore = 0.2;
    }
  }
  score += experienceScore * MATCH_WEIGHTS.experience;

  // Certifications matching
  const projectCertifications = projectRoles.flatMap(r =>
    (r.certifications || [])
      .filter(c => c && typeof c === "string")
      .map(c => c.toLowerCase().trim())
  );

  const employeeCertSet = new Set(
    (employee.certifications || [])
      .filter(c => c && typeof c === "object" && c.originalName)
      .map(c => c.originalName.toLowerCase().trim())
  );

  let certMatches = 0;
  projectCertifications.forEach(cert => {
    if (employeeCertSet.has(cert)) certMatches++;
  });
  
  const certScore = projectCertifications.length > 0 ? certMatches / projectCertifications.length : 0;
  score += certScore * MATCH_WEIGHTS.certifications;

  // Final score calculation
  score = Math.min(Math.max(score, 0), 1);
  
  // Add minimum base score
  if (employeeSkills.length > 0 || employee.location || employee.experience) {
    const baseScore = 0.1;
    score = Math.max(score, baseScore);
  }
  
  return Math.round(score * 100);
};

// -----------------------------
// Update Model with New Data
// -----------------------------
exports.updateModelWithNewData = async () => {
  try {
    console.log('Updating ML model with new data...');
    await loadTrainingData();
    await buildSimilarityMatrices();
    await trainCollaborativeFiltering();
    console.log('ML model updated successfully');
  } catch (error) {
    console.error('Error updating ML model:', error);
    throw error;
  }
};

// -----------------------------
// Get Model Statistics
// -----------------------------
exports.getModelStatistics = async () => {
  return {
    employees: modelData.employeeVectors.size,
    projects: modelData.projectVectors.size,
    skills: modelData.skillIndex.size,
    interactions: Object.keys(modelData.interactionMatrix).length,
    initialized: modelData.initialized
  };
};

module.exports = exports;