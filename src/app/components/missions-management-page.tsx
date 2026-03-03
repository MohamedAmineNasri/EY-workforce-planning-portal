import { useState } from "react";
import { Header } from "./header";
import {
  PrimaryButton,
  SecondaryButton,
  DangerButton,
  InputField,
} from "./ui-components";
import { Pencil, Trash2, Plus, Briefcase } from "lucide-react";
import { useMissions } from "@/lib/hooks";
import { useApi } from "@/lib/api";

export function MissionsManagementPage() {
  const { missions, loading, refetch } = useMissions();
  const api = useApi();

  const [newName, setNewName] = useState("");
  const [creating, setCreating] = useState(false);

  const [editingId, setEditingId] = useState<string | null>(null);
  const [editName, setEditName] = useState("");
  const [savingId, setSavingId] = useState<string | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  const handleCreate = async () => {
    if (!newName.trim()) return;
    setCreating(true);
    try {
      await api.post("/missions", { name: newName.trim() });
      setNewName("");
      await refetch();
    } catch (err) {
      console.error("Failed to create mission:", err);
    } finally {
      setCreating(false);
    }
  };

  const handleRename = async (id: string) => {
    if (!editName.trim()) return;
    setSavingId(id);
    try {
      await api.patch(`/missions/${id}`, { name: editName.trim() });
      setEditingId(null);
      await refetch();
    } catch (err) {
      console.error("Failed to rename mission:", err);
    } finally {
      setSavingId(null);
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm("Delete this mission? All assigned users will be unassigned."))
      return;
    setDeletingId(id);
    try {
      await api.delete(`/missions/${id}`);
      await refetch();
    } catch (err) {
      console.error("Failed to delete mission:", err);
    } finally {
      setDeletingId(null);
    }
  };

  return (
    <>
      <Header title="Mission Management" />
      <div className="flex-1 p-4 sm:p-8 bg-white overflow-y-auto">
        {/* Create new mission */}
        <div
          className="bg-white rounded-[6px] border border-[#CCCCCC] p-5 sm:p-6 mb-6"
          style={{ boxShadow: "0 1px 4px rgba(0,0,0,0.08)" }}
        >
          <h3
            className="text-[#333333] mb-4"
            style={{ fontSize: "16px", fontWeight: 600 }}
          >
            Add New Mission
          </h3>
          <div className="flex flex-col sm:flex-row gap-3">
            <div className="flex-1">
              <InputField
                placeholder="Mission name (e.g. Alpha, Cloud Migration…)"
                value={newName}
                onChange={setNewName}
              />
            </div>
            <PrimaryButton onClick={handleCreate}>
              <span className="flex items-center gap-2">
                {creating ? (
                  <div className="w-4 h-4 border-2 border-[#333] border-t-transparent rounded-full animate-spin" />
                ) : (
                  <Plus size={16} />
                )}
                Create Mission
              </span>
            </PrimaryButton>
          </div>
        </div>

        {/* Missions list */}
        <div
          className="bg-white rounded-[6px] border border-[#CCCCCC]"
          style={{ boxShadow: "0 1px 4px rgba(0,0,0,0.08)" }}
        >
          <div className="px-6 py-4 border-b border-[#CCCCCC] flex items-center justify-between">
            <h3
              className="text-[#333333]"
              style={{ fontSize: "16px", fontWeight: 600 }}
            >
              All Missions
            </h3>
            <span className="text-[#999999]" style={{ fontSize: "13px" }}>
              {missions.length} mission{missions.length !== 1 ? "s" : ""}
            </span>
          </div>

          {loading ? (
            <div className="flex items-center justify-center py-16">
              <div className="w-8 h-8 border-4 border-[#FFE600] border-t-transparent rounded-full animate-spin" />
            </div>
          ) : missions.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-16 text-[#999999]">
              <Briefcase size={32} className="mb-3 opacity-40" />
              <p style={{ fontSize: "14px" }}>
                No missions yet. Create one above.
              </p>
            </div>
          ) : (
            <ul>
              {missions.map((mission, i) => (
                <li
                  key={mission.id}
                  className={`flex items-center justify-between gap-4 px-6 py-4 border-b border-[#EEEEEE] last:border-0 ${
                    i % 2 === 1 ? "bg-[#F9F9F9]" : "bg-white"
                  }`}
                >
                  {editingId === mission.id ? (
                    <div className="flex flex-1 flex-col sm:flex-row gap-3 items-start sm:items-center">
                      <div className="flex-1 w-full">
                        <InputField value={editName} onChange={setEditName} />
                      </div>
                      <div className="flex gap-2 shrink-0">
                        <PrimaryButton onClick={() => handleRename(mission.id)}>
                          {savingId === mission.id ? "Saving…" : "Save"}
                        </PrimaryButton>
                        <SecondaryButton onClick={() => setEditingId(null)}>
                          Cancel
                        </SecondaryButton>
                      </div>
                    </div>
                  ) : (
                    <>
                      <div className="flex items-center gap-3 min-w-0">
                        <div className="w-8 h-8 rounded-full bg-[#FFE600] flex items-center justify-center shrink-0">
                          <Briefcase size={14} className="text-[#333333]" />
                        </div>
                        <span
                          className="text-[#333333] truncate"
                          style={{ fontSize: "15px", fontWeight: 500 }}
                        >
                          {mission.name}
                        </span>
                      </div>
                      <div className="flex items-center gap-2 shrink-0">
                        <button
                          onClick={() => {
                            setEditingId(mission.id);
                            setEditName(mission.name);
                          }}
                          className="flex items-center gap-1.5 px-3 py-1.5 border border-[#CCCCCC] rounded-[4px] text-[#555] hover:bg-[#F5F5F5] transition-colors cursor-pointer"
                          style={{ fontSize: "13px" }}
                        >
                          <Pencil size={13} />
                          <span className="hidden sm:inline">Rename</span>
                        </button>
                        <button
                          onClick={() => handleDelete(mission.id)}
                          disabled={deletingId === mission.id}
                          className="flex items-center gap-1.5 px-3 py-1.5 border border-[#FFCDD2] rounded-[4px] text-[#B71C1C] hover:bg-[#FFEBEE] transition-colors cursor-pointer disabled:opacity-50"
                          style={{ fontSize: "13px" }}
                        >
                          {deletingId === mission.id ? (
                            <div className="w-3 h-3 border-2 border-[#B71C1C] border-t-transparent rounded-full animate-spin" />
                          ) : (
                            <Trash2 size={13} />
                          )}
                          <span className="hidden sm:inline">Delete</span>
                        </button>
                      </div>
                    </>
                  )}
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </>
  );
}
