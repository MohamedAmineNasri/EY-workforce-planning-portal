import { useState, useEffect } from "react";
import { Header } from "./header";
import {
  Avatar,
  InputField,
  PrimaryButton,
  SecondaryButton,
  MissionTag,
  SelectField,
} from "./ui-components";
import { Mail, Briefcase, Shield } from "lucide-react";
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
  const missionOptions = [
    { value: "", label: "— No Mission —" },
    ...missions.map((m) => ({ value: m.id, label: m.name })),
  ];

  return (
    <>
      <Header title="Profile" />
      <div className="flex-1 p-4 sm:p-8 bg-white overflow-y-auto">
        <div className="max-w-[640px]">
          {/* Profile Card */}
          <div
            className="bg-white rounded-[6px] border border-[#CCCCCC] p-5 sm:p-8 mb-6"
            style={{ boxShadow: "0 1px 4px rgba(0,0,0,0.08)" }}
          >
            <div className="flex flex-col sm:flex-row items-start sm:items-center gap-4 sm:gap-6 mb-8">
              <Avatar initials={initials} size={80} />
              <div>
                <h2
                  className="text-[#333333]"
                  style={{ fontSize: "24px", fontWeight: 700 }}
                >
                  {dbUser.name}
                </h2>
                <div className="flex items-center gap-3 mt-2">
                  <span
                    className="bg-[#FFE600] text-[#333333] px-2 py-0.5 rounded-[4px]"
                    style={{ fontSize: "12px", fontWeight: 600 }}
                  >
                    {dbUser.role.charAt(0) + dbUser.role.slice(1).toLowerCase()}
                  </span>
                  {missionName && <MissionTag mission={missionName} />}
                </div>
              </div>
            </div>

            {/* Info Cards */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-8">
              <div className="bg-[#F5F5F5] rounded-[6px] p-4 flex items-center gap-3">
                <Mail size={18} className="text-[#999999] shrink-0" />
                <div className="min-w-0">
                  <div className="text-[#999999]" style={{ fontSize: "11px" }}>
                    Email
                  </div>
                  <div
                    className="text-[#333333] truncate"
                    style={{ fontSize: "13px" }}
                  >
                    {dbUser.email}
                  </div>
                </div>
              </div>
              <div className="bg-[#F5F5F5] rounded-[6px] p-4 flex items-center gap-3">
                <Briefcase size={18} className="text-[#999999]" />
                <div>
                  <div className="text-[#999999]" style={{ fontSize: "11px" }}>
                    Mission
                  </div>
                  <div className="text-[#333333]" style={{ fontSize: "13px" }}>
                    {missionName ?? "—"}
                  </div>
                </div>
              </div>
              <div className="bg-[#F5F5F5] rounded-[6px] p-4 flex items-center gap-3">
                <Shield size={18} className="text-[#999999]" />
                <div>
                  <div className="text-[#999999]" style={{ fontSize: "11px" }}>
                    Role
                  </div>
                  <div className="text-[#333333]" style={{ fontSize: "13px" }}>
                    {dbUser.role.charAt(0) + dbUser.role.slice(1).toLowerCase()}
                  </div>
                </div>
              </div>
            </div>

            {/* Edit Form */}
            <div className="border-t border-[#EEEEEE] pt-6">
              <h3
                className="text-[#333333] mb-4"
                style={{ fontSize: "16px", fontWeight: 600 }}
              >
                Edit Profile
              </h3>
              <div className="flex flex-col gap-4">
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
                <InputField
                  label="Email"
                  type="email"
                  value={dbUser.email}
                  onChange={() => {}}
                />
                <p className="text-[#999999]" style={{ fontSize: "12px" }}>
                  Email is managed through your identity provider and cannot be
                  changed here.
                </p>
                <div className="flex flex-wrap gap-3 mt-2 items-center">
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
                      className="text-[#2E7D32]"
                      style={{ fontSize: "13px" }}
                    >
                      ✓ Saved!
                    </span>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
