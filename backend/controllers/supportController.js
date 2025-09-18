const FAQ = require('../models/Faq');

// Get FAQs
// Get FAQs grouped by category
const getFAQs = async (req, res) => {
  try {
    const faqs = await FAQ.find();

    // Group by category (case-insensitive, normalize names)
    const grouped = faqs.reduce((acc, faq) => {
      const cat = faq.category ? faq.category.trim().toLowerCase() : "general";

      // Normalize display name (capitalize first letter)
      const displayCat = cat.charAt(0).toUpperCase() + cat.slice(1);

      if (!acc[displayCat]) acc[displayCat] = [];
      acc[displayCat].push(faq);
      return acc;
    }, {});

    res.status(200).json(grouped);
  } catch (error) {
    res.status(500).json({ message: "Error fetching FAQs" });
  }
};


// Add FAQ
const addFAQ = async (req, res) => {
  try {
    let { question, answer, category } = req.body;

    // Normalize category (trim + lowercase first letter uppercased)
    category = category.trim();
    category = category.charAt(0).toUpperCase() + category.slice(1).toLowerCase();

    const newFAQ = new FAQ({ question, answer, category });
    await newFAQ.save();
    res.status(201).json(newFAQ);
  } catch (error) {
    res.status(500).json({ message: "Error adding FAQ" });
  }
};

// Update FAQ
const updateFAQ = async (req, res) => {
  try {
    const { id } = req.params;
    let { question, answer, category } = req.body;

    const faq = await FAQ.findById(id);
    if (!faq) return res.status(404).json({ message: "FAQ not found" });

    faq.question = question || faq.question;
    faq.answer = answer || faq.answer;

    if (category) {
      category = category.trim();
      faq.category =
        category.charAt(0).toUpperCase() + category.slice(1).toLowerCase();
    }

    const updatedFAQ = await faq.save();
    res.status(200).json(updatedFAQ);
  } catch (error) {
    res.status(500).json({ message: "Error updating FAQ" });
  }
};

// Delete FAQ
const deleteFAQ = async (req, res) => {
  try {
    const { id } = req.params;

    const deletedFAQ = await FAQ.findByIdAndDelete(id);

    if (!deletedFAQ) {
      return res.status(404).json({ message: "FAQ not found" });
    }

    res.status(200).json({ message: "FAQ deleted successfully" });
  } catch (error) {
    res.status(500).json({ message: "Error deleting FAQ" });
  }
};

module.exports = { getFAQs, addFAQ, updateFAQ, deleteFAQ };
