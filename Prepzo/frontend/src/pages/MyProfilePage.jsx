
import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import {
  UserRound,
  Mail,
  Phone,
  MapPin,
  GraduationCap,
  BriefcaseBusiness,
  Code2,
  Save,
  LoaderCircle,
  Plus,
  X,
  ShieldCheck,
  CalendarDays,
  Camera,
} from "lucide-react";
import { useAuth } from "../context/AuthContext";


const API_BASE_URL =
  import.meta.env.VITE_API_BASE_URL || "http://localhost:8080";

const initialForm = {
  phoneNumber: "",
  location: "",
  college: "",
  degree: "",
  branch: "",
  graduationYear: "",
  experienceLevel: "",
  targetRole: "",
  preferredDomain: "",
  technicalSkills: [],
};

export default function MyProfilePage() {
  const { currentUser } = useAuth();

  const [form, setForm] = useState(initialForm);
  const [userData, setUserData] = useState(null);
  const [skillInput, setSkillInput] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const userName =
    userData?.name ||
    currentUser?.displayName ||
    currentUser?.email?.split("@")[0] ||
    "Student";

  const userEmail = userData?.email || currentUser?.email || "";

  const googleProvider = currentUser?.providerData?.find(
    (provider) => provider.providerId === "google.com"
  );

  const photoURL =
    userData?.photoUrl ||
    currentUser?.photoURL ||
    googleProvider?.photoURL ||
    "";

  const authProvider =
    userData?.authProvider ||
    (googleProvider ? "google.com" : "password");

  const initials = userName
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0])
    .join("")
    .toUpperCase();

  // Fetch the logged-in user's profile
  useEffect(() => {
    let cancelled = false;

    const fetchProfile = async () => {
      try {
        setLoading(true);
        setError("");

        const token = await currentUser.getIdToken();

        const response = await fetch(`${API_BASE_URL}/api/users/me`, {
          method: "GET",
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json",
          },
        });

        if (!response.ok) {
          throw new Error("Unable to load your profile.");
        }

        const data = await response.json();

        if (cancelled) return;

        setUserData(data);

        setForm({
          phoneNumber: data.phoneNumber || "",
          location: data.location || "",
          college: data.college || "",
          degree: data.degree || "",
          branch: data.branch || "",
          graduationYear: data.graduationYear
            ? String(data.graduationYear)
            : "",
          experienceLevel: data.experienceLevel || "",
          targetRole: data.targetRole || "",
          preferredDomain: data.preferredDomain || "",
          technicalSkills: data.technicalSkills || [],
        });
      } catch (err) {
        if (!cancelled) {
          setError(err.message || "Something went wrong.");
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    };

    if (currentUser) {
      fetchProfile();
    }

    return () => {
      cancelled = true;
    };
  }, [currentUser]);

  const handleChange = (event) => {
    const { name, value } = event.target;

    setForm((previous) => ({
      ...previous,
      [name]: value,
    }));
  };

  const addSkill = () => {
    const skill = skillInput.trim();

    if (!skill) return;

    const alreadyExists = form.technicalSkills.some(
      (item) => item.toLowerCase() === skill.toLowerCase()
    );

    if (!alreadyExists) {
      setForm((previous) => ({
        ...previous,
        technicalSkills: [...previous.technicalSkills, skill],
      }));
    }

    setSkillInput("");
  };

  const removeSkill = (skillToRemove) => {
    setForm((previous) => ({
      ...previous,
      technicalSkills: previous.technicalSkills.filter(
        (skill) => skill !== skillToRemove
      ),
    }));
  };

  const handleSkillKeyDown = (event) => {
    if (event.key === "Enter") {
      event.preventDefault();
      addSkill();
    }
  };

  // Save the complete editable profile
  const handleSave = async (event) => {
    event.preventDefault();

    try {
      setSaving(true);
      setError("");
      setSuccess("");

      const token = await currentUser.getIdToken();

      const payload = {
        ...form,
        graduationYear: form.graduationYear
          ? Number(form.graduationYear)
          : null,
      };

      const response = await fetch(`${API_BASE_URL}/api/users/me`, {
        method: "PUT",
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify(payload),
      });

      if (!response.ok) {
        throw new Error("Unable to save your profile. Please try again.");
      }

      const updatedData = await response.json();

      setUserData(updatedData);

      setForm({
        ...form,
        graduationYear: updatedData.graduationYear
          ? String(updatedData.graduationYear)
          : "",
      });

      setSuccess("Your profile has been updated successfully.");

      window.setTimeout(() => setSuccess(""), 4000);
    } catch (err) {
      setError(err.message || "Something went wrong while saving.");
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <div className="text-center">
          <LoaderCircle
            size={32}
            className="mx-auto animate-spin text-blue-600"
          />
          <p className="mt-4 text-sm font-medium text-slate-500">
            Loading your profile...
          </p>
        </div>
      </div>
    );
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35 }}
      className="mx-auto max-w-5xl space-y-7"
    >
      {/* Page heading */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <div className="mb-2 flex items-center gap-2 text-xs font-semibold text-blue-600">
            <UserRound size={15} />
            Account
          </div>

          <h1 className="text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl">
            My Profile
          </h1>

          <p className="mt-2 text-sm text-slate-400">
            Manage your personal information and career preferences.
          </p>
        </div>

        <button
          type="submit"
          form="profile-form"
          disabled={saving}
          className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-blue-600 to-cyan-500 px-5 py-3 text-xs font-bold text-white shadow-lg shadow-blue-100 transition hover:-translate-y-0.5 hover:shadow-xl disabled:cursor-not-allowed disabled:opacity-60"
        >
          {saving ? (
            <LoaderCircle size={16} className="animate-spin" />
          ) : (
            <Save size={16} />
          )}
          {saving ? "Saving..." : "Save Changes"}
        </button>
      </div>

      {/* Messages */}
      {error && (
        <div className="rounded-xl border border-red-100 bg-red-50 px-4 py-3 text-sm text-red-600">
          {error}
        </div>
      )}

      {success && (
        <div className="rounded-xl border border-emerald-100 bg-emerald-50 px-4 py-3 text-sm text-emerald-700">
          {success}
        </div>
      )}

      <form id="profile-form" onSubmit={handleSave} className="space-y-6">
        {/* Profile overview */}
        <section className="overflow-hidden rounded-2xl border border-slate-100 bg-white shadow-sm">
          <div className="h-28 bg-gradient-to-r from-blue-600 via-blue-500 to-cyan-500" />

          <div className="flex flex-col gap-4 px-6 pb-6 sm:flex-row sm:items-end">
            <div className="-mt-12 flex h-24 w-24 shrink-0 items-center justify-center overflow-hidden rounded-2xl border-4 border-white bg-gradient-to-br from-blue-600 to-cyan-500 text-2xl font-extrabold text-white shadow-lg">
              {photoURL ? (
                <img
                  src={photoURL}
                  alt={userName}
                  referrerPolicy="no-referrer"
                  onError={(event) => {
                    event.currentTarget.style.display = "none";
                  }}
                  className="h-full w-full object-cover"
                />
              ) : (
                initials
              )}
            </div>

            <div className="min-w-0 flex-1 pb-1">
              <h2 className="truncate text-xl font-extrabold text-slate-900">
                {userName}
              </h2>

              <p className="mt-1 truncate text-sm text-slate-400">
                {userEmail}
              </p>
            </div>

            <div className="flex items-center gap-2 rounded-full border border-emerald-100 bg-emerald-50 px-3 py-2 text-[11px] font-bold text-emerald-700">
              <ShieldCheck size={15} />
              Account Connected
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 border-t border-slate-100 px-6 py-4 sm:grid-cols-2">
            <InfoItem
              icon={Mail}
              label="Email address"
              value={userEmail}
            />

            <InfoItem
              icon={ShieldCheck}
              label="Login provider"
              value={
                authProvider === "google.com"
                  ? "Google"
                  : "Email & Password"
              }
            />

            <InfoItem
              icon={CalendarDays}
              label="Member since"
              value={
                userData?.createdAt
                  ? new Date(userData.createdAt).toLocaleDateString(
                      "en-IN",
                      { day: "numeric", month: "long", year: "numeric" }
                    )
                  : "Not available"
              }
            />
          </div>
        </section>

        {/* Personal information */}
        <ProfileSection
          icon={UserRound}
          title="Personal Information"
          description="Your basic contact and personal details."
        >
          <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
            <InputField
              label="Full Name"
              value={userName}
              icon={UserRound}
              disabled
              helper="Managed through your Firebase account."
            />

            <InputField
              label="Email Address"
              value={userEmail}
              icon={Mail}
              disabled
              helper="Your registered account email."
            />

            <InputField
              label="Phone Number"
              name="phoneNumber"
              value={form.phoneNumber}
              onChange={handleChange}
              icon={Phone}
              placeholder="Enter your phone number"
            />

            <InputField
              label="Location"
              name="location"
              value={form.location}
              onChange={handleChange}
              icon={MapPin}
              placeholder="City, State"
            />
          </div>
        </ProfileSection>

        {/* Education */}
        <ProfileSection
          icon={GraduationCap}
          title="Education"
          description="Tell us about your academic background."
        >
          <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
            <InputField
              label="College / University"
              name="college"
              value={form.college}
              onChange={handleChange}
              placeholder="Enter your institution"
            />

            <InputField
              label="Degree"
              name="degree"
              value={form.degree}
              onChange={handleChange}
              placeholder="e.g. B.Tech"
            />

            <InputField
              label="Branch / Specialization"
              name="branch"
              value={form.branch}
              onChange={handleChange}
              placeholder="e.g. Computer Science - AI & ML"
            />

            <InputField
              label="Graduation Year"
              name="graduationYear"
              value={form.graduationYear}
              onChange={handleChange}
              placeholder="e.g. 2027"
              type="number"
            />
          </div>
        </ProfileSection>

        {/* Career */}
        <ProfileSection
          icon={BriefcaseBusiness}
          title="Career Preferences"
          description="Help Prepzo personalize your interview preparation."
        >
          <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
            <SelectField
              label="Experience Level"
              name="experienceLevel"
              value={form.experienceLevel}
              onChange={handleChange}
              options={[
                "Student",
                "Fresher",
                "Intern",
                "0-1 Years",
                "1-3 Years",
                "3-5 Years",
                "5+ Years",
              ]}
            />

            <InputField
              label="Target Job Role"
              name="targetRole"
              value={form.targetRole}
              onChange={handleChange}
              placeholder="e.g. Software Developer"
            />

            <InputField
              label="Preferred Domain"
              name="preferredDomain"
              value={form.preferredDomain}
              onChange={handleChange}
              placeholder="e.g. Artificial Intelligence"
            />
          </div>
        </ProfileSection>

        {/* Skills */}
        <ProfileSection
          icon={Code2}
          title="Technical Skills"
          description="Add the technologies and tools you are comfortable working with."
        >
          <div className="flex flex-col gap-3 sm:flex-row">
            <input
              type="text"
              value={skillInput}
              onChange={(event) => setSkillInput(event.target.value)}
              onKeyDown={handleSkillKeyDown}
              placeholder="Enter a skill, e.g. Java"
              className="min-w-0 flex-1 rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm outline-none transition placeholder:text-slate-400 focus:border-blue-400 focus:bg-white focus:ring-4 focus:ring-blue-50"
            />

            <button
              type="button"
              onClick={addSkill}
              className="inline-flex items-center justify-center gap-2 rounded-xl border border-blue-100 bg-blue-50 px-5 py-3 text-xs font-bold text-blue-600 transition hover:bg-blue-100"
            >
              <Plus size={16} />
              Add Skill
            </button>
          </div>

          <div className="mt-5 flex flex-wrap gap-2">
            {form.technicalSkills.length > 0 ? (
              form.technicalSkills.map((skill) => (
                <span
                  key={skill}
                  className="inline-flex items-center gap-2 rounded-lg border border-blue-100 bg-blue-50 px-3 py-2 text-xs font-semibold text-blue-700"
                >
                  {skill}

                  <button
                    type="button"
                    onClick={() => removeSkill(skill)}
                    aria-label={`Remove ${skill}`}
                    className="rounded-full text-blue-400 transition hover:text-red-500"
                  >
                    <X size={14} />
                  </button>
                </span>
              ))
            ) : (
              <p className="text-xs text-slate-400">
                No skills added yet. Add your technical skills above.
              </p>
            )}
          </div>
        </ProfileSection>

        {/* Bottom save */}
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-blue-100 bg-blue-50/60 p-5">
          <div>
            <p className="text-sm font-bold text-slate-800">
              Keep your profile up to date
            </p>
            <p className="mt-1 text-xs text-slate-500">
              Your information helps personalize your Prepzo experience.
            </p>
          </div>

          <button
            type="submit"
            disabled={saving}
            className="inline-flex items-center gap-2 rounded-xl bg-blue-600 px-5 py-3 text-xs font-bold text-white shadow-md shadow-blue-100 transition hover:bg-blue-700 disabled:opacity-60"
          >
            {saving ? (
              <LoaderCircle size={16} className="animate-spin" />
            ) : (
              <Save size={16} />
            )}
            {saving ? "Saving..." : "Save Profile"}
          </button>
        </div>
      </form>
    </motion.div>
  );
}

// Reusable section container
function ProfileSection({ icon: Icon, title, description, children }) {
  return (
    <section className="rounded-2xl border border-slate-100 bg-white p-5 shadow-sm sm:p-7">
      <div className="mb-6 flex items-start gap-3">
        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
          <Icon size={20} />
        </div>

        <div>
          <h2 className="text-base font-extrabold text-slate-900">
            {title}
          </h2>
          <p className="mt-1 text-xs leading-5 text-slate-400">
            {description}
          </p>
        </div>
      </div>

      {children}
    </section>
  );
}

// Reusable text input
function InputField({
  label,
  name,
  value,
  onChange,
  icon: Icon,
  placeholder,
  type = "text",
  disabled = false,
  helper,
}) {
  return (
    <div>
      <label
        htmlFor={name || label}
        className="mb-2 block text-xs font-bold text-slate-700"
      >
        {label}
      </label>

      <div className="relative">
        {Icon && (
          <Icon
            size={16}
            className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400"
          />
        )}

        <input
          id={name || label}
          name={name}
          type={type}
          value={value}
          onChange={onChange}
          disabled={disabled}
          placeholder={placeholder}
          className={`w-full rounded-xl border border-slate-200 py-3 ${
            Icon ? "pl-10" : "pl-4"
          } pr-4 text-sm outline-none transition placeholder:text-slate-300 focus:border-blue-400 focus:bg-white focus:ring-4 focus:ring-blue-50 ${
            disabled
              ? "cursor-not-allowed bg-slate-50 text-slate-400"
              : "bg-slate-50 text-slate-700"
          }`}
        />
      </div>

      {helper && (
        <p className="mt-1.5 text-[10px] text-slate-400">{helper}</p>
      )}
    </div>
  );
}

// Reusable dropdown
function SelectField({ label, name, value, onChange, options }) {
  return (
    <div>
      <label
        htmlFor={name}
        className="mb-2 block text-xs font-bold text-slate-700"
      >
        {label}
      </label>

      <select
        id={name}
        name={name}
        value={value}
        onChange={onChange}
        className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-700 outline-none transition focus:border-blue-400 focus:bg-white focus:ring-4 focus:ring-blue-50"
      >
        <option value="">Select {label.toLowerCase()}</option>

        {options.map((option) => (
          <option key={option} value={option}>
            {option}
          </option>
        ))}
      </select>
    </div>
  );
}

// Read-only account information
function InfoItem({ icon: Icon, label, value }) {
  return (
    <div className="flex items-center gap-3">
      <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-slate-100 text-slate-500">
        <Icon size={17} />
      </div>

      <div className="min-w-0">
        <p className="text-[10px] font-medium text-slate-400">{label}</p>
        <p className="truncate text-xs font-bold text-slate-700">{value}</p>
      </div>
    </div>
  );
}
