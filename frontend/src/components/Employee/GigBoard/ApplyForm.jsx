import React, { useState, useEffect } from "react";
import EmployeeService from "../../../services/EmployeeService";

const ApplyForm = ({ prefillRole = "", onSuccess,jobPostId }) => {
  const [form, setForm] = useState({
    desiredRole: prefillRole,
    whyEligible: "",
    reasonForPromotion: "",
    prevExperience: false,
    achievements: "",
    experienceDetails: ""
  });

  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");

  useEffect(() => {
    setForm((prev) => ({ ...prev, desiredRole: prefillRole }));
  }, [prefillRole]);

  useEffect(() => {
    if (!message) return;
    const timer = setTimeout(() => setMessage(""), 5000);
    return () => clearTimeout(timer);
  }, [message]);

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setForm({ ...form, [name]: type === "checkbox" ? checked : value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setMessage("");

    try {
      const payload = {
        ...form,
        jobPostId,
        achievements: form.achievements
          ? form.achievements.split(",").map((a) => a.trim())
          : []
      };

      await EmployeeService.apply(payload);


      setForm({
        desiredRole: prefillRole,
        whyEligible: "",
        reasonForPromotion: "",
        prevExperience: false,
        achievements: "",
        experienceDetails: ""
      });

      if (onSuccess) {
        onSuccess("✅ Application submitted successfully!");
      } else {
       
        setMessage("✅ Application submitted successfully!");
      }

    } catch (err) {
      console.error("Submit error:", err.response?.data || err.message);
      setMessage("❌ Failed to submit application.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div>
      <form onSubmit={handleSubmit}>
        <div>
          <label>Desired Role</label>
          <input
            type="text"
            name="desiredRole"
            value={form.desiredRole}
            onChange={handleChange}
            required
            readOnly
          />
        </div>

        <div>
          <label>Why are you eligible?</label>
          <textarea
            name="whyEligible"
            value={form.whyEligible}
            onChange={handleChange}
            required
          />
        </div>

        <div>
          <label>Reason for Promotion</label>
          <textarea
            name="reasonForPromotion"
            value={form.reasonForPromotion}
            onChange={handleChange}
          />
        </div>

        <div>
          <label>Achievements (comma separated)</label>
          <input
            type="text"
            name="achievements"
            value={form.achievements}
            onChange={handleChange}
          />
        </div>

        <div>
          <label>Experience Details</label>
          <textarea
            name="experienceDetails"
            value={form.experienceDetails}
            onChange={handleChange}
          />
        </div>

        <div>
          <label>
            <input
              type="checkbox"
              name="prevExperience"
              checked={form.prevExperience}
              onChange={handleChange}
            />
            Previous Experience?
          </label>
        </div>

        <button type="submit" disabled={loading}>
          {loading ? "Submitting..." : "Submit Application"}
        </button>
      </form>

      {message && (
        <p
          style={{
            color: message.includes("✅") ? "green" : "red",
            fontWeight: "bold",
            marginTop: "10px"
          }}
        >
          {message}
        </p>
      )}
    </div>
  );
};

export default ApplyForm;
