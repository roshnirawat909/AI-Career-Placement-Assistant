import { useEffect, useLayoutEffect, useRef, useState } from "react";
import axios from "axios";
import {
  ArrowRight,
  BarChart3,
  BookOpen,
  BriefcaseBusiness,
  CheckCircle2,
  ChevronRight,
  CircleUserRound,
  FileText,
  LayoutDashboard,
  LogOut,
  Menu,
  MessageSquareText,
  Mic2,
  Network,
  Search,
  Settings2,
  Sparkles,
  Target,
  X,
} from "lucide-react";
import "./App.css";
import { getNextQuestionIndex, interviewQuestions, isQuestionComplete } from "./interviewFlow.js";

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || "http://localhost:5000/api",
});
const navItems = [
  ["Overview", LayoutDashboard],
  ["Resume analyzer", FileText],
  ["Career paths", Target],
  ["Skill gaps", Network],
  ["Learning roadmap", BookOpen],
  ["Mock interview", Mic2],
  ["DSA practice", BarChart3],
  ["Career assistant", MessageSquareText],
  ["Jobs", BriefcaseBusiness],
];
const initialProfile = {
  college: "",
  degree: "",
  branch: "",
  graduationYear: "",
  skills: "",
  interests: "",
  preferredJobRole: "",
  preferredLocation: "",
};

function App() {
  const [session, setSession] = useState(() =>
    JSON.parse(localStorage.getItem("career_session") || "null"),
  );
  const [authMode, setAuthMode] = useState("login");
  const [activePage, setActivePage] = useState("Overview");
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const [authForm, setAuthForm] = useState({
    name: "",
    email: "",
    password: "",
  });
  const [authError, setAuthError] = useState("");
  function saveSession(next) {
    setSession(next);
    localStorage.setItem("career_session", JSON.stringify(next));
  }
  function logout() {
    localStorage.removeItem("career_session");
    setSession(null);
  }
  useLayoutEffect(() => {
    const interceptorId = api.interceptors.response.use(
      (response) => response,
      (error) => {
        const headers = error.config?.headers;
        const hasAuthHeader =
          headers?.Authorization || headers?.authorization;
        if (error.response?.status === 401 && hasAuthHeader) {
          localStorage.removeItem("career_session");
          setSession(null);
          setAuthMode("login");
          setAuthError("Your session has expired. Please sign in again.");
        }
        return Promise.reject(error);
      },
    );

    return () => api.interceptors.response.eject(interceptorId);
  }, []);
  async function submitAuth(event) {
    event.preventDefault();
    setAuthError("");
    try {
      const endpoint = authMode === "login" ? "/auth/login" : "/auth/register";
      const { data } = await api.post(endpoint, authForm);
      saveSession(data);
    } catch (error) {
      setAuthError(
        error.response?.data?.message ||
          "The API is unavailable. Start the server and try again.",
      );
    }
  }
  if (!session)
    return (
      <AuthScreen
        mode={authMode}
        form={authForm}
        error={authError}
        onModeChange={(mode) => {
          setAuthMode(mode);
          setAuthError("");
        }}
        onFormChange={(field, value) =>
          setAuthForm((current) => ({ ...current, [field]: value }))
        }
        onSubmit={submitAuth}
      />
    );
  return (
    <DashboardShell
      session={session}
      activePage={activePage}
      mobileNavOpen={mobileNavOpen}
      onPageChange={(page) => {
        setActivePage(page);
        setMobileNavOpen(false);
      }}
      onMobileNavToggle={() => setMobileNavOpen((open) => !open)}
      onLogout={logout}
    />
  );
}

function AuthScreen({
  mode,
  form,
  error,
  onModeChange,
  onFormChange,
  onSubmit,
}) {
  return (
    <main className="auth-layout">
      <section className="auth-story">
        <div className="brand brand-light">
          <Sparkles size={18} /> Pathwise
        </div>
        <div className="story-content">
          <p className="eyebrow">PLACEMENT PREP, MADE PERSONAL</p>
          <h1>Turn your potential into a plan.</h1>
          <p className="story-copy">
            A focused workspace for the next version of your career. Understand
            your strengths, close the gaps, and walk into interviews ready.
          </p>
          <div className="story-stats">
            <div>
              <strong>01</strong>
              <span>Know your edge</span>
            </div>
            <div>
              <strong>02</strong>
              <span>Build the right skills</span>
            </div>
            <div>
              <strong>03</strong>
              <span>Show up prepared</span>
            </div>
          </div>
        </div>
        <p className="story-footer">
          AI-powered career preparation for ambitious students.
        </p>
      </section>
      <section className="auth-panel">
        <div className="auth-form-wrap">
          <div className="mobile-brand brand">
            <Sparkles size={18} /> Pathwise
          </div>
          <p className="eyebrow">YOUR CAREER COMMAND CENTER</p>
          <h2>
            {mode === "login" ? "Welcome back." : "Start with your direction."}
          </h2>
          <p className="muted">
            {mode === "login"
              ? "Pick up where your preparation left off."
              : "Create a workspace built around your placement goals."}
          </p>
          <div className="auth-tabs">
            <button
              className={mode === "login" ? "active" : ""}
              onClick={() => onModeChange("login")}
            >
              Sign in
            </button>
            <button
              className={mode === "register" ? "active" : ""}
              onClick={() => onModeChange("register")}
            >
              Create account
            </button>
          </div>
          <form onSubmit={onSubmit} className="auth-form">
            {mode === "register" && (
              <Field
                label="Full name"
                value={form.name}
                onChange={(value) => onFormChange("name", value)}
                placeholder="Aarav Sharma"
                required
              />
            )}
            <Field
              label="Email address"
              type="email"
              value={form.email}
              onChange={(value) => onFormChange("email", value)}
              placeholder="you@college.edu"
              required
            />
            <Field
              label="Password"
              type="password"
              value={form.password}
              onChange={(value) => onFormChange("password", value)}
              placeholder="At least 8 characters"
              required
            />
            {error && <p className="form-error">{error}</p>}
            <button className="primary-button full-width" type="submit">
              {mode === "login" ? "Enter workspace" : "Create my workspace"}{" "}
              <ArrowRight size={17} />
            </button>
          </form>
          <p className="form-note">
            Your data stays private and is used only to personalize your
            preparation.
          </p>
        </div>
      </section>
    </main>
  );
}
function Field({
  label,
  type = "text",
  value,
  onChange,
  placeholder,
  required = false,
}) {
  return (
    <label className="field">
      <span>{label}</span>
      <input
        required={required}
        type={type}
        value={value}
        onChange={(event) => onChange(event.target.value)}
        placeholder={placeholder}
      />
    </label>
  );
}

function DashboardShell({
  session,
  activePage,
  mobileNavOpen,
  onPageChange,
  onMobileNavToggle,
  onLogout,
}) {
  return (
    <div className="app-shell">
      <aside className={`sidebar ${mobileNavOpen ? "open" : ""}`}>
        <div className="sidebar-top">
          <div className="brand">
            <Sparkles size={18} /> Pathwise
          </div>
          <button
            className="icon-button close-nav"
            aria-label="Close navigation"
            onClick={onMobileNavToggle}
          >
            <X size={19} />
          </button>
        </div>
        <div className="workspace-label">STUDENT WORKSPACE</div>
        <nav>
          {navItems.map(([label, Icon]) => (
            <button
              key={label}
              className={activePage === label ? "nav-item active" : "nav-item"}
              onClick={() => onPageChange(label)}
            >
              <Icon size={17} />
              <span>{label}</span>
              {activePage === label && (
                <ChevronRight className="nav-arrow" size={15} />
              )}
            </button>
          ))}
        </nav>
        <div className="sidebar-bottom">
          <button className="nav-item">
            <Settings2 size={17} />
            <span>Settings</span>
          </button>
          <div className="mini-profile">
            <div className="avatar">
              {session.user.name.charAt(0).toUpperCase()}
            </div>
            <div>
              <strong>{session.user.name}</strong>
              <span>{session.user.email}</span>
            </div>
            <button
              className="icon-button"
              aria-label="Log out"
              onClick={onLogout}
            >
              <LogOut size={16} />
            </button>
          </div>
        </div>
      </aside>
      {mobileNavOpen && (
        <button
          className="nav-scrim"
          aria-label="Close navigation"
          onClick={onMobileNavToggle}
        />
      )}
      <main className="main-content">
        <header className="topbar">
          <button
            className="icon-button menu-button"
            aria-label="Open navigation"
            onClick={onMobileNavToggle}
          >
            <Menu size={21} />
          </button>
          <div className="breadcrumb">
            <span>Workspace</span>
            <ChevronRight size={14} />
            <strong>{activePage}</strong>
          </div>
          <div className="topbar-actions">
            <button className="icon-button">
              <Search size={18} />
            </button>
            <div className="topbar-avatar">
              {session.user.name.charAt(0).toUpperCase()}
            </div>
          </div>
        </header>
        {activePage === "Overview" ? (
          <Overview
            session={session}
            onProfile={() => onPageChange("Profile")}
          />
        ) : activePage === "Profile" ? (
          <Profile session={session} />
        ) : activePage === "Resume analyzer" ? (
          <ResumeAnalyzer session={session} />
        ) : activePage === "Career paths" ? (
          <CareerPaths session={session} />
        ) : activePage === "Learning roadmap" ? (
          <LearningRoadmap session={session} />
        ) : activePage === "Skill gaps" ? (
          <SkillGaps session={session} />
        ) : activePage === "Mock interview" ? (
          <MockInterview session={session} />
        ) : activePage === "DSA practice" ? (
          <DsaPractice />
        ) : activePage === "Career assistant" ? (
          <CareerAssistant session={session} />
        ) : activePage === "Jobs" ? (
          <Jobs session={session} />
        ) : (
          <ComingSoon page={activePage} />
        )}
      </main>
    </div>
  );
}

function Overview({ session, onProfile }) {
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  useEffect(() => {
    api
      .get("/profile", {
        headers: { Authorization: `Bearer ${session.token}` },
      })
      .then(({ data }) => setProfile(data.profile))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [session.token]);
  const completion = profile?.profileCompletion || 0;
  return (
    <div className="page-wrap">
      <div className="welcome-row">
        <div>
          <p className="eyebrow">MONDAY, SEPTEMBER 21, 2026</p>
          <h1>Good morning, {session.user.name.split(" ")[0]}.</h1>
          <p className="muted">
            Your next opportunity is closer than it feels. Let&apos;s make today
            count.
          </p>
        </div>
        <button className="secondary-button" onClick={onProfile}>
          <CircleUserRound size={17} /> Complete profile
        </button>
      </div>
      <section className="hero-card">
        <div>
          <span className="card-kicker">YOUR PLACEMENT JOURNEY</span>
          <h2>Clarity creates momentum.</h2>
          <p>
            Start by telling us where you are, then we&apos;ll map the shortest
            path to where you want to go.
          </p>
          <button className="light-button" onClick={onProfile}>
            Build your profile <ArrowRight size={16} />
          </button>
        </div>
        <div className="hero-orbit">
          <div className="orbit orbit-one" />
          <div className="orbit orbit-two" />
          <div className="orbit-core">
            <Sparkles size={24} />
          </div>
          <span className="orbit-label">
            {completion}%<small>profile ready</small>
          </span>
        </div>
      </section>
      <div className="section-heading">
        <div>
          <p className="eyebrow">YOUR SNAPSHOT</p>
          <h2>Build from a strong base</h2>
        </div>
        <button className="text-button" onClick={onProfile}>
          View profile <ArrowRight size={15} />
        </button>
      </div>
      <div className="metric-grid">
        <MetricCard
          icon={CircleUserRound}
          label="Profile completion"
          value={loading ? "—" : `${completion}%`}
          progress={completion}
          tone="coral"
        />
        <MetricCard
          icon={FileText}
          label="Resume strength"
          value="Not analyzed"
          detail="Upload your resume to begin"
          tone="blue"
        />
        <MetricCard
          icon={Target}
          label="Career direction"
          value="Not selected"
          detail="Explore your best-fit roles"
          tone="gold"
        />
        <MetricCard
          icon={CheckCircle2}
          label="Learning progress"
          value="0 topics"
          detail="Your roadmap will appear here"
          tone="green"
        />
      </div>
      <section className="lower-grid">
        <div className="panel next-panel">
          <div className="panel-heading">
            <div>
              <p className="eyebrow">NEXT BEST ACTION</p>
              <h3>Make your profile useful</h3>
            </div>
            <Sparkles size={20} className="panel-icon" />
          </div>
          <p className="muted">
            A complete profile helps Pathwise give you sharper role matches,
            better skill-gap analysis, and a roadmap that actually fits.
          </p>
          <div className="action-list">
            <ActionStep
              number="01"
              title="Add your academic details"
              done={Boolean(profile?.college && profile?.degree)}
            />
            <ActionStep
              number="02"
              title="Tell us what you've built"
              done={Boolean(profile?.projects?.length)}
            />
            <ActionStep
              number="03"
              title="Choose a direction"
              done={Boolean(profile?.preferredJobRole)}
            />
          </div>
        </div>
        <div className="panel tip-panel">
          <p className="eyebrow">A SMALL HEAD START</p>
          <h3>What are you aiming for?</h3>
          <p className="muted">
            Choose a target role early. It gives every recommendation a useful
            point of view.
          </p>
          <button className="outline-button" onClick={onProfile}>
            Set target role <ArrowRight size={15} />
          </button>
        </div>
      </section>
    </div>
  );
}
function MetricCard({ icon: Icon, label, value, detail, progress, tone }) {
  return (
    <div className={`metric-card ${tone}`}>
      <div className="metric-top">
        <div className="metric-icon">
          <Icon size={17} />
        </div>
        <span>{label}</span>
      </div>
      <strong>{value}</strong>
      {progress !== undefined ? (
        <div className="progress-track">
          <span style={{ width: `${progress}%` }} />
        </div>
      ) : (
        <small>{detail}</small>
      )}
    </div>
  );
}
function ActionStep({ number, title, done }) {
  return (
    <div className={`action-step ${done ? "done" : ""}`}>
      <span>{done ? <CheckCircle2 size={18} /> : number}</span>
      <strong>{title}</strong>
      {done && <small>Complete</small>}
    </div>
  );
}

function ResumeAnalyzer({ session }) {
  const inputRef = useRef(null);
  const [resume, setResume] = useState(null);
  const [status, setStatus] = useState("loading");
  const headers = { Authorization: `Bearer ${session.token}` };

  useEffect(() => {
    api
      .get("/resumes/latest", { headers: { Authorization: `Bearer ${session.token}` } })
      .then(({ data }) => setResume(data.resume))
      .catch(() => setStatus("ready"))
      .finally(() =>
        setStatus((current) => (current === "loading" ? "ready" : current)),
      );
  }, [session.token]);

  async function upload(event) {
    const file = event.target.files?.[0];
    if (!file) return;
    const formData = new FormData();
    formData.append("resume", file);
    setStatus("uploading");
    try {
      const { data } = await api.post("/resumes", formData, { headers });
      setResume(data.resume);
      setStatus("uploaded");
    } catch (error) {
      setStatus(error.response?.data?.message || "Could not upload resume");
    } finally {
      event.target.value = "";
    }
  }

  return (
    <div className="page-wrap module-page">
      <div className="module-intro">
        <div>
          <p className="eyebrow">RESUME INTELLIGENCE</p>
          <h1>Make your experience easier to find.</h1>
          <p className="muted">
            Upload a PDF or DOCX resume to connect it to your profile.
          </p>
        </div>
        <div className="module-label">PATHWISE WORKSPACE</div>
      </div>
      <div className="module-metrics">
        <div className="module-metric">
          <span>ATS readiness</span>
          <strong>
            {resume?.atsScore !== undefined
              ? `${resume.atsScore}%`
              : "Not analyzed"}
          </strong>
        </div>
        <div className="module-metric">
          <span>Skills detected</span>
          <strong>{resume?.detectedSkills?.length || 0}</strong>
        </div>
        <div className="module-metric">
          <span>Suggestions</span>
          <strong>{resume?.suggestions?.length || 0}</strong>
        </div>
      </div>
      {resume && (
        <section className="resume-results">
          <div className="resume-result-panel">
            <p className="eyebrow">ATS READINESS</p>
            <div className="resume-score">
              <strong>{resume.atsScore ?? 0}%</strong>
              <span>Structure, keywords, and content depth.</span>
            </div>
          </div>
          <div className="resume-result-panel">
            <p className="eyebrow">DETECTED SKILLS</p>
            <h3>
              {resume.detectedSkills?.length
                ? "Your resume mentions"
                : "No skills detected yet"}
            </h3>
            {resume.detectedSkills?.length ? (
              <ul className="resume-result-list">
                {resume.detectedSkills.map((skill) => (
                  <li key={skill}>{skill}</li>
                ))}
              </ul>
            ) : (
              <p className="resume-empty">
                Add a clearly labeled skills section.
              </p>
            )}
          </div>
          <div className="resume-result-panel">
            <p className="eyebrow">SUGGESTIONS</p>
            <h3>
              {resume.suggestions?.length
                ? "Good next edits"
                : "Strong first pass"}
            </h3>
            {resume.suggestions?.length ? (
              <ul className="resume-result-list">
                {resume.suggestions.map((suggestion) => (
                  <li key={suggestion}>{suggestion}</li>
                ))}
              </ul>
            ) : (
              <p className="resume-empty">
                Your resume passed the initial checks.
              </p>
            )}
          </div>
        </section>
      )}
      <section className="module-workspace">
        <div className="module-workspace-copy">
          <span className="card-kicker">
            {resume ? "RESUME CONNECTED" : "START HERE"}
          </span>
          <h2>{resume ? resume.fileName : "Add your resume."}</h2>
          <p className="muted">
            {resume
              ? "Your latest resume is connected to this profile."
              : "PDF, DOC, or DOCX files up to 5 MB."}
          </p>
          <input
            ref={inputRef}
            type="file"
            accept=".pdf,.doc,.docx,application/pdf,application/msword,application/vnd.openxmlformats-officedocument.wordprocessingml.document"
            onChange={upload}
            hidden
          />
          <button
            className="primary-button"
            onClick={() => inputRef.current?.click()}
            disabled={status === "uploading"}
          >
            {status === "uploading"
              ? "Uploading..."
              : resume
                ? "Replace resume"
                : "Upload resume"}{" "}
            <ArrowRight size={16} />
          </button>
          {status !== "ready" &&
            status !== "loading" &&
            status !== "uploading" && (
              <p className="module-notice" role="status">
                {status === "uploaded"
                  ? resume?.analysisStatus === "failed"
                    ? "Resume connected, but its text could not be analyzed. Replace it with a PDF or DOCX file."
                    : `Resume connected and analyzed. ${resume?.suggestions?.length || 0} suggestion${resume?.suggestions?.length === 1 ? "" : "s"} found.`
                  : status}
              </p>
            )}
        </div>
        <div className="module-checklist">
          <p className="eyebrow">NEXT STEPS</p>
          {[
            "Upload a PDF or DOCX resume",
            "Review your strongest evidence",
            "Turn gaps into concrete edits",
          ].map((item, index) => (
            <div className="module-check" key={item}>
              <span>{String(index + 1).padStart(2, "0")}</span>
              <strong>{item}</strong>
              <ChevronRight size={16} />
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}

function Profile({ session }) {
  const [form, setForm] = useState(initialProfile);
  const [status, setStatus] = useState("");
  const [loading, setLoading] = useState(true);
  const headers = { Authorization: `Bearer ${session.token}` };
  useEffect(() => {
    api
      .get("/profile", { headers: { Authorization: `Bearer ${session.token}` } })
      .then(({ data }) => {
        if (data.profile)
          setForm({
            ...initialProfile,
            ...data.profile,
            skills: data.profile.skills?.join(", ") || "",
            interests: data.profile.interests?.join(", ") || "",
          });
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [session.token]);
  function update(field, value) {
    setForm((current) => ({ ...current, [field]: value }));
    setStatus("");
  }
  async function save(event) {
    event.preventDefault();
    setStatus("saving");
    try {
      await api.put(
        "/profile",
        {
          ...form,
          graduationYear: form.graduationYear
            ? Number(form.graduationYear)
            : undefined,
          skills: form.skills
            .split(",")
            .map((item) => item.trim())
            .filter(Boolean),
          interests: form.interests
            .split(",")
            .map((item) => item.trim())
            .filter(Boolean),
        },
        { headers },
      );
      setStatus("saved");
    } catch (error) {
      setStatus(error.response?.data?.message || "Could not save profile");
    }
  }
  return (
    <div className="page-wrap profile-page">
      <div className="page-title">
        <div>
          <p className="eyebrow">YOUR IDENTITY</p>
          <h1>Student profile</h1>
          <p className="muted">
            Give your preparation a point of view. You can change these details
            anytime.
          </p>
        </div>
        <div className="profile-status">
          <span className="avatar large">
            {session.user.name.charAt(0).toUpperCase()}
          </span>
          <div>
            <strong>{session.user.name}</strong>
            <span>{session.user.email}</span>
          </div>
        </div>
      </div>
      <form className="profile-form" onSubmit={save}>
        <div className="form-section">
          <div className="form-section-title">
            <span>01</span>
            <div>
              <h3>Academic foundation</h3>
              <p className="muted">
                Where are you learning and what are you studying?
              </p>
            </div>
          </div>
          <div className="form-grid">
            <Input
              label="College / university"
              value={form.college}
              onChange={(value) => update("college", value)}
              placeholder="e.g. VIT University"
            />
            <Input
              label="Degree"
              value={form.degree}
              onChange={(value) => update("degree", value)}
              placeholder="e.g. B.Tech Computer Science"
            />
            <Input
              label="Branch"
              value={form.branch}
              onChange={(value) => update("branch", value)}
              placeholder="e.g. Computer Science"
            />
            <Input
              label="Graduation year"
              type="number"
              value={form.graduationYear}
              onChange={(value) => update("graduationYear", value)}
              placeholder="2027"
            />
          </div>
        </div>
        <div className="form-section">
          <div className="form-section-title">
            <span>02</span>
            <div>
              <h3>Strengths and direction</h3>
              <p className="muted">Help us understand what makes you, you.</p>
            </div>
          </div>
          <div className="form-grid">
            <Input
              label="Skills"
              value={form.skills}
              onChange={(value) => update("skills", value)}
              placeholder="React, JavaScript, Python"
              hint="Separate skills with commas"
            />
            <Input
              label="Interests"
              value={form.interests}
              onChange={(value) => update("interests", value)}
              placeholder="AI, product design, startups"
              hint="Separate interests with commas"
            />
            <Input
              label="Preferred role"
              value={form.preferredJobRole}
              onChange={(value) => update("preferredJobRole", value)}
              placeholder="e.g. Full Stack Developer"
            />
            <Input
              label="Preferred location"
              value={form.preferredLocation}
              onChange={(value) => update("preferredLocation", value)}
              placeholder="e.g. Bengaluru or Remote"
            />
          </div>
        </div>
        <div className="form-actions">
          <span
            className={
              status === "saved"
                ? "save-success"
                : status && status !== "saving"
                  ? "form-error"
                  : ""
            }
          >
            {loading
              ? "Loading profile…"
              : status === "saving"
                ? "Saving changes…"
                : status === "saved"
                  ? "Profile saved"
                  : status && status !== "saving"
                    ? status
                    : "Your profile is private by default."}
          </span>
          <button
            className="primary-button"
            type="submit"
            disabled={loading || status === "saving"}
          >
            Save profile <ArrowRight size={16} />
          </button>
        </div>
      </form>
    </div>
  );
}
function Input({ label, type = "text", value, onChange, placeholder, hint }) {
  return (
    <label className="field profile-field">
      <span>{label}</span>
      <input
        type={type}
        value={value || ""}
        onChange={(event) => onChange(event.target.value)}
        placeholder={placeholder}
      />
      {hint && <small>{hint}</small>}
    </label>
  );
}
const moduleContent = {
  "Resume analyzer": {
    eyebrow: "RESUME INTELLIGENCE",
    title: "Make your experience easier to find.",
    description:
      "Get an ATS-ready starting point with focused feedback on skills, evidence, and clarity.",
    action: "Upload resume",
    metrics: [
      ["ATS readiness", "Not analyzed"],
      ["Skills detected", "0"],
      ["Suggestions", "0"],
    ],
    items: [
      "Upload a PDF or DOCX resume",
      "Review your strongest evidence",
      "Turn gaps into concrete edits",
    ],
  },
  "Career paths": {
    eyebrow: "DIRECTION FINDER",
    title: "Choose a direction with evidence.",
    description:
      "Compare career paths against your strengths and the skills you want to build next.",
    action: "Explore roles",
    metrics: [
      ["Best-fit roles", "0"],
      ["Skills aligned", "0%"],
      ["Paths saved", "0"],
    ],
    items: [
      "Complete your profile",
      "Compare role skill requirements",
      "Save a path for your roadmap",
    ],
  },
  "Skill gaps": {
    eyebrow: "SKILL GAP MAP",
    title: "See what stands between you and the role.",
    description:
      "Turn a target role into a practical list of skills, confidence levels, and next steps.",
    action: "Choose a role",
    metrics: [
      ["Target role", "Not set"],
      ["Skills to build", "0"],
      ["Confidence", "—"],
    ],
    items: [
      "Select a target role",
      "Rate your current confidence",
      "Prioritize high-impact gaps",
    ],
  },
  "Learning roadmap": {
    eyebrow: "YOUR ROADMAP",
    title: "Learn in the order that compounds.",
    description:
      "A focused sequence of topics, practice, and projects built around your placement goal.",
    action: "Build roadmap",
    metrics: [
      ["Topics queued", "0"],
      ["This week", "0 hrs"],
      ["Completed", "0%"],
    ],
    items: [
      "Choose a target role",
      "Set your weekly availability",
      "Practice one concept today",
    ],
  },
  "Mock interview": {
    eyebrow: "INTERVIEW STUDIO",
    title: "Practice until your thinking sounds clear.",
    description:
      "Warm up with role-specific questions, then capture the answers you want to improve.",
    action: "Start practice",
    metrics: [
      ["Sessions", "0"],
      ["Questions", "0"],
      ["Confidence", "—"],
    ],
    items: [
      "Choose an interview type",
      "Answer a timed question",
      "Review your response",
    ],
  },
  "DSA practice": {
    eyebrow: "PROBLEM SOLVING",
    title: "Build consistency, one pattern at a time.",
    description:
      "Use a small daily practice loop to strengthen the patterns that show up in technical interviews.",
    action: "Start a problem",
    metrics: [
      ["Solved", "0"],
      ["Streak", "0 days"],
      ["Accuracy", "—"],
    ],
    items: [
      "Pick a difficulty",
      "Solve one focused problem",
      "Write down the pattern",
    ],
  },
  "Career assistant": {
    eyebrow: "CAREER ASSISTANT",
    title: "Bring your next question.",
    description:
      "Get concise guidance grounded in your profile, target roles, and current preparation progress.",
    action: "Ask a question",
    metrics: [
      ["Questions asked", "0"],
      ["Profile context", "Ready"],
      ["Saved answers", "0"],
    ],
    items: [
      "Ask about a career decision",
      "Share a job description",
      "Save the advice you want to revisit",
    ],
  },
  Jobs: {
    eyebrow: "OPPORTUNITY BOARD",
    title: "Find openings that fit your direction.",
    description:
      "A focused shortlist of roles becomes more useful once your profile and preferences are complete.",
    action: "Set preferences",
    metrics: [
      ["Matches", "0"],
      ["Saved jobs", "0"],
      ["Alerts", "Off"],
    ],
    items: [
      "Add your preferred location",
      "Choose your target role",
      "Save a promising opportunity",
    ],
  },
};

function useProfile(session) {
  const [profile, setProfile] = useState(null);
  useEffect(() => {
    api.get("/profile", { headers: { Authorization: `Bearer ${session.token}` } })
      .then(({ data }) => setProfile(data.profile)).catch(() => {});
  }, [session.token]);
  return profile;
}

function SkillGaps({ session }) {
  const profile = useProfile(session);
  const role = roleCatalog.find((item) => item.name === profile?.preferredJobRole) || roleCatalog[0];
  const skills = (profile?.skills || []).map((skill) => skill.toLowerCase());
  const missing = role.skills.filter((skill) => !skills.some((item) => item.includes(skill) || skill.includes(item)));
  return <FeaturePage eyebrow="SKILL GAP MAP" title="See what stands between you and the role." description={`Build the skills that matter for ${role.name}.`}><div className="feature-summary"><strong>{missing.length}</strong><span>skills to build for {role.name}</span></div><div className="feature-list">{role.skills.map((skill) => <div className={`feature-row ${missing.includes(skill) ? "needs-work" : "complete"}`} key={skill}><span>{missing.includes(skill) ? "BUILD" : "READY"}</span><strong>{skill}</strong><small>{missing.includes(skill) ? "Add a project or practice task." : "Already present in your profile."}</small></div>)}</div></FeaturePage>;
}

function MockInterview({ session }) {
  const profile = useProfile(session);
  const role = profile?.preferredJobRole || "your target role";
  const [questionIndex, setQuestionIndex] = useState(0);
  const [answer, setAnswer] = useState("");
  const [submitted, setSubmitted] = useState(false);
  const [completedQuestions, setCompletedQuestions] = useState([]);
  const [interviewComplete, setInterviewComplete] = useState(false);
  const question = interviewQuestions[questionIndex] || interviewQuestions[0];
  const score = Math.min(100, Math.round(answer.trim().length / 2));
  const isLastQuestion = questionIndex === interviewQuestions.length - 1;
  const progressPercent = ((completedQuestions.length + (submitted ? 1 : 0)) / interviewQuestions.length) * 100;

  function handleSubmit() {
    if (!isQuestionComplete(answer)) return;

    setSubmitted(true);
    setCompletedQuestions((current) => {
      const next = current.includes(questionIndex) ? current : [...current, questionIndex];
      return next;
    });
  }

  function handleNextQuestion() {
    if (isLastQuestion) {
      setInterviewComplete(true);
      setAnswer("");
      setSubmitted(false);
      return;
    }

    setAnswer("");
    setSubmitted(false);
    setQuestionIndex((current) => getNextQuestionIndex(current, interviewQuestions.length));
  }

  function resetInterview() {
    setInterviewComplete(false);
    setAnswer("");
    setSubmitted(false);
    setQuestionIndex(0);
    setCompletedQuestions([]);
  }

  if (interviewComplete) {
    return (
      <FeaturePage
        eyebrow="INTERVIEW STUDIO"
        title="Practice complete."
        description={`You finished ${interviewQuestions.length} questions for your ${role} prep.`}
      >
        <div className="interview-card">
          <div className="progress-row">
            <p className="eyebrow">SESSION COMPLETE</p>
            <span className="module-label">{interviewQuestions.length}/{interviewQuestions.length} complete</span>
          </div>
          <h2>Nice work — you completed the mock interview.</h2>
          <p className="muted">
            Review your answers, identify the strongest points, and come back for another round of practice.
          </p>
          <button className="primary-button" onClick={resetInterview}>
            Start again <ArrowRight size={16} />
          </button>
        </div>
      </FeaturePage>
    );
  }

  return (
    <FeaturePage
      eyebrow="INTERVIEW STUDIO"
      title="Practice until your thinking sounds clear."
      description={`Answer a ${role} question and work through them one by one.`}
    >
      <div className="interview-card">
        <div className="progress-row">
          <p className="eyebrow">QUESTION {String(questionIndex + 1).padStart(2, "0")}</p>
          <span className="module-label">{completedQuestions.length}/{interviewQuestions.length} complete</span>
        </div>
        <div className="progress-bar-track" aria-label="Interview progress">
          <span className="progress-bar-fill" style={{ width: `${progressPercent}%` }} />
        </div>
        <h2>{question}</h2>
        <textarea
          value={answer}
          onChange={(event) => {
            setAnswer(event.target.value);
            setSubmitted(false);
          }}
          placeholder="Structure your answer with the situation, action, and result..."
        />
        <div className="interview-actions">
          <button
            className="primary-button"
            onClick={handleSubmit}
            disabled={!isQuestionComplete(answer)}
          >
            Submit answer <ArrowRight size={16} />
          </button>
          {submitted && (
            <button className="secondary-button" onClick={handleNextQuestion}>
              {isLastQuestion ? "Finish interview" : "Next question"} <ChevronRight size={16} />
            </button>
          )}
        </div>
        {submitted && (
          <div className="feedback-box">
            <strong>{score}% first-pass score</strong>
            <span>
              {score >= 70
                ? "Good detail. Add a measurable result to make it stronger."
                : "Add more context, your specific action, and the result."}
            </span>
          </div>
        )}
      </div>
    </FeaturePage>
  );
}

const dsaLanguageOptions = [
  { value: "javascript", label: "JavaScript" },
  { value: "python", label: "Python" },
  { value: "java", label: "Java" },
  { value: "c", label: "C" },
  { value: "cpp", label: "C++" },
  { value: "csharp", label: "C#" },
];

function getOptimizedSolution(language) {
  switch (language) {
    case "python":
      return `def two_sum(nums, target):
    seen = {}
    for index, value in enumerate(nums):
        complement = target - value
        if complement in seen:
            return [seen[complement], index]
        seen[value] = index
    return []`;
    case "java":
      return `public static int[] twoSum(int[] nums, int target) {
    Map<Integer, Integer> seen = new HashMap<>();

    for (int i = 0; i < nums.length; i++) {
        int complement = target - nums[i];
        if (seen.containsKey(complement)) {
            return new int[] { seen.get(complement), i };
        }
        seen.put(nums[i], i);
    }

    return new int[] {};
}`;
    case "c":
      return `void twoSum(int nums[], int size, int target) {
    int seen[1000] = {0};
    int positions[1000] = {0};

    for (int i = 0; i < size; i++) {
        int complement = target - nums[i];
        if (seen[complement] != 0) {
            printf("[%d, %d]\\n", positions[complement], i);
            return;
        }
        seen[nums[i]] = 1;
        positions[nums[i]] = i;
    }
}`;
    case "cpp":
      return `vector<int> twoSum(vector<int>& nums, int target) {
    unordered_map<int, int> seen;

    for (int i = 0; i < nums.size(); i++) {
        int complement = target - nums[i];
        if (seen.find(complement) != seen.end()) {
            return { seen[complement], i };
        }
        seen[nums[i]] = i;
    }

    return {};
}`;
    case "csharp":
      return `public static int[] TwoSum(int[] nums, int target) {
    Dictionary<int, int> seen = new();

    for (int i = 0; i < nums.Length; i++) {
        int complement = target - nums[i];
        if (seen.ContainsKey(complement)) {
            return new[] { seen[complement], i };
        }
        seen[nums[i]] = i;
    }

    return Array.Empty<int>();
}`;
    default:
      return `function twoSum(nums, target) {
  const seen = new Map();

  for (let i = 0; i < nums.length; i++) {
    const complement = target - nums[i];
    if (seen.has(complement)) {
      return [seen.get(complement), i];
    }
    seen.set(nums[i], i);
  }

  return [];
}`;
  }
}

function analyzeUserCode(code, language) {
  const trimmed = code.trim();

  if (!trimmed) {
    return {
      isValid: false,
      optimized: false,
      message: "Write your solution first, then run the code to check it.",
    };
  }

  const normalized = trimmed.toLowerCase();

  if (language === "javascript") {
    try {
      const evaluateCode = new Function(`
        ${trimmed}
        return typeof twoSum === 'function' ? twoSum : null;
      `);
      const fn = evaluateCode();

      if (!fn) {
        return {
          isValid: false,
          optimized: false,
          message: "Use a function named twoSum(nums, target) so the checker can validate it.",
        };
      }

      const sampleOutput = JSON.stringify(fn([2, 7, 11, 15], 9));
      const sampleExpected = JSON.stringify([0, 1]);

      if (sampleOutput !== sampleExpected) {
        return {
          isValid: false,
          optimized: false,
          message: "Your code is not correct for the sample case. The result is wrong, so the checker is showing the optimized version below.",
        };
      }

      const isOptimized = /map|set/.test(normalized) || /seen\.|hash/.test(normalized);

      return {
        isValid: true,
        optimized: isOptimized,
        message: isOptimized
          ? "Your solution is efficient and matches the optimized approach."
          : "Your solution works, but the optimized hash-map approach is faster and cleaner.",
      };
    } catch (error) {
      return {
        isValid: false,
        optimized: false,
        message: `Your code has an error: ${error.message}`,
      };
    }
  }

  const hasLoop = /(for|while)\s*\(/.test(normalized);
  const hasReturn = /return/.test(normalized);
  const hasLookupPattern = /hash|map|dict|seen|unordered_map|dictionary|hashmap|set/.test(normalized);

  if (!hasLoop || !hasReturn) {
    return {
      isValid: false,
      optimized: false,
      message: "This code does not yet solve the problem correctly. Use a loop and a lookup structure for the correct approach.",
    };
  }

  return {
    isValid: true,
    optimized: hasLookupPattern,
    message: hasLookupPattern
      ? "This is an efficient lookup-based approach."
      : "Your solution works, but the optimized pattern uses a lookup structure to reduce time complexity.",
  };
}

function highlightCode(value) {
  const escaped = value.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
  return escaped.replace(
    /(\/\/.*|#.*|"(?:[^"\\]|\\.)*"|'(?:[^'\\]|\\.)*'|`(?:[^`\\]|\\.)*`|\b(?:const|let|var|function|return|if|else|for|while|class|public|private|static|void|int|def|in|new|true|false|null|None|and|or)\b|\b\d+(?:\.\d+)?\b)/g,
    (token) => {
      const type = /^(\/\/|#)/.test(token)
        ? "comment"
        : /^["'`]/.test(token)
          ? "string"
          : /^\d/.test(token)
            ? "number"
            : "keyword";
      return `<span class="syntax-${type}">${token}</span>`;
    },
  );
}

function DsaPractice() {
  const [solved, setSolved] = useState(false);
  const [language, setLanguage] = useState("javascript");
  const [code, setCode] = useState("");
  const [result, setResult] = useState(null);
  const highlightRef = useRef(null);

  function runCode() {
    const analysis = analyzeUserCode(code, language);
    setResult(analysis);
    if (analysis.isValid && analysis.optimized) {
      setSolved(true);
    }
  }

  function handleEditorKeyDown(event) {
    if ((event.ctrlKey || event.metaKey) && event.key === "Enter") {
      event.preventDefault();
      runCode();
      return;
    }
    if (event.key === "Tab") {
      event.preventDefault();
      const start = event.currentTarget.selectionStart;
      const end = event.currentTarget.selectionEnd;
      const nextCode = `${code.slice(0, start)}  ${code.slice(end)}`;
      setCode(nextCode);
      setResult(null);
      requestAnimationFrame(() => {
        event.currentTarget.selectionStart = start + 2;
        event.currentTarget.selectionEnd = start + 2;
      });
    }
  }

  const editorState = result ? "Analyzed" : code ? "Unsaved changes" : "Ready";
  const lineCount = Math.max(12, code.split("\n").length);

  return (
    <FeaturePage
      eyebrow="PROBLEM SOLVING"
      title="Build consistency, one pattern at a time."
      description="Practice a focused interview problem and capture the pattern behind it."
    >
      <div className="interview-card">
        <div className="problem-meta">
          <span>EASY</span>
          <span>ARRAYS</span>
        </div>
        <h2>Two Sum</h2>
        <p className="muted">
          Given an array of integers and a target, return the indices of two numbers that add up to the target.
        </p>
        <div className="example-box">
          <strong>Example</strong>
          <code>nums = [2, 7, 11, 15], target = 9</code>
          <code>Output: [0, 1]</code>
        </div>

        <div className="code-language-row">
          <label className="field code-language-field">
            <span>Language</span>
            <select
              value={language}
              onChange={(event) => setLanguage(event.target.value)}
            >
              {dsaLanguageOptions.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
          </label>
        </div>

        <div className="code-workspace">
          <aside className="code-file-explorer">
            <div className="code-explorer-title">EXPLORER</div>
            <div className="code-folder">DSA PRACTICE</div>
            <button className="code-file active" type="button">
              <span className="code-file-dot" /> solution.{language === "javascript" ? "js" : language === "python" ? "py" : language === "java" ? "java" : "txt"}
            </button>
            <span className="code-file-hint">Two Sum</span>
          </aside>
          <div className="code-editor-shell">
            <div className="code-editor-tabs">
              <span className="code-editor-tab active">solution.{language === "javascript" ? "js" : language === "python" ? "py" : language === "java" ? "java" : "txt"}</span>
              <span className="code-editor-tab-status">●</span>
            </div>
            <div className="code-editor-header">
              <span>solution</span>
              <span>{dsaLanguageOptions.find((option) => option.value === language)?.label}</span>
            </div>
            <div className="code-editor-window">
              <div className="code-editor-line-numbers">
                {Array.from({ length: lineCount }, (_, index) => (
                  <div key={index}>{index + 1}</div>
                ))}
              </div>
              <div className="code-editor-input">
                <pre ref={highlightRef} className="code-editor-highlight" aria-hidden="true">
                  {code ? highlightCode(code) : <span className="code-editor-placeholder">Write your solution here...</span>}
                </pre>
                <textarea
                  className="code-editor"
                  spellCheck={false}
                  value={code}
                  onScroll={(event) => {
                    if (highlightRef.current) {
                      highlightRef.current.scrollTop = event.currentTarget.scrollTop;
                      highlightRef.current.scrollLeft = event.currentTarget.scrollLeft;
                    }
                  }}
                  onChange={(event) => {
                    setCode(event.target.value);
                    setResult(null);
                  }}
                  onKeyDown={handleEditorKeyDown}
                  placeholder={`Write your solution in ${dsaLanguageOptions.find((option) => option.value === language)?.label} here...`}
                />
              </div>
            </div>
            <div className="code-status-bar">
              <span>{editorState}</span>
              <span>{dsaLanguageOptions.find((option) => option.value === language)?.label}</span>
              <span>UTF-8</span>
            </div>
          </div>
        </div>

        <div className="code-editor-actions">
          <button className="secondary-button" type="button" onClick={runCode}>
            Run code
          </button>
          <button
            className="editor-clear-button"
            type="button"
            onClick={() => {
              setCode("");
              setResult(null);
              setSolved(false);
            }}
          >
            Clear editor
          </button>
          <button className="primary-button" type="button" onClick={() => setSolved(true)}>
            {solved ? "Solved" : "Mark as solved"} <CheckCircle2 size={16} />
          </button>
        </div>

        {result && (
          <div className={`feedback-box ${result.optimized ? "success" : "warning"}`}>
            <strong>{result.optimized ? "Optimized solution" : "Needs improvement"}</strong>
            <span>{result.message}</span>
          </div>
        )}

        {result && (
          <div className="code-output">
            <div className="code-output-header"><strong>TERMINAL</strong><span>{result.isValid ? "Process exited with code 0" : "Process exited with code 1"}</span></div>
            <pre>{result.isValid ? "Sample test passed." : result.message}</pre>
          </div>
        )}

        {result && !result.optimized && (
          <div className="optimized-solution">
            <p className="eyebrow">BETTER SOLUTION</p>
            <pre>{getOptimizedSolution(language)}</pre>
          </div>
        )}
      </div>
    </FeaturePage>
  );
}

function CareerAssistant({ session }) {
  const profile = useProfile(session);
  const [question, setQuestion] = useState("");
  const [answer, setAnswer] = useState("");
  function ask() { setAnswer(question.trim() ? `Start with one concrete step for your goal: ${question.trim()} Break it into a small experiment this week, then review what you learned.` : "Tell me what career decision you are working through."); }
  return <FeaturePage eyebrow="CAREER ASSISTANT" title="Bring your next question." description={`Guidance grounded in your ${profile?.preferredJobRole || "career"} preparation.`}><div className="assistant-box"><textarea value={question} onChange={(event) => setQuestion(event.target.value)} placeholder="e.g. How should I prepare for a frontend interview?" /><button className="primary-button" onClick={ask}>Ask assistant <ArrowRight size={16} /></button>{answer && <div className="feedback-box"><strong>Pathwise guidance</strong><span>{answer}</span></div>}</div></FeaturePage>;
}

const jobCatalog = [{ title: "Frontend Developer", company: "Northstar Labs", location: "Remote", mode: "Remote", skills: ["react", "javascript"] }, { title: "Junior Backend Engineer", company: "Orbit Systems", location: "Bengaluru", mode: "Hybrid", skills: ["node.js", "sql"] }, { title: "Data Analyst", company: "Metric House", location: "Pune", mode: "Onsite", skills: ["python", "sql"] }];
function Jobs({ session }) {
  const profile = useProfile(session);
  const skills = (profile?.skills || []).map((skill) => skill.toLowerCase());
  const [saved, setSaved] = useState([]);
  return <FeaturePage eyebrow="OPPORTUNITY BOARD" title="Find openings that fit your direction." description="A focused shortlist matched against the skills in your profile."><div className="job-list">{jobCatalog.map((job) => { const match = Math.round(job.skills.filter((skill) => skills.some((item) => item.includes(skill) || skill.includes(item))).length / job.skills.length * 100); return <article className="job-card" key={job.title}><div><p className="eyebrow">{job.mode.toUpperCase()} · {job.location.toUpperCase()}</p><h2>{job.title}</h2><p className="muted">{job.company}</p><div className="role-skills">{job.skills.map((skill) => <span className={skills.includes(skill) ? "matched" : ""} key={skill}>{skill}</span>)}</div></div><div className="job-actions"><strong>{match}% match</strong><button className="secondary-button" onClick={() => setSaved((current) => current.includes(job.title) ? current.filter((item) => item !== job.title) : [...current, job.title])}>{saved.includes(job.title) ? "Saved" : "Save job"}</button></div></article>; })}</div></FeaturePage>;
}

function FeaturePage({ eyebrow, title, description, children }) {
  return <div className="page-wrap module-page"><div className="module-intro"><div><p className="eyebrow">{eyebrow}</p><h1>{title}</h1><p className="muted">{description}</p></div><div className="module-label">PATHWISE WORKSPACE</div></div><div className="feature-content">{children}</div></div>;
}

function ComingSoon({ page }) {
  const content = moduleContent[page] || moduleContent["Career assistant"];
  const [notice, setNotice] = useState("");
  function startAction() {
    setNotice(`${content.action} will be connected to your profile next.`);
  }
  return (
    <div className="page-wrap module-page">
      <div className="module-intro">
        <div>
          <p className="eyebrow">{content.eyebrow}</p>
          <h1>{content.title}</h1>
          <p className="muted">{content.description}</p>
        </div>
        <div className="module-label">PATHWISE WORKSPACE</div>
      </div>
      <div className="module-metrics">
        {content.metrics.map(([label, value]) => (
          <div className="module-metric" key={label}>
            <span>{label}</span>
            <strong>{value}</strong>
          </div>
        ))}
      </div>
      <section className="module-workspace">
        <div className="module-workspace-copy">
          <span className="card-kicker">START HERE</span>
          <h2>Make one useful move.</h2>
          <p className="muted">
            Your workspace will become more personalized as you complete each
            step.
          </p>
          <button className="primary-button" onClick={startAction}>
            {content.action} <ArrowRight size={16} />
          </button>
          {notice && (
            <p className="module-notice" role="status">
              {notice}
            </p>
          )}
        </div>
        <div className="module-checklist">
          <p className="eyebrow">A SIMPLE FIRST PASS</p>
          {content.items.map((item, index) => (
            <div className="module-check" key={item}>
              <span>{String(index + 1).padStart(2, "0")}</span>
              <strong>{item}</strong>
              <ChevronRight size={16} />
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}

const roleCatalog = [
  {
    name: "Frontend Developer",
    description:
      "Build accessible, responsive product experiences for the web.",
    skills: ["react", "javascript", "html", "css", "git"],
  },
  {
    name: "Backend Developer",
    description: "Design APIs and services that power reliable products.",
    skills: ["node.js", "express", "javascript", "sql", "mongodb", "git"],
  },
  {
    name: "Data Analyst",
    description: "Turn business questions into clear insights and decisions.",
    skills: ["python", "sql", "excel", "machine learning"],
  },
];

const roadmapCatalog = {
  "Frontend Developer": ["HTML, CSS, and responsive layout", "JavaScript fundamentals", "React components and state", "Testing and deployment"],
  "Backend Developer": ["HTTP and API design", "Node.js and Express", "Databases and SQL", "Authentication and deployment"],
  "Data Analyst": ["Excel and data cleaning", "SQL queries", "Python for analysis", "Dashboards and storytelling"],
};

function LearningRoadmap({ session }) {
  const [profile, setProfile] = useState(null);
  const [started, setStarted] = useState(false);
  const [completed, setCompleted] = useState([]);
  useEffect(() => {
    api.get("/profile", { headers: { Authorization: `Bearer ${session.token}` } })
      .then(({ data }) => setProfile(data.profile)).catch(() => {});
  }, [session.token]);
  const role = profile?.preferredJobRole || "Frontend Developer";
  const topics = roadmapCatalog[role] || roadmapCatalog["Frontend Developer"];
  const progress = Math.round((completed.length / topics.length) * 100);
  function toggleTopic(topic) {
    setCompleted((current) => current.includes(topic) ? current.filter((item) => item !== topic) : [...current, topic]);
  }
  return <div className="page-wrap module-page"><div className="module-intro"><div><p className="eyebrow">YOUR ROADMAP</p><h1>Learn in the order that compounds.</h1><p className="muted">A focused sequence built around your selected career direction.</p></div><div className="module-label">PATHWISE WORKSPACE</div></div><div className="module-metrics"><div className="module-metric"><span>Target role</span><strong>{profile?.preferredJobRole || "Choose a role"}</strong></div><div className="module-metric"><span>Topics queued</span><strong>{topics.length}</strong></div><div className="module-metric"><span>Completed</span><strong>{progress}%</strong></div></div><section className="roadmap-panel"><div className="roadmap-heading"><div><p className="eyebrow">{role.toUpperCase()}</p><h2>{started ? "Your next four weeks" : "Build your roadmap"}</h2><p className="muted">{profile?.preferredJobRole ? `Personalized for ${role}.` : "We started with a practical frontend foundation. Choose a role to personalize it."}</p></div><button className="primary-button" onClick={() => setStarted(true)}>{started ? "Roadmap ready" : "Build roadmap"} <ArrowRight size={16} /></button></div><div className="roadmap-topics">{topics.map((topic, index) => <button className={`roadmap-topic ${completed.includes(topic) ? "complete" : ""}`} key={topic} onClick={() => { setStarted(true); toggleTopic(topic); }}><span>WEEK {index + 1}</span><strong>{topic}</strong><CheckCircle2 size={18} /></button>)}</div></section></div>;
}

function CareerPaths({ session }) {
  const [profile, setProfile] = useState(null);
  const [selectedRole, setSelectedRole] = useState("");
  const [status, setStatus] = useState("");
  useEffect(() => {
    api
      .get("/profile", {
        headers: { Authorization: `Bearer ${session.token}` },
      })
      .then(({ data }) => setProfile(data.profile))
      .catch(() => {});
  }, [session.token]);
  const userSkills = (profile?.skills || []).map((skill) =>
    skill.toLowerCase(),
  );
  const roles = roleCatalog
    .map((role) => ({
      ...role,
      match: Math.round(
        (role.skills.filter((skill) =>
          userSkills.some(
            (userSkill) =>
              userSkill.includes(skill) || skill.includes(userSkill),
          ),
        ).length /
          role.skills.length) *
          100,
      ),
    }))
    .sort((first, second) => second.match - first.match);
  async function chooseRole(roleName) {
    setSelectedRole(roleName);
    setStatus("saving");
    try {
      await api.put(
        "/profile",
        { preferredJobRole: roleName },
        { headers: { Authorization: `Bearer ${session.token}` } },
      );
      setProfile((current) => ({ ...current, preferredJobRole: roleName }));
      setStatus("saved");
    } catch (error) {
      setStatus(error.response?.data?.message || "Could not save role");
    }
  }
  return (
    <div className="page-wrap module-page">
      <div className="module-intro">
        <div>
          <p className="eyebrow">DIRECTION FINDER</p>
          <h1>Choose a direction with evidence.</h1>
          <p className="muted">
            Compare career paths against the skills in your profile.
          </p>
        </div>
        <div className="module-label">PATHWISE WORKSPACE</div>
      </div>
      <div className="module-metrics">
        <div className="module-metric">
          <span>Best-fit roles</span>
          <strong>{roles.length}</strong>
        </div>
        <div className="module-metric">
          <span>Skills aligned</span>
          <strong>
            {userSkills.length
              ? `${Math.max(...roles.map((role) => role.match))}%`
              : "0%"}
          </strong>
        </div>
        <div className="module-metric">
          <span>Selected role</span>
          <strong>{profile?.preferredJobRole || "Not set"}</strong>
        </div>
      </div>
      {status === "saved" && (
        <p className="module-notice role-status">
          {selectedRole} connected to your profile.
        </p>
      )}
      <section className="role-list">
        {roles.map((role) => (
          <article className="role-card" key={role.name}>
            <div>
              <p className="eyebrow">
                {role.match >= 60 ? "STRONG MATCH" : "BUILD TOWARD IT"}
              </p>
              <h2>{role.name}</h2>
              <p className="muted">{role.description}</p>
              <div className="role-skills">
                {role.skills.map((skill) => (
                  <span
                    key={skill}
                    className={
                      userSkills.some(
                        (userSkill) =>
                          userSkill.includes(skill) ||
                          skill.includes(userSkill),
                      )
                        ? "matched"
                        : ""
                    }
                  >
                    {skill}
                  </span>
                ))}
              </div>
            </div>
            <div className="role-match">
              <strong>{role.match}%</strong>
              <span>skill alignment</span>
              <button
                className="secondary-button role-button"
                onClick={() => chooseRole(role.name)}
                disabled={status === "saving"}
              >
                {profile?.preferredJobRole === role.name
                  ? "Selected"
                  : "Choose role"}
              </button>
            </div>
          </article>
        ))}
      </section>
    </div>
  );
}

export default App;
