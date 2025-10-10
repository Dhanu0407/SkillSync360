// [file name]: mlRecommendationController.js
const mongoose = require("mongoose");
const tf = require('@tensorflow/tfjs-node');
const natural = require('natural');
const { TfIdf } = natural;
const cosineSimilarity = require('compute-cosine-similarity');

// Import your models (make sure these are defined)
const Employee = require('../models/Employee');
const Project = require('../models/Project');
const Application = require('../models/Application');

// In-memory storage for model data (in production, use Redis or database)
let modelData = {
  employeeVectors: new Map(),
  projectVectors: new Map(),
  skillIndex: new Map(),
  projectIndex: new Map(),
  similarityMatrix: null,
  interactionMatrix: {}
};

// -----------------------------
// ML Model Configuration
// -----------------------------
const MODEL_CONFIG = {
  vectorDimensions: 50,
  minSimilarity: 0.1,
  maxRecommendations: 100,
  contentWeight: 0.6,
  collaborativeWeight: 0.4
};

// -----------------------------
// Initialize ML Recommendation System
// -----------------------------
exports.initializeRecommendationSystem = async () => {
  try {
    console.log('Initializing ML Recommendation System...');
    
    // Load and preprocess data
    await loadTrainingData();
    
    // Build similarity matrices
    await buildSimilarityMatrices();
    
    // Train collaborative filtering model
    await trainCollaborativeFiltering();
    
    console.log('ML Recommendation System initialized successfully');
  } catch (error) {
    console.error('Error initializing recommendation system:', error);
  }
};

// -----------------------------
// Load and Preprocess Training Data
// -----------------------------
const loadTrainingData = async () => {
  try {
    // Load employees with applications
    const employees = await Employee.find()
      .populate('userId', 'firstName lastName')
      .populate('currentProject')
      .populate('skills');

    // Load projects with applications
    const projects = await Project.find({ status: 'Active' })
      .populate('rolesRequired')
      .populate('assignedEmployees');

    // Load application history for collaborative filtering
    const applications = await Application.find()
      .populate('employeeId')
      .populate('projectId');

    // Build skill vocabulary
    await buildSkillVocabulary(employees, projects);
    
    // Generate feature vectors
    await generateFeatureVectors(employees, projects, applications);
    
    console.log(`Loaded ${employees.length} employees, ${projects.length} projects, ${applications.length} applications`);
  } catch (error) {
    console.error('Error loading training data:', error);
    throw error;
  }
};

// -----------------------------
// Build Skill Vocabulary
// -----------------------------
const buildSkillVocabulary = async (employees, projects) => {
  const skillSet = new Set();
  
  // Extract skills from employees
  employees.forEach(employee => {
    if (employee.skills && Array.isArray(employee.skills)) {
      employee.skills.forEach(skill => {
        const skillName = extractSkillName(skill);
        if (skillName) skillSet.add(skillName);
      });
    }
  });
  
  // Extract skills from projects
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
  
  // Convert to indexed map
  const skillArray = Array.from(skillSet);
  modelData.skillIndex = new Map(skillArray.map((skill, index) => [skill, index]));
  
  console.log(`Built vocabulary with ${skillArray.length} unique skills`);
};

// -----------------------------
// Extract Skill Name from Different Formats
// -----------------------------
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

// -----------------------------
// Generate Feature Vectors using TF-IDF
// -----------------------------
const generateFeatureVectors = async (employees, projects, applications) => {
  try {
    // Initialize TF-IDF
    const tfidf = new TfIdf();
    
    // Prepare documents for TF-IDF
    const documents = [];
    
    // Add employee skill profiles
    employees.forEach(employee => {
      const skills = extractAllSkills(employee);
      if (skills.length > 0) {
        const doc = skills.join(' ');
        documents.push(doc);
        tfidf.addDocument(doc);
      }
    });
    
    // Add project skill requirements
    projects.forEach(project => {
      const skills = extractProjectSkills(project);
      if (skills.length > 0) {
        const doc = skills.join(' ');
        documents.push(doc);
        tfidf.addDocument(doc);
      }
    });
    
    // Generate vectors for employees
    employees.forEach((employee, index) => {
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
    
    // Generate vectors for projects
    projects.forEach((project, index) => {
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

// -----------------------------
// Extract All Skills from Employee
// -----------------------------
const extractAllSkills = (employee) => {
  const skills = new Set();
  
  if (employee.skills && Array.isArray(employee.skills)) {
    employee.skills.forEach(skill => {
      const skillName = extractSkillName(skill);
      if (skillName) skills.add(skillName);
    });
  }
  
  // Add interests as soft skills
  if (employee.interests && Array.isArray(employee.interests)) {
    employee.interests.forEach(interest => {
      skills.add(interest.toLowerCase().trim());
    });
  }
  
  return Array.from(skills);
};

// -----------------------------
// Extract Project Skills
// -----------------------------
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
  
  // Add department as context
  if (project.department) {
    skills.add(project.department.toLowerCase().trim());
  }
  
  return Array.from(skills);
};

// -----------------------------
// Generate TF-IDF Vector
// -----------------------------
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
  
  // Normalize vector
  return normalizeVector(vector);
};

// -----------------------------
// Normalize Vector
// -----------------------------
const normalizeVector = (vector) => {
  const magnitude = Math.sqrt(vector.reduce((sum, val) => sum + val * val, 0));
  if (magnitude === 0) return vector;
  return vector.map(val => val / magnitude);
};

// -----------------------------
// Build Similarity Matrices
// -----------------------------
const buildSimilarityMatrices = async () => {
  try {
    console.log('Building similarity matrices...');
    
    const employeeIds = Array.from(modelData.employeeVectors.keys());
    const projectIds = Array.from(modelData.projectVectors.keys());
    
    // Build employee-employee similarity matrix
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
    
    // Build project-project similarity matrix
    const projectSimilarity = {};
    for (let i = 0; i < projectIds.length; i++) {
      projectSimilarity[projectIds[i]] = {};
      const vecA = modelData.projectVectors.get(projectIds[i]).vector;
      
      for (let j = 0; j < projectIds.length; j++) {
        if (i !== j) {
          const vecB = modelData.projectVectors.get(projectIds[j]).vector;
          const similarity = calculateCosineSimilarity(vecA, vecB);
          projectSimilarity[projectIds[i]][projectIds[j]] = similarity;
        }
      }
    }
    
    modelData.similarityMatrix = {
      employeeSimilarity,
      projectSimilarity
    };
    
    console.log('Similarity matrices built successfully');
  } catch (error) {
    console.error('Error building similarity matrices:', error);
    throw error;
  }
};

// -----------------------------
// Calculate Cosine Similarity
// -----------------------------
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

// -----------------------------
// Train Collaborative Filtering Model
// -----------------------------
const trainCollaborativeFiltering = async () => {
  try {
    console.log('Training collaborative filtering model...');
    
    // Load application data for collaborative filtering
    const applications = await Application.find()
      .select('employeeId projectId status appliedAt')
      .populate('employeeId', 'userId')
      .populate('projectId', 'title');
    
    // Build user-item matrix (simplified)
    const interactionMatrix = {};
    
    applications.forEach(app => {
      const employeeId = app.employeeId._id.toString();
      const projectId = app.projectId._id.toString();
      
      if (!interactionMatrix[employeeId]) {
        interactionMatrix[employeeId] = {};
      }
      
      // Weight interactions based on status and recency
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
      
      // Apply time decay for older applications
      const daysSinceApplication = (new Date() - app.appliedAt) / (1000 * 60 * 60 * 24);
      const timeDecay = Math.exp(-daysSinceApplication / 30); // 30-day half-life
      
      interactionMatrix[employeeId][projectId] = weight * timeDecay;
    });
    
    modelData.interactionMatrix = interactionMatrix;
    
    console.log('Collaborative filtering model trained successfully');
  } catch (error) {
    console.error('Error training collaborative filtering model:', error);
    throw error;
  }
};

// -----------------------------
// Hybrid Recommendation: Content-Based + Collaborative Filtering
// -----------------------------
exports.getMLProjectRecommendations = async (req, res) => {
  try {
    const userId = req.user._id;
    const { limit = 20, minConfidence = 0.3 } = req.query;
    
    const employee = await Employee.findOne({ userId });
    if (!employee) {
      return res.status(404).json({ message: "Employee profile not found" });
    }
    
    const employeeId = employee._id.toString();
    
    // Get content-based recommendations
    const contentBasedRecs = await getContentBasedRecommendations(employeeId, parseInt(limit) * 2);
    
    // Get collaborative filtering recommendations
    const collaborativeRecs = await getCollaborativeRecommendations(employeeId, parseInt(limit) * 2);
    
    // Hybrid fusion
    const hybridRecommendations = fuseRecommendations(
      contentBasedRecs, 
      collaborativeRecs, 
      parseInt(limit)
    );
    
    // Filter by confidence
    const filteredRecommendations = hybridRecommendations.filter(
      rec => rec.confidence >= minConfidence
    );
    
    // Enrich with project details
    const enrichedRecommendations = await enrichRecommendationsWithProjectDetails(
      filteredRecommendations
    );
    
    res.json({
      recommendations: enrichedRecommendations,
      total: enrichedRecommendations.length,
      modelType: 'hybrid_ml',
      confidenceThreshold: minConfidence
    });
    
  } catch (error) {
    console.error('Error in ML project recommendations:', error);
    res.status(500).json({ 
      message: "Error generating ML recommendations", 
      error: error.message 
    });
  }
};

// -----------------------------
// Content-Based Recommendations
// -----------------------------
const getContentBasedRecommendations = async (employeeId, limit) => {
  const recommendations = [];
  const employeeVector = modelData.employeeVectors.get(employeeId);
  
  if (!employeeVector) {
    return recommendations;
  }
  
  // Compare with all projects
  for (const [projectId, projectData] of modelData.projectVectors) {
    const similarity = calculateCosineSimilarity(
      employeeVector.vector, 
      projectData.vector
    );
    
    if (similarity > MODEL_CONFIG.minSimilarity) {
      recommendations.push({
        projectId,
        similarity,
        confidence: similarity,
        type: 'content_based',
        reasoning: generateMLReasoning(employeeVector, projectData, similarity)
      });
    }
  }
  
  // Sort and limit
  return recommendations
    .sort((a, b) => b.similarity - a.similarity)
    .slice(0, limit);
};

// -----------------------------
// Collaborative Filtering Recommendations
// -----------------------------
const getCollaborativeRecommendations = async (employeeId, limit) => {
  const recommendations = [];
  const userInteractions = modelData.interactionMatrix[employeeId] || {};
  
  // Find similar employees
  const similarEmployees = findSimilarEmployees(employeeId, 10);
  
  // Aggregate project preferences from similar employees
  const projectScores = {};
  
  similarEmployees.forEach(simEmployee => {
    const simEmployeeId = simEmployee.employeeId;
    const similarity = simEmployee.similarity;
    const simInteractions = modelData.interactionMatrix[simEmployeeId] || {};
    
    for (const [projectId, score] of Object.entries(simInteractions)) {
      if (!userInteractions[projectId]) { // Only recommend unseen projects
        if (!projectScores[projectId]) {
          projectScores[projectId] = 0;
        }
        projectScores[projectId] += score * similarity;
      }
    }
  });
  
  // Convert to recommendations
  for (const [projectId, score] of Object.entries(projectScores)) {
    const confidence = Math.min(1, score / similarEmployees.length);
    
    recommendations.push({
      projectId,
      score,
      confidence,
      type: 'collaborative',
      reasoning: `Recommended by ${similarEmployees.length} similar employees`
    });
  }
  
  return recommendations
    .sort((a, b) => b.score - a.score)
    .slice(0, limit);
};

// -----------------------------
// Find Similar Employees
// -----------------------------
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

// -----------------------------
// Fuse Recommendations
// -----------------------------
const fuseRecommendations = (contentRecs, collaborativeRecs, limit) => {
  const fusedMap = new Map();
  
  // Add content-based recommendations
  contentRecs.forEach(rec => {
    const key = rec.projectId;
    fusedMap.set(key, {
      ...rec,
      fusedScore: rec.confidence * MODEL_CONFIG.contentWeight
    });
  });
  
  // Add and fuse collaborative recommendations
  collaborativeRecs.forEach(rec => {
    const key = rec.projectId;
    const existing = fusedMap.get(key);
    
    if (existing) {
      existing.fusedScore += rec.confidence * MODEL_CONFIG.collaborativeWeight;
      existing.types = ['hybrid'];
    } else {
      fusedMap.set(key, {
        ...rec,
        fusedScore: rec.confidence * MODEL_CONFIG.collaborativeWeight,
        types: [rec.type]
      });
    }
  });
  
  return Array.from(fusedMap.values())
    .map(rec => ({
      ...rec,
      confidence: rec.fusedScore
    }))
    .sort((a, b) => b.confidence - a.confidence)
    .slice(0, limit);
};

// -----------------------------
// Generate ML Reasoning
// -----------------------------
const generateMLReasoning = (employeeData, projectData, similarity) => {
  const reasons = [];
  
  // Skill overlap reasoning
  const employeeSkills = new Set(employeeData.skills);
  const projectSkills = new Set(projectData.skills);
  const commonSkills = [...employeeSkills].filter(skill => projectSkills.has(skill));
  
  if (commonSkills.length > 0) {
    reasons.push(`Matches ${commonSkills.length} required skills`);
  }
  
  // Similarity score reasoning
  if (similarity > 0.8) {
    reasons.push("Very high skill compatibility");
  } else if (similarity > 0.6) {
    reasons.push("High skill compatibility");
  } else if (similarity > 0.4) {
    reasons.push("Good skill compatibility");
  }
  
  return reasons.join(', ');
};

// -----------------------------
// Enrich Recommendations with Project Details
// -----------------------------
const enrichRecommendationsWithProjectDetails = async (recommendations) => {
  const projectIds = recommendations.map(rec => new mongoose.Types.ObjectId(rec.projectId));
  
  const projects = await Project.find({ _id: { $in: projectIds } })
    .select('title description department location availability rolesRequired startDate endDate');
  
  const projectMap = new Map();
  projects.forEach(project => {
    projectMap.set(project._id.toString(), project);
  });
  
  return recommendations.map(rec => {
    const project = projectMap.get(rec.projectId);
    return {
      ...rec,
      project: project ? {
        _id: project._id,
        title: project.title,
        description: project.description,
        department: project.department,
        location: project.location,
        availability: project.availability,
        rolesRequired: project.rolesRequired,
        startDate: project.startDate,
        endDate: project.endDate
      } : null
    };
  }).filter(rec => rec.project !== null);
};

// -----------------------------
// ML-based Talent Recommendations for Managers
// -----------------------------
exports.getMLTalentRecommendations = async (req, res) => {
  try {
    const { projectId } = req.params;
    const { limit = 20, minConfidence = 0.3 } = req.query;
    
    const project = await Project.findById(projectId);
    if (!project) {
      return res.status(404).json({ message: "Project not found" });
    }
    
    const projectData = modelData.projectVectors.get(projectId);
    if (!projectData) {
      return res.status(400).json({ message: "Project not available for ML recommendations" });
    }
    
    // Find similar employees
    const recommendations = [];
    
    for (const [employeeId, employeeData] of modelData.employeeVectors) {
      const similarity = calculateCosineSimilarity(
        projectData.vector,
        employeeData.vector
      );
      
      if (similarity > MODEL_CONFIG.minSimilarity) {
        recommendations.push({
          employeeId,
          similarity,
          confidence: similarity,
          type: 'content_based',
          reasoning: generateTalentMLReasoning(employeeData, projectData, similarity)
        });
      }
    }
    
    // Sort and limit
    const sortedRecommendations = recommendations
      .sort((a, b) => b.confidence - a.confidence)
      .slice(0, parseInt(limit))
      .filter(rec => rec.confidence >= minConfidence);
    
    // Enrich with employee details
    const enrichedRecommendations = await enrichTalentRecommendations(sortedRecommendations);
    
    res.json({
      project: {
        _id: project._id,
        title: project.title,
        department: project.department
      },
      recommendations: enrichedRecommendations,
      total: enrichedRecommendations.length,
      modelType: 'ml_content_based'
    });
    
  } catch (error) {
    console.error('Error in ML talent recommendations:', error);
    res.status(500).json({ 
      message: "Error generating ML talent recommendations", 
      error: error.message 
    });
  }
};

// -----------------------------
// Generate Talent ML Reasoning
// -----------------------------
const generateTalentMLReasoning = (employeeData, projectData, similarity) => {
  const reasons = [];
  
  const employeeSkills = new Set(employeeData.skills);
  const projectSkills = new Set(projectData.skills);
  const commonSkills = [...employeeSkills].filter(skill => projectSkills.has(skill));
  
  if (commonSkills.length > 0) {
    reasons.push(`Has ${commonSkills.length} of required skills`);
  }
  
  if (similarity > 0.7) {
    reasons.push("Excellent skill match");
  }
  
  if (employeeData.experience) {
    const totalMonths = (employeeData.experience.years || 0) * 12 + (employeeData.experience.months || 0);
    if (totalMonths > 24) {
      reasons.push("Extensive experience");
    }
  }
  
  return reasons.join(', ');
};

// -----------------------------
// Enrich Talent Recommendations
// -----------------------------
const enrichTalentRecommendations = async (recommendations) => {
  const employeeIds = recommendations.map(rec => new mongoose.Types.ObjectId(rec.employeeId));
  
  const employees = await Employee.find({ _id: { $in: employeeIds } })
    .populate('userId', 'firstName lastName email')
    .populate('currentProject', 'title');
  
  const employeeMap = new Map();
  employees.forEach(employee => {
    employeeMap.set(employee._id.toString(), employee);
  });
  
  return recommendations.map(rec => {
    const employee = employeeMap.get(rec.employeeId);
    return {
      ...rec,
      employee: employee ? {
        _id: employee._id,
        userId: employee.userId._id,
        name: `${employee.userId.firstName} ${employee.userId.lastName}`,
        email: employee.userId.email,
        skills: employee.skills,
        location: employee.location,
        experience: employee.workExperience || employee.experience,
        currentProject: employee.currentProject
      } : null
    };
  }).filter(rec => rec.employee !== null);
};

// -----------------------------
// Update Model with New Data
// -----------------------------
exports.updateModelWithNewData = async (req, res) => {
  try {
    console.log('Updating ML model with new data...');
    
    await loadTrainingData();
    await buildSimilarityMatrices();
    await trainCollaborativeFiltering();
    
    res.json({ 
      message: 'ML model updated successfully',
      statistics: {
        employees: modelData.employeeVectors.size,
        projects: modelData.projectVectors.size,
        skills: modelData.skillIndex.size
      }
    });
    
  } catch (error) {
    console.error('Error updating ML model:', error);
    res.status(500).json({ 
      message: "Error updating ML model", 
      error: error.message 
    });
  }
};

// -----------------------------
// Get Model Statistics
// -----------------------------
exports.getModelStatistics = async (req, res) => {
  try {
    res.json({
      employees: modelData.employeeVectors.size,
      projects: modelData.projectVectors.size,
      skills: modelData.skillIndex.size,
      similarityMatrices: {
        employees: Object.keys(modelData.similarityMatrix?.employeeSimilarity || {}).length,
        projects: Object.keys(modelData.similarityMatrix?.projectSimilarity || {}).length
      },
      interactions: Object.keys(modelData.interactionMatrix || {}).length
    });
  } catch (error) {
    console.error('Error getting model statistics:', error);
    res.status(500).json({ 
      message: "Error getting model statistics", 
      error: error.message 
    });
  }
};

module.exports = exports;