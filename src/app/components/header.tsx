import { Bell } from "lucide-react";
import { Avatar } from "./ui-components";
import { useCurrentUser } from "@/lib/user-context";

export function Header({ title }: { title: string }) {
  const { dbUser } = useCurrentUser();

  const initials = dbUser?.name
    ? dbUser.name
        .split(" ")
        .map((n) => n[0])
        .join("")
        .slice(0, 2)
        .toUpperCase()
    : "??";

  return (
    <header className="h-16 bg-white border-b border-[#CCCCCC] flex items-center justify-between px-4 sm:px-8 shrink-0">
      <h1
        className="text-[#333333] truncate"
        style={{ fontSize: "18px", fontWeight: 700 }}
      >
        {title}
      </h1>
      <div className="flex items-center gap-4 shrink-0">
        <div className="relative cursor-pointer">
          <Bell
            size={20}
            className="text-[#999999] hover:text-[#333333] transition-colors"
          />
        </div>
        <div className="flex items-center gap-2">
          <Avatar initials={initials} size={32} />
          {dbUser && (
            <span
              className="text-[#333333] hidden sm:block"
              style={{ fontSize: "14px", fontWeight: 500 }}
            >
              {dbUser.name}
            </span>
          )}
        </div>
      </div>
    </header>
  );
}
