import { useState } from "react";
import { Header } from "./header";
import {
  PrimaryButton,
  SecondaryButton,
  DangerButton,
  InputField,
  Modal,
} from "./ui-components";
import { Plus, Pencil, Trash2, Eye } from "lucide-react";
import { useAllStatuses, type StatusItem } from "@/lib/hooks";
import { useApi } from "@/lib/api";

const COLOR_PALETTE = [
  "#2E7D32",
  "#1565C0",
  "#6A1B9A",
  "#E65100",
  "#B71C1C",
  "#37474F",
  "#78909C",
  "#00695C",
  "#C62828",
  "#AD1457",
  "#4527A0",
  "#0277BD",
];

export function StatusManagementPage() {
  const { statuses, loading, refetch } = useAllStatuses();
  const api = useApi();

  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<StatusItem | null>(null);
  const [formName, setFormName] = useState("");
  const [formColor, setFormColor] = useState("#2E7D32");
  const [formActive, setFormActive] = useState(true);
  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState<string | null>(null);

  const openCreate = () => {
    setEditing(null);
    setFormName("");
    setFormColor("#2E7D32");
    setFormActive(true);
    setModalOpen(true);
  };

  const openEdit = (s: StatusItem) => {
    setEditing(s);
    setFormName(s.name);
    setFormColor(s.color);
    setFormActive(s.isActive);
    setModalOpen(true);
  };

  const save = async () => {
    setSaving(true);
    try {
      if (editing) {
        await api.patch(`/statuses/${editing.id}`, {
          name: formName,
          color: formColor,
          isActive: formActive,
        });
      } else {
        await api.post("/statuses", { name: formName, color: formColor });
      }
      await refetch();
      setModalOpen(false);
    } catch (err) {
      console.error("Failed to save status:", err);
    } finally {
      setSaving(false);
    }
  };

  const remove = async (id: string) => {
    setDeleting(id);
    try {
      await api.patch(`/statuses/${id}`, { isActive: false });
      await refetch();
    } catch (err) {
      console.error("Failed to deactivate status:", err);
    } finally {
      setDeleting(null);
    }
  };

  if (loading) {
    return (
      <>
        <Header title="Status Management" />
        <div className="flex-1 flex items-center justify-center">
          <div className="w-8 h-8 border-4 border-[#FFE600] border-t-transparent rounded-full animate-spin" />
        </div>
      </>
    );
  }

  return (
    <>
      <Header title="Status Management" />
      <div className="flex-1 p-8 bg-white overflow-y-auto">
        <div className="flex items-center justify-between mb-6">
          <p className="text-[#999999]" style={{ fontSize: "14px" }}>
            Manage attendance status types. System statuses cannot be modified.
          </p>
          <PrimaryButton onClick={openCreate}>
            <span className="flex items-center gap-2">
              <Plus size={16} /> Create Status
            </span>
          </PrimaryButton>
        </div>

        <div
          className="bg-white rounded-[6px] border border-[#CCCCCC]"
          style={{ boxShadow: "0 1px 4px rgba(0,0,0,0.08)" }}
        >
          <table className="w-full">
            <thead>
              <tr className="bg-[#F5F5F5]">
                <th
                  className="text-left px-6 py-3 text-[#333333] w-[60px]"
                  style={{ fontSize: "13px", fontWeight: 600 }}
                >
                  Color
                </th>
                <th
                  className="text-left px-6 py-3 text-[#333333]"
                  style={{ fontSize: "13px", fontWeight: 600 }}
                >
                  Name
                </th>
                <th
                  className="text-left px-6 py-3 text-[#333333]"
                  style={{ fontSize: "13px", fontWeight: 600 }}
                >
                  Type
                </th>
                <th
                  className="text-center px-6 py-3 text-[#333333]"
                  style={{ fontSize: "13px", fontWeight: 600 }}
                >
                  Active
                </th>
                <th
                  className="text-center px-6 py-3 text-[#333333]"
                  style={{ fontSize: "13px", fontWeight: 600 }}
                >
                  Actions
                </th>
              </tr>
            </thead>
            <tbody>
              {statuses.map((s, i) => (
                <tr
                  key={s.id}
                  className={`border-b border-[#EEEEEE] hover:bg-[#FFF3B0]/40 ${i % 2 === 1 ? "bg-[#F9F9F9]" : ""}`}
                >
                  <td className="px-6 py-3">
                    <span
                      className="w-5 h-5 rounded-full inline-block"
                      style={{ backgroundColor: s.color }}
                    />
                  </td>
                  <td
                    className="px-6 py-3 text-[#333333]"
                    style={{ fontSize: "14px", fontWeight: 500 }}
                  >
                    {s.name}
                  </td>
                  <td className="px-6 py-3">
                    <span
                      className={`px-2 py-0.5 rounded-[3px] ${s.isSystem ? "bg-[#EEEEEE] text-[#666]" : "bg-[#FFF3B0] text-[#333]"}`}
                      style={{ fontSize: "11px", fontWeight: 600 }}
                    >
                      {s.isSystem ? "System" : "Custom"}
                    </span>
                  </td>
                  <td className="px-6 py-3 text-center">
                    {s.isActive ? (
                      <span
                        className="text-[#2E7D32]"
                        style={{ fontSize: "14px" }}
                      >
                        &#10003;
                      </span>
                    ) : (
                      <span
                        className="text-[#999]"
                        style={{ fontSize: "14px" }}
                      >
                        &#10007;
                      </span>
                    )}
                  </td>
                  <td className="px-6 py-3 text-center">
                    <div className="flex items-center justify-center gap-1">
                      {s.isSystem ? (
                        <button className="p-1.5 rounded hover:bg-[#F5F5F5] cursor-pointer text-[#999999]">
                          <Eye size={14} />
                        </button>
                      ) : (
                        <>
                          <button
                            onClick={() => openEdit(s)}
                            className="p-1.5 rounded hover:bg-[#F5F5F5] cursor-pointer text-[#999999] hover:text-[#333]"
                          >
                            <Pencil size={14} />
                          </button>
                          <button
                            onClick={() => remove(s.id)}
                            disabled={deleting === s.id}
                            className="p-1.5 rounded hover:bg-[#F5F5F5] cursor-pointer text-[#999999] hover:text-[#B71C1C] disabled:opacity-40"
                          >
                            {deleting === s.id ? (
                              <div className="w-3.5 h-3.5 border-2 border-[#B71C1C] border-t-transparent rounded-full animate-spin" />
                            ) : (
                              <Trash2 size={14} />
                            )}
                          </button>
                        </>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Modal */}
        {modalOpen && (
          <Modal
            title={editing ? "Edit Status" : "Create Status"}
            onClose={() => setModalOpen(false)}
            actions={
              <>
                <SecondaryButton onClick={() => setModalOpen(false)}>
                  Cancel
                </SecondaryButton>
                <PrimaryButton onClick={save}>
                  {saving ? "Saving…" : "Save"}
                </PrimaryButton>
              </>
            }
          >
            <div className="flex flex-col gap-4">
              <InputField
                label="Status Name"
                value={formName}
                onChange={setFormName}
                placeholder="e.g. Conference"
              />
              <div>
                <label
                  className="text-[#333333] block mb-2"
                  style={{ fontSize: "14px", fontWeight: 500 }}
                >
                  Color
                </label>
                <div className="flex gap-2 flex-wrap">
                  {COLOR_PALETTE.map((c) => (
                    <button
                      key={c}
                      onClick={() => setFormColor(c)}
                      className={`w-8 h-8 rounded-full cursor-pointer border-2 transition-all ${formColor === c ? "border-[#333333] scale-110" : "border-transparent"}`}
                      style={{ backgroundColor: c }}
                    />
                  ))}
                </div>
              </div>
              {editing && (
                <div className="flex items-center gap-3">
                  <label
                    className="text-[#333333]"
                    style={{ fontSize: "14px", fontWeight: 500 }}
                  >
                    Active
                  </label>
                  <button
                    onClick={() => setFormActive(!formActive)}
                    className={`w-10 h-6 rounded-full transition-colors cursor-pointer ${formActive ? "bg-[#2E7D32]" : "bg-[#CCCCCC]"}`}
                  >
                    <span
                      className={`block w-4 h-4 rounded-full bg-white transition-transform mx-1 ${formActive ? "translate-x-4" : ""}`}
                    />
                  </button>
                </div>
              )}
            </div>
          </Modal>
        )}
      </div>
    </>
  );
}
