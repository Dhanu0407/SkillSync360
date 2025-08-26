import FAQ from "../models/Faq.js";



//Get FAQs
export const getFAQs = async (req, res) => {
  try {
    const faqs = await FAQ.find();
    res.status(200).json(faqs);
  } catch (error) {
    res.status(500).json({ message: "Error fetching FAQs" });
  }
};

//Add FAQ
export const addFAQ = async (req, res) => {
    try {
        const { question, answer, category } = req.body;
        const newFAQ = new FAQ({ question, answer, category });
        await newFAQ.save();
        res.status(201).json(newFAQ);
    } catch (error) {
        res.status(500).json({ message: "Error adding FAQ" });
    }   
}