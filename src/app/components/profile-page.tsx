import { useState, useEffect } from "react";
import { Header } from "./header";
import {
  InputField,
  PrimaryButton,
  SecondaryButton,
  SelectField,
} from "./ui-components";
import { Mail, Briefcase, Shield, Calendar, CheckCircle } from "lucide-react";
import { useCurrentUser } from "@/lib/user-context";
import { useApi } from "@/lib/api";
import { useMissions } from "@/lib/hooks";

function getInitials(name: string) {
  return name
    .split(" ")
    .map((n) => n[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();
}

function roleColor(role: string) {
  if (role === "MANAGER") return "bg-blue-100 text-blue-700";
  if (role === "PARTNER") return "bg-purple-100 text-purple-700";
  return "bg-[#FFF9CC] text-[#7A6800]";
}

export function ProfilePage() {
  const { dbUser, loading, refetch: refetchUser } = useCurrentUser();
  const api = useApi();
  const { missions, loading: missionsLoading } = useMissions();

  const [name, setName] = useState("");
  const [missionId, setMissionId] = useState("");
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    if (dbUser) {
      setName(dbUser.name);
      setMissionId(dbUser.missionId ?? "");
    }
  }, [dbUser]);

  const handleSave = async () => {
    if (!dbUser) return;
    setSaving(true);
    try {
      await api.patch(`/users/me`, { name, missionId: missionId || null });
      await refetchUser();
      setSaved(true);
      setTimeout(() => setSaved(false), 2500);
    } catch (err) {
      console.error("Failed to save profile:", err);
    } finally {
      setSaving(false);
    }
  };

  if (loading || !dbUser) {
    return (
      <>
        <Header title="Profile" />
        <div className="flex-1 flex items-center justify-center">
          <div className="w-8 h-8 border-4 border-[#FFE600] border-t-transparent rounded-full animate-spin" />
        </div>
      </>
    );
  }

  const initials = getInitials(dbUser.name);
  const missionName = dbUser.mission?.name ?? null;
  const memberSince = new Date(dbUser.createdAt).toLocaleDateString("en-US", {
    month: "long",
    year: "numeric",
  });
  const missionOptions = [
    { value: "", label: "— No Mission —" },
    ...missions.map((m) => ({ value: m.id, label: m.name })),
  ];

  return (
    <>
      <Header title="Profile" />
      <div className="flex-1 bg-[#F5F5F5] overflow-y-auto">
        {/* Hero Banner */}
        <div className="bg-[#161D23] h-36 relative" />

        {/* Avatar + Name row — overlapping the banner */}
        <div className="max-w-[720px] mx-auto px-4 sm:px-8">
          <div className="relative -mt-16 mb-6 flex flex-col sm:flex-row sm:items-end gap-4">
            {/* Avatar */}
            <div
              className="w-[90px] h-[90px] rounded-full bg-[#FFE600] flex items-center justify-center text-[#1A1A1A] shrink-0 border-4 border-white"
              style={{
                fontSize: "28px",
                fontWeight: 700,
                boxShadow: "0 2px 12px rgba(0,0,0,0.18)",
              }}
            >
              {initials}
            </div>

            {/* Name + badges */}
            <div className="pb-1">
              <h1
                className="text-[#1A1A1A]"
                style={{ fontSize: "22px", fontWeight: 700 }}
              >
                {dbUser.name}
              </h1>
              <div className="flex flex-wrap items-center gap-2 mt-1">
                <span
                  className={`px-2.5 py-0.5 rounded-full text-xs font-semibold ${roleColor(dbUser.role)}`}
                >
                  {dbUser.role.charAt(0) + dbUser.role.slice(1).toLowerCase()}
                </span>
                {missionName && (
                  <span className="px-2.5 py-0.5 rounded-full bg-[#E8F5E9] text-[#2E7D32] text-xs font-semibold">
                    {missionName}
                  </span>
                )}
              </div>
            </div>
          </div>

          {/* Stats strip */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-6">
            {[
              { icon: Mail, label: "Email", value: dbUser.email },
              { icon: Briefcase, label: "Mission", value: missionName ?? "—" },
              {
                icon: Shield,
                label: "Role",
                value:
                  dbUser.role.charAt(0) + dbUser.role.slice(1).toLowerCase(),
              },
              { icon: Calendar, label: "Member Since", value: memberSince },
            ].map(({ icon: Icon, label, value }) => (
              <div
                key={label}
                className="bg-white rounded-[8px] border border-[#E5E5E5] px-4 py-3"
                style={{ boxShadow: "0 1px 3px rgba(0,0,0,0.06)" }}
              >
                <div className="flex items-center gap-1.5 mb-1">
                  <Icon size={13} className="text-[#999]" />
                  <span
                    className="text-[#999]"
                    style={{ fontSize: "11px", fontWeight: 500 }}
                  >
                    {label}
                  </span>
                </div>
                <p
                  className="text-[#333] truncate"
                  style={{ fontSize: "13px", fontWeight: 600 }}
                >
                  {value}
                </p>
              </div>
            ))}
          </div>

          {/* Edit Card */}
          <div
            className="bg-white rounded-[8px] border border-[#E5E5E5] mb-8"
            style={{ boxShadow: "0 1px 4px rgba(0,0,0,0.07)" }}
          >
            <div className="px-6 py-4 border-b border-[#EEEEEE]">
              <h2
                className="text-[#333]"
                style={{ fontSize: "15px", fontWeight: 700 }}
              >
                Edit Profile
              </h2>
              <p className="text-[#999]" style={{ fontSize: "12px" }}>
                Update your display name and mission assignment
              </p>
            </div>
            <div className="px-6 py-6 flex flex-col gap-5">
              <InputField
                label="Display Name"
                value={name}
                onChange={setName}
              />
              {!missionsLoading && (
                <SelectField
                  label="Mission"
                  value={missionId}
                  onChange={setMissionId}
                  options={missionOptions}
                />
              )}

              {/* Read-only email */}
              <div>
                <label
                  className="block mb-1 text-[#555]"
                  style={{ fontSize: "13px", fontWeight: 500 }}
                >
                  Email
                </label>
                <div
                  className="w-full h-[40px] px-3 rounded-[4px] border border-[#DDD] bg-[#F9F9F9] text-[#999] flex items-center"
                  style={{ fontSize: "14px" }}
                >
                  {dbUser.email}
                </div>
                <p className="text-[#BBBBBB] mt-1" style={{ fontSize: "11px" }}>
                  Email is managed through your identity provider.
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-3 pt-1">
                <PrimaryButton onClick={handleSave}>
                  {saving ? "Saving…" : "Save Changes"}
                </PrimaryButton>
                <SecondaryButton
                  onClick={() => {
                    setName(dbUser.name);
                    setMissionId(dbUser.missionId ?? "");
                  }}
                >
                  Cancel
                </SecondaryButton>
                {saved && (
                  <span
                    className="flex items-center gap-1 text-[#2E7D32]"
                    style={{ fontSize: "13px" }}
                  >
                    <CheckCircle size={14} />
                    Saved!
                  </span>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
