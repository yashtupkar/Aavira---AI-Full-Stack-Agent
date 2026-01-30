import { useEffect, useRef, useState } from "react";
import { motion } from "framer-motion";
import { Helmet } from "react-helmet";
import Layout from "../layout/layout";
import Footer from "../components/globalComponents/Footer";
import ColorBends from "../ReactBits/ColorBends";
import axios from "axios";
import { useNavigate, useSearchParams } from "react-router-dom";
import { Mail, ArrowRight, UploadCloud, CheckCircle2 } from "lucide-react";

const ROLE_DETAILS = {
  "frontend-architect": {
    label: "Frontend Architect",
    fullLabel: "Frontend Architect / UX Engineer (1-3 Yrs)",
    description: "Shape the future of our browser-based IDE. You'll optimize the Monaco Editor, build real-time collaboration features (CRDTs), and craft pixel-perfect UI experiences.",
    skills: [
      "Advanced React (Re-renders, Virtual DOM)",
      "State Management (Redux/Zustand)",
      "WebSockets, PWA, Service Workers",
      "Pixel-Perfect Design (Tailwind, Framer Motion)",
    ],
  },
  "ai-engineer": {
    label: "AI ML Engineer",
    fullLabel: "AI ML Engineer (LLM Ops & RAG) (1-3 Yrs)",
    description: "Build our proprietary AI capabilities. You will design RAG pipelines, fine-tune models on code datasets, and create evaluation frameworks to benchmark performance.",
    skills: [
      "Python / TypeScript AI Pipelines",
      "LangChain, LlamaIndex, Vector DBs",
      "RAG Architecture & Fine-tuning",
      "Prompt Engineering & Evaluation",
    ],
  },
  "devops-engineer": {
    label: "DevOps Engineer",
    fullLabel: "Cloud & DevOps Engineer (1-3 Yrs)",
    description: "Scale our infrastructure to support thousands of concurrent users. Focus on securing WebContainers, optimizing database queries, and automating CI/CD pipelines.",
    skills: [
      "AWS / GCP Infrastructure",
      "Docker & Kubernetes",
      "CI/CD Pipelines (GitHub Actions)",
      "Security & Container Isolation",
    ],
  },
 
};

export default function ProfileForm() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const urlRole = searchParams.get("role");
  const apiURL =
    import.meta.env.VITE_BASE_URL ||
    (typeof window !== "undefined" && window.location.hostname === "localhost"
      ? "http://localhost:5000"
      : "");

  const resumeInputRef = useRef(null);
  const photoInputRef = useRef(null);

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitStatus, setSubmitStatus] = useState({
    success: false,
    message: "",
    show: false,
  });
  const [resumeUploading, setResumeUploading] = useState(false);
  const [photoUploading, setPhotoUploading] = useState(false);
  const [resumeFileName, setResumeFileName] = useState("");
  const [photoFileName, setPhotoFileName] = useState("");

  const [formData, setFormData] = useState({
    name: "",
    email: "",
    mobile: "",
    location: "",
    role: "frontend-architect",
    coverLetter: "",
    resumeUrl: "",
    photoUrl: "",
  });

  const [activeSection, setActiveSection] = useState("personal");
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    if (urlRole && ROLE_DETAILS[urlRole]) {
      setFormData((prev) => ({ ...prev, role: urlRole }));
    }
  }, [urlRole]);

  useEffect(() => {
    const required = [
      "name",
      "email",
      "mobile",
      "location",
      "role",
      "coverLetter",
      "resumeUrl",
    ];
    const filled = required.filter((k) =>
      Boolean(formData[k] && String(formData[k]).trim().length > 0)
    ).length;
    setProgress(Math.round((filled / required.length) * 100));
  }, [formData]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const uploadFile = async (file) => {
    const data = new FormData();
    data.append("file", file);
    const res = await axios.post(`${apiURL}/upload`, data, {
      headers: { "Content-Type": "multipart/form-data" },
    });
    return res.data?.url;
  };

  const handleResumeSelect = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const ext = file.name.split(".").pop()?.toLowerCase();
    if (!(ext && ["pdf"].includes(ext))) {
      setSubmitStatus({
        success: false,
        message: "Only PDF resumes are accepted.",
        show: true,
      });
      return;
    }
    if (file.size > 10 * 1024 * 1024) {
      setSubmitStatus({
        success: false,
        message: "File too large. Max 10MB.",
        show: true,
      });
      return;
    }
    setResumeFileName(file.name);
    setResumeUploading(true);
    try {
      const url = await uploadFile(file);
      setFormData((prev) => ({ ...prev, resumeUrl: url }));
    } catch (err) {
      const msg =
        err?.response?.data?.error || err?.message || "Resume upload failed";
      setSubmitStatus({ success: false, message: msg, show: true });
    } finally {
      setResumeUploading(false);
    }
  };

  const handlePhotoSelect = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const ext = file.name.split(".").pop()?.toLowerCase();
    if (!(ext && ["jpg", "jpeg", "png", "gif"].includes(ext))) {
      setSubmitStatus({
        success: false,
        message: "Unsupported image type. Use JPG, PNG or GIF.",
        show: true,
      });
      return;
    }
    if (file.size > 10 * 1024 * 1024) {
      setSubmitStatus({
        success: false,
        message: "Image too large. Max 10MB.",
        show: true,
      });
      return;
    }
    setPhotoFileName(file.name);
    setPhotoUploading(true);
    try {
      const url = await uploadFile(file);
      setFormData((prev) => ({ ...prev, photoUrl: url }));
    } catch (err) {
      const msg =
        err?.response?.data?.error || err?.message || "Photo upload failed";
      setSubmitStatus({ success: false, message: msg, show: true });
    } finally {
      setPhotoUploading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (isSubmitting) return;

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (
      !formData.name ||
      !emailRegex.test(formData.email) ||
      !formData.mobile ||
      !formData.resumeUrl
    ) {
      setSubmitStatus({
        success: false,
        message: "Please complete all required fields.",
        show: true,
      });
      return;
    }

    setIsSubmitting(true);
    setSubmitStatus({ success: false, message: "", show: false });
    try {
      const payload = {
        name: formData.name,
        email: formData.email,
        phone: formData.mobile,
        subject: `Join Us Application – ${formData.role}`,
        message: `Location: ${formData.location}\nRole: ${formData.role}\nResume: ${formData.resumeUrl}\nPhoto: ${formData.photoUrl}\n\nCover Letter:\n${formData.coverLetter}`,
      };

      const res = await axios.post(`${apiURL}/api/contact`, payload);
      if (res.data?.success) {
        setSubmitStatus({
          success: true,
          message: "Application submitted! We’ll reach out soon.",
          show: true,
        });
        setFormData({
          name: "",
          email: "",
          mobile: "",
          location: "",
          role: "frontend-architect",
          coverLetter: "",
          resumeUrl: "",
          photoUrl: "",
        });
      } else {
        setSubmitStatus({
          success: false,
          message: res.data?.error || "Submission failed.",
          show: true,
        });
      }
    } catch (err) {
      const msg =
        err?.response?.data?.error ||
        err?.message ||
        "Server error. Please try again later.";
      setSubmitStatus({ success: false, message: msg, show: true });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Layout>
      <Helmet>
        <title>Join Us – Devplex</title>
      </Helmet>

      <section className="relative pt-32 pb-16 lg:pt-48 lg:pb-24 overflow-hidden">
        <div className="absolute inset-0 -z-10">
          <ColorBends />
          <div className="absolute inset-0 bg-black/40 backdrop-blur-[2px]" />
          <div className="absolute inset-0 bg-gradient-to-b from-transparent via-transparent to-white dark:to-black" />
        </div>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center relative z-10">
          <h1 className="text-5xl md:text-7xl font-bold text-white tracking-tight mb-6">
            Join <span className="text-transparent bg-clip-text bg-gradient-to-r from-indigo-400 to-purple-400">Devplex</span>
          </h1>
          <p className="max-w-2xl mx-auto text-lg md:text-xl text-zinc-300">
            Help us build the AI-powered future of software creation.
          </p>
          <div className="mt-8 flex items-center justify-center gap-4">
            <button
              onClick={() => navigate("/careers")}
              className="px-6 py-3 rounded-full bg-white text-black font-semibold hover:bg-gray-100 transition-all hover:scale-105"
            >
              View Roles
            </button>
            <a
              href="mailto:careers@devplex.ai"
              className="px-6 py-3 rounded-full bg-white/5 border border-white/10 text-white font-medium hover:bg-white/10 transition-all hover:scale-105 flex items-center gap-2 backdrop-blur-sm"
            >
              <Mail size={18} /> Contact Hiring
            </a>
          </div>
        </div>
      </section>

      <section className="px-4 sm:px-6 lg:px-8 pb-24">
        <div className="max-w-5xl mx-auto bg-white/80 dark:bg-zinc-900/60 backdrop-blur-xl rounded-3xl border border-white/20 dark:border-zinc-800 shadow-2xl overflow-hidden ring-1 ring-black/5 dark:ring-white/10">
          <div className="p-6 border-b border-gray-200 dark:border-zinc-800 flex items-center justify-between">
            <div>
              <h2 className="text-xl font-bold text-gray-900 dark:text-white">
                Application
              </h2>
              <p className="text-sm text-gray-600 dark:text-gray-400">
                Fill out your details and upload your resume
              </p>
            </div>
            <div className="text-sm text-indigo-600 dark:text-indigo-400">
              Progress: {progress}%
            </div>
          </div>

          <form onSubmit={handleSubmit} className="p-6 space-y-6">
            {submitStatus.show && (
              <div
                className={`p-4 rounded-xl text-sm font-medium ${submitStatus.success
                  ? "bg-green-500/10 border border-green-500/20 text-green-600 dark:text-green-400"
                  : "bg-red-500/10 border border-red-500/20 text-red-600 dark:text-red-400"
                  }`}
              >
                {submitStatus.message}
              </div>
            )}

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                  Full Name*
                </label>
                <input
                  name="name"
                  value={formData.name}
                  onChange={handleChange}
                  type="text"
                  className="w-full px-4 py-2.5 rounded-lg bg-white dark:bg-zinc-950 border border-gray-300 dark:border-zinc-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                  Email*
                </label>
                <input
                  name="email"
                  value={formData.email}
                  onChange={handleChange}
                  type="email"
                  className="w-full px-4 py-2.5 rounded-lg bg-white dark:bg-zinc-950 border border-gray-300 dark:border-zinc-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                  Mobile*
                </label>
                <input
                  name="mobile"
                  value={formData.mobile}
                  onChange={handleChange}
                  type="text"
                  className="w-full px-4 py-2.5 rounded-lg bg-white dark:bg-zinc-950 border border-gray-300 dark:border-zinc-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                  Location*
                </label>
                <input
                  name="location"
                  value={formData.location}
                  onChange={handleChange}
                  type="text"
                  className="w-full px-4 py-2.5 rounded-lg bg-white dark:bg-zinc-950 border border-gray-300 dark:border-zinc-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-1 gap-6">
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-3">
                  Select Role*
                </label>
                <div className="flex flex-wrap gap-2 mb-4">
                  {Object.entries(ROLE_DETAILS).map(([key, details]) => (
                    <button
                      key={key}
                      type="button"
                      onClick={() =>
                        setFormData((prev) => ({ ...prev, role: key }))
                      }
                      className={`px-4 py-2 rounded-full text-sm font-medium transition-all ${formData.role === key
                        ? "bg-indigo-600 text-white shadow-md shadow-indigo-500/20"
                        : "bg-gray-100 dark:bg-zinc-800 text-gray-600 dark:text-gray-400 hover:bg-gray-200 dark:hover:bg-zinc-700"
                        }`}
                    >
                      {details.label}
                    </button>
                  ))}
                </div>

                {/* Skills Display */}
                {formData.role && ROLE_DETAILS[formData.role] && (
                  <div className="bg-indigo-50 dark:bg-indigo-900/10 border border-indigo-100 dark:border-indigo-500/10 rounded-xl p-4">
                    <div className="text-sm font-bold text-indigo-900 dark:text-indigo-100 mb-1">
                      {ROLE_DETAILS[formData.role].fullLabel}
                    </div>
                    <p className="text-sm text-indigo-700 dark:text-indigo-300 mb-4 leading-relaxed">
                      {ROLE_DETAILS[formData.role].description}
                    </p>
                    <div className="text-xs font-semibold text-indigo-900 dark:text-indigo-200 uppercase tracking-wider mb-2">
                      Required Skills
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                      {ROLE_DETAILS[formData.role].skills.map((skill, i) => (
                        <div
                          key={i}
                          className="flex items-center gap-2 text-sm text-indigo-800 dark:text-indigo-300"
                        >
                          <CheckCircle2 size={14} className="shrink-0" />
                          <span>{skill}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                Cover Letter*
              </label>
              <textarea
                name="coverLetter"
                value={formData.coverLetter}
                onChange={handleChange}
                rows={5}
                className="w-full px-4 py-2.5 rounded-lg bg-white dark:bg-zinc-950 border border-gray-300 dark:border-zinc-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500"
                placeholder="Tell us about yourself, your experience, and why you’d like to join."
              />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-3">
                  Upload Resume*
                </label>
                <div
                  onClick={() => resumeInputRef.current?.click()}
                  className="border-2 border-dashed rounded-lg p-6 text-center cursor-pointer border-gray-300 dark:border-zinc-700 hover:border-indigo-500 transition-colors"
                >
                  <div className="flex flex-col items-center">
                    <UploadCloud className="w-6 h-6 text-gray-500 dark:text-gray-400 mb-2" />
                    <div className="text-sm text-gray-600 dark:text-gray-400">
                      Click to upload PDF
                    </div>
                    {resumeFileName && (
                      <div className="mt-2 text-xs text-gray-600 dark:text-gray-400">
                        {resumeFileName}
                      </div>
                    )}
                    {resumeUploading && (
                      <div className="mt-2 text-xs text-indigo-600 dark:text-indigo-400">
                        Uploading…
                      </div>
                    )}
                    {formData.resumeUrl && !resumeUploading && (
                      <div className="mt-2 text-xs text-emerald-600 dark:text-emerald-400">
                        Uploaded
                      </div>
                    )}
                  </div>
                </div>
                <input
                  ref={resumeInputRef}
                  type="file"
                  accept=".pdf"
                  className="hidden"
                  onChange={handleResumeSelect}
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-3">
                  Upload Photo (optional)
                </label>
                <div
                  onClick={() => photoInputRef.current?.click()}
                  className="border-2 border-dashed rounded-lg p-6 text-center cursor-pointer border-gray-300 dark:border-zinc-700 hover:border-indigo-500 transition-colors"
                >
                  <div className="flex flex-col items-center">
                    <UploadCloud className="w-6 h-6 text-gray-500 dark:text-gray-400 mb-2" />
                    <div className="text-sm text-gray-600 dark:text-gray-400">
                      Click to upload image
                    </div>
                    {photoFileName && (
                      <div className="mt-2 text-xs text-gray-600 dark:text-gray-400">
                        {photoFileName}
                      </div>
                    )}
                    {photoUploading && (
                      <div className="mt-2 text-xs text-indigo-600 dark:text-indigo-400">
                        Uploading…
                      </div>
                    )}
                    {formData.photoUrl && !photoUploading && (
                      <div className="mt-2 text-xs text-emerald-600 dark:text-emerald-400">
                        Uploaded
                      </div>
                    )}
                  </div>
                </div>
                <input
                  ref={photoInputRef}
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={handlePhotoSelect}
                />
              </div>
            </div>

            <div className="pt-2">
              <motion.button
                whileHover={{ scale: 1.01 }}
                whileTap={{ scale: 0.99 }}
                type="submit"
                disabled={isSubmitting}
                className={`w-full py-3 px-4 rounded-lg text-white font-medium transition-colors ${isSubmitting
                  ? "bg-indigo-400 cursor-not-allowed"
                  : "bg-indigo-600 hover:bg-indigo-700"
                  }`}
              >
                {isSubmitting ? "Submitting…" : "Submit Application"}
              </motion.button>
            </div>
          </form>
        </div>
      </section>

      <section className="pb-16 px-4 sm:px-6 lg:px-8">
        <div className="max-w-6xl mx-auto rounded-3xl border border-zinc-200 dark:border-zinc-800 p-10 bg-gradient-to-r from-indigo-50 to-purple-50 dark:from-indigo-900/20 dark:to-purple-900/20">
          <div className="text-center">
            <div className="text-2xl md:text-3xl font-bold text-gray-900 dark:text-white mb-3">
              Don’t see the perfect role?
            </div>
            <div className="text-gray-600 dark:text-gray-400 mb-6">
              We’re always excited to meet talented people. Reach out.
            </div>
            <div className="flex items-center justify-center gap-3">
              <button
                onClick={() => navigate("/careers")}
                className="px-5 py-3 rounded-full bg-indigo-600 text-white font-medium hover:bg-indigo-700"
              >
                Open Roles
              </button>
              <a
                href="mailto:devplexai@yahoo.com"
                className="px-5 py-3 rounded-full bg-transparent border border-indigo-300 dark:border-indigo-600 text-indigo-700 dark:text-indigo-400 hover:bg-indigo-50 dark:hover:bg-indigo-900/20 flex items-center gap-2"
              >
                <Mail size={16} /> Contact Hiring
              </a>
            </div>
          </div>
        </div>
      </section>

      <Footer />
    </Layout>
  );
}
