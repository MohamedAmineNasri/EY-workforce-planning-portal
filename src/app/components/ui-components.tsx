import React, { useState, useRef, useEffect } from "react";
import { STATUS_COLORS } from "./ey-theme";

// Status Badge — accepts an optional explicit color; falls back to EY theme map
export function StatusBadge({
  status,
  color,
}: {
  status: string;
  color?: string;
}) {
  const c = color || STATUS_COLORS[status] || "#78909C";
  return (
    <span
      className="inline-block px-2 py-0.5 text-white rounded-[4px]"
      style={{ backgroundColor: c, fontSize: "11px", fontWeight: 600 }}
    >
      {status}
    </span>
  );
}

// KPI Card
export function KPICard({
  icon,
  title,
  value,
  trend,
}: {
  icon: React.ReactNode;
  title: string;
  value: string | number;
  trend?: string;
}) {
  return (
    <div
      className="bg-white rounded-[6px] p-6 border-l-4 border-l-[#FFE600]"
      style={{ boxShadow: "0 1px 4px rgba(0,0,0,0.08)" }}
    >
      <div className="flex items-center gap-3 mb-2">
        <span className="text-[#999999]">{icon}</span>
        <span className="text-[#999999]" style={{ fontSize: "12px" }}>
          {title}
        </span>
      </div>
      <div className="flex items-end gap-2">
        <span
          className="text-[#333333]"
          style={{ fontSize: "28px", fontWeight: 700 }}
        >
          {value}
        </span>
        {trend && (
          <span className="text-[#2E7D32] mb-1" style={{ fontSize: "12px" }}>
            {trend}
          </span>
        )}
      </div>
    </div>
  );
}

// Mission Tag
export function MissionTag({ mission }: { mission: string }) {
  return (
    <span
      className="inline-block px-2 py-0.5 bg-[#EEEEEE] text-[#333333] rounded-[3px]"
      style={{ fontSize: "12px" }}
    >
      {mission}
    </span>
  );
}

// Avatar
export function Avatar({
  initials,
  size = 32,
}: {
  initials: string;
  size?: number;
}) {
  return (
    <div
      className="rounded-full bg-[#FFE600] flex items-center justify-center text-[#333333] shrink-0"
      style={{
        width: size,
        height: size,
        fontSize: size * 0.38,
        fontWeight: 600,
      }}
    >
      {initials}
    </div>
  );
}

// Primary Button
export function PrimaryButton({
  children,
  onClick,
  className = "",
}: {
  children: React.ReactNode;
  onClick?: () => void;
  className?: string;
}) {
  return (
    <button
      onClick={onClick}
      className={`bg-[#FFE600] text-[#333333] px-4 rounded-[4px] cursor-pointer hover:bg-[#FFD600] transition-colors ${className}`}
      style={{ height: "40px", fontWeight: 700 }}
    >
      {children}
    </button>
  );
}

// Secondary Button
export function SecondaryButton({
  children,
  onClick,
  className = "",
}: {
  children: React.ReactNode;
  onClick?: () => void;
  className?: string;
}) {
  return (
    <button
      onClick={onClick}
      className={`bg-white text-[#333333] border border-[#CCCCCC] px-4 rounded-[4px] cursor-pointer hover:bg-[#F5F5F5] transition-colors ${className}`}
      style={{ height: "40px", fontWeight: 600 }}
    >
      {children}
    </button>
  );
}

// Danger Button
export function DangerButton({
  children,
  onClick,
}: {
  children: React.ReactNode;
  onClick?: () => void;
}) {
  return (
    <button
      onClick={onClick}
      className="bg-[#B71C1C] text-white px-4 rounded-[4px] cursor-pointer hover:bg-[#9A1515] transition-colors"
      style={{ height: "40px", fontWeight: 600 }}
    >
      {children}
    </button>
  );
}

// Input Field
export function InputField({
  label,
  type = "text",
  value,
  onChange,
  placeholder,
}: {
  label?: string;
  type?: string;
  value: string;
  onChange: (v: string) => void;
  placeholder?: string;
}) {
  return (
    <div className="flex flex-col gap-1">
      {label && (
        <label
          className="text-[#333333]"
          style={{ fontSize: "14px", fontWeight: 500 }}
        >
          {label}
        </label>
      )}
      <input
        type={type}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        className="bg-white border border-[#CCCCCC] px-3 rounded-[4px] text-[#333333] focus:outline-none focus:ring-2 focus:ring-[#FFE600]"
        style={{ height: "40px" }}
      />
    </div>
  );
}

// Status Dropdown — uses dynamic statuses from API; falls back to EY theme map
export function StatusDropdown({
  currentStatusId,
  statuses,
  onChange,
  onClose,
}: {
  currentStatusId?: string;
  statuses: Array<{ id: string; name: string; color: string }>;
  onChange: (statusId: string) => void;
  onClose: () => void;
}) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) onClose();
    };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, [onClose]);

  return (
    <div
      ref={ref}
      className="absolute z-50 bg-white border border-[#CCCCCC] rounded-[6px] py-1 min-w-[190px]"
      style={{ boxShadow: "0 4px 12px rgba(0,0,0,0.12)" }}
    >
      {statuses.map((s) => (
        <button
          key={s.id}
          onClick={() => {
            onChange(s.id);
            onClose();
          }}
          className={`w-full text-left px-3 py-2 flex items-center gap-2 hover:bg-[#FFF3B0] cursor-pointer ${
            currentStatusId === s.id ? "bg-[#FFF3B0]" : ""
          }`}
          style={{ fontSize: "13px" }}
        >
          <span
            className="w-3 h-3 rounded-full shrink-0"
            style={{ backgroundColor: s.color }}
          />
          {s.name}
        </button>
      ))}
      <div className="border-t border-[#CCCCCC] mt-1 pt-1">
        <button
          onClick={() => {
            onChange("");
            onClose();
          }}
          className="w-full text-left px-3 py-2 text-[#999999] hover:bg-[#F5F5F5] cursor-pointer"
          style={{ fontSize: "13px" }}
        >
          Clear status
        </button>
      </div>
    </div>
  );
}

// Week Picker
export function WeekPicker({
  week,
  range,
  onPrev,
  onNext,
}: {
  week: number;
  range: string;
  onPrev: () => void;
  onNext: () => void;
}) {
  return (
    <div className="flex items-center gap-3">
      <button
        onClick={onPrev}
        className="w-8 h-8 flex items-center justify-center rounded-[4px] border border-[#CCCCCC] hover:bg-[#F5F5F5] cursor-pointer"
      >
        <svg
          width="16"
          height="16"
          viewBox="0 0 24 24"
          fill="none"
          stroke="#333333"
          strokeWidth="2"
        >
          <path d="M15 18l-6-6 6-6" />
        </svg>
      </button>
      <span
        className="text-[#333333] min-w-[220px] text-center"
        style={{ fontSize: "14px", fontWeight: 600 }}
      >
        Week {week} — {range}
      </span>
      <button
        onClick={onNext}
        className="w-8 h-8 flex items-center justify-center rounded-[4px] border border-[#CCCCCC] hover:bg-[#F5F5F5] cursor-pointer"
      >
        <svg
          width="16"
          height="16"
          viewBox="0 0 24 24"
          fill="none"
          stroke="#333333"
          strokeWidth="2"
        >
          <path d="M9 18l6-6-6-6" />
        </svg>
      </button>
    </div>
  );
}

// Modal
export function Modal({
  title,
  children,
  onClose,
  actions,
}: {
  title: string;
  children: React.ReactNode;
  onClose: () => void;
  actions?: React.ReactNode;
}) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40">
      <div
        className="bg-white rounded-[8px] w-full max-w-[480px] overflow-hidden"
        style={{ boxShadow: "0 8px 32px rgba(0,0,0,0.2)" }}
      >
        <div className="bg-[#161D23] px-6 py-4 flex items-center justify-between">
          <h3
            className="text-white"
            style={{ fontSize: "16px", fontWeight: 600 }}
          >
            {title}
          </h3>
          <button
            onClick={onClose}
            className="text-white/60 hover:text-white cursor-pointer"
          >
            <svg
              width="20"
              height="20"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
            >
              <path d="M18 6L6 18M6 6l12 12" />
            </svg>
          </button>
        </div>
        <div className="p-6">{children}</div>
        {actions && (
          <div className="px-6 pb-6 flex gap-3 justify-end">{actions}</div>
        )}
      </div>
    </div>
  );
}

// Filter Bar
export function FilterBar({ children }: { children: React.ReactNode }) {
  return <div className="flex items-center gap-3 flex-wrap">{children}</div>;
}

// Select Dropdown
export function SelectField({
  label,
  value,
  onChange,
  options,
}: {
  label?: string;
  value: string;
  onChange: (v: string) => void;
  options: { value: string; label: string }[];
}) {
  return (
    <div className="flex flex-col gap-1">
      {label && (
        <label className="text-[#999999]" style={{ fontSize: "12px" }}>
          {label}
        </label>
      )}
      <select
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="bg-white border border-[#CCCCCC] px-3 rounded-[4px] text-[#333333] focus:outline-none focus:ring-2 focus:ring-[#FFE600] appearance-none cursor-pointer"
        style={{
          height: "36px",
          fontSize: "13px",
          paddingRight: "28px",
          backgroundImage: `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='12' height='12' viewBox='0 0 24 24' fill='none' stroke='%23999' stroke-width='2'%3E%3Cpath d='M6 9l6 6 6-6'/%3E%3C/svg%3E")`,
          backgroundRepeat: "no-repeat",
          backgroundPosition: "right 8px center",
        }}
      >
        {options.map((o) => (
          <option key={o.value} value={o.value}>
            {o.label}
          </option>
        ))}
      </select>
    </div>
  );
}
