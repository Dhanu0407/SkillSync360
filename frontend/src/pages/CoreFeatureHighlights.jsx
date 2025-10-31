import React from "react";
import "./CoreFeatureHighlights.css";
import withLayout from "../components/hoc/withLayout.jsx";
import {
  Users,
  Briefcase,
  ShieldCheck,
  Bot,
  Sparkles,
  BarChart3,
  CheckCircle,
  Lightbulb,
  TrendingUp,
  Layers,
  FileText,
  MessageSquare,
} from "lucide-react";

const features = [
  {
    id: 1,
    eyebrow: "Employees",
    icon: <Users className="feature-icon" />,
    title: "Empower Employees with Smart Project Matching",
    colorClass: "circle-teal",
    description: [
      "View and edit skills, certifications, and resumes with seamless LinkedIn sync.",
      "AI-driven project recommendations with detailed match scores.",
      "Access the Gig Board to explore internal roles and track applications.",
      "Receive personalized upskilling suggestions based on evolving project needs.",
      "Track growth, completed projects, and learning milestones all in one place.",
    ],
    image:
      "https://copilot.microsoft.com/th/id/BCO.96fe5f70-f5f7-40b0-a621-df2b3581de51.png",
  },
  {
    id: 2,
    eyebrow: "Project Managers",
    icon: <Briefcase className="feature-icon" />,
    title: "Simplify Project Staffing and Talent Discovery",
    description: [
      "Create projects and define roles with precise skill tagging.",
      "Easily discover talent by filtering skills, experience, and availability.",
      "Track assignments and monitor project progress from one place.",
      "Get instant AI recommendations for best-fit team compositions.",
      "View workload balance and availability to prevent overstaffing.",
    ],
    image:
      "https://copilot.microsoft.com/th/id/BCO.a49cdb47-7ad0-40ff-b619-3e1ba39608aa.png",
  },
  {
    id: 3,
    eyebrow: "Admins",
    icon: <ShieldCheck className="feature-icon" />,
    title: "Centralized Management and Insightful Analytics",
    description: [
      "Control user access with role-based permissions.",
      "Track productivity, utilization, and skill gaps with analytics.",
      "Seamlessly integrate SSO, SMTP, and automation tools.",
      "Monitor platform activity and ensure data compliance effortlessly.",
      "Generate real-time reports for leadership and HR decision-making.",
    ],
    image:
      "https://copilot.microsoft.com/th/id/BCO.5b190e8b-2dd1-4978-bb11-cc01ea20ca1c.png",
  },
  {
    id: 4,
    eyebrow: "AI Chatbot Assistant",
    icon: <Bot className="feature-icon" />,
    title: "Your Virtual Support Assistant 24/7",
    description: [
      "Instantly assist employees, managers, and admins with queries.",
      "Offer project suggestions, learning advice, and skill insights.",
      "Provide smart notifications for matches, deadlines, and updates.",
      "Enable natural conversation with multilingual support.",
      "Continuously learns from interactions to offer better responses.",
    ],
    image:
      "https://copilot.microsoft.com/th/id/BCO.37f05214-f838-4109-9e78-e93ac63b6692.png",
  },
  {
    id: 5,
    eyebrow: "Talent Discovery",
    icon: <Sparkles className="feature-icon" />,
    title: "Unlock Hidden Potential Across Your Organization",
    description: [
      "Identify top performers and rising talent with AI-driven analytics.",
      "Connect employees to strategic projects that match their strengths.",
      "Encourage internal mobility and career growth.",
      "Predict skill gaps before they impact project delivery.",
      "Enable proactive retention by aligning interests with opportunities.",
    ],
    image:
      "https://copilot.microsoft.com/th/id/BCO.48a4a5a4-02f3-4e6a-93c8-3dd7081d2e5e.png",
  },
  {
    id: 6,
    eyebrow: "Analytics & Reports",
    icon: <BarChart3 className="feature-icon" />,
    title: "Make Smarter Decisions with Real-Time Insights",
    description: [
      "Visual dashboards show engagement and performance metrics.",
      "Customizable reports tailored for business goals.",
      "Turn workforce data into actionable insights.",
      "Export analytics into Excel, PDF, or Power BI dashboards.",
      "Set automated reporting schedules for key metrics and trends.",
    ],
    image:
      "https://t4.ftcdn.net/jpg/11/23/34/53/360_F_1123345368_RMuycm5auuAORwS66c8V1fO1txEG1S9L.png",
  },
  {
    id: 7,
    eyebrow: "Collaboration Tools",
    icon: <MessageSquare className="feature-icon" />,
    title: "Enhance Team Collaboration and Communication",
    description: [
      "Enable real-time chat and file sharing between project members.",
      "Create discussion threads for tasks, milestones, and goals.",
      "Integrate with Microsoft Teams, Slack, or internal messaging systems.",
      "Receive instant notifications on project updates and role changes.",
      "Boost productivity with transparent communication and shared visibility.",
    ],
    image:
      "https://copilot.microsoft.com/th/id/BCO.b89ab11f-b6cd-49e5-b0f0-52fd7d428208.png",
  },
];

const getLineIcon = (text) => {
  if (text.toLowerCase().includes("ai")) return <Lightbulb className="line-icon" />;
  if (text.toLowerCase().includes("track")) return <TrendingUp className="line-icon" />;
  if (text.toLowerCase().includes("report")) return <FileText className="line-icon" />;
  if (text.toLowerCase().includes("project")) return <Layers className="line-icon" />;
  return <CheckCircle className="line-icon" />;
};

const CoreFeatureHighlights = () => {
  return (
    <section className="core-feature-section">
      <div className="core-feature-header">
        <h1>Core Features</h1>
        <p>
          Transform your organization’s talent management with our comprehensive platform —
          empowering Talent Discovery, Analytics, and Chatbot Assistance with tools
          for collaboration and growth.
        </p>
      </div>

      <div className="core-feature-grid">
        {features.map((feature, index) => (
          <div
            key={feature.id}
            className={`feature-item ${index % 2 === 1 ? "reverse" : ""}`}
          >
            <div className="feature-text">
              <div className="eyebrow-with-icon">
                {feature.icon}
                <span className="eyebrow">{feature.eyebrow}</span>
              </div>

              <p className="feature-title">{feature.title}</p>

              <ul className="feature-bullet-list">
                {feature.description.map((desc, i) => (
                  <li key={i} className="feature-bullet">
                    {getLineIcon(desc)}
                    <span className="feature-bullet-text">{desc}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="feature-image">
              <img src={feature.image} alt={feature.title} />
            </div>
          </div>
        ))}
      </div>
    </section>
  );
};

// Wrap the page with layout so it includes header/footer when visited directly
export default withLayout(CoreFeatureHighlights);
