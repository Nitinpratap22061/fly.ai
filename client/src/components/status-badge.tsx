import { cn } from "@/lib/utils";

type StatusType = "available" | "in_mission" | "maintenance" | "offline" | "planned" | "in_progress" | "completed" | "paused" | "aborted";

const statusConfig: Record<StatusType, { color: string; label: string }> = {
  // Drone statuses
  available: { color: "bg-emerald-500/15 text-emerald-500 ring-emerald-500/30", label: "Available" },
  in_mission: { color: "bg-blue-500/15 text-blue-500 ring-blue-500/30", label: "In Mission" },
  maintenance: { color: "bg-amber-500/15 text-amber-500 ring-amber-500/30", label: "Maintenance" },
  offline: { color: "bg-slate-500/15 text-slate-500 ring-slate-500/30", label: "Offline" },
  
  // Mission statuses
  planned: { color: "bg-indigo-500/15 text-indigo-500 ring-indigo-500/30", label: "Planned" },
  in_progress: { color: "bg-blue-500/15 text-blue-500 ring-blue-500/30", label: "In Progress" },
  completed: { color: "bg-emerald-500/15 text-emerald-500 ring-emerald-500/30", label: "Completed" },
  paused: { color: "bg-amber-500/15 text-amber-500 ring-amber-500/30", label: "Paused" },
  aborted: { color: "bg-red-500/15 text-red-500 ring-red-500/30", label: "Aborted" },
};

export function StatusBadge({ status }: { status: string }) {
  const config = statusConfig[status as StatusType] || { color: "bg-slate-500/15 text-slate-500", label: status };
  
  return (
    <span className={cn(
      "inline-flex items-center rounded-md px-2 py-1 text-xs font-medium ring-1 ring-inset",
      config.color
    )}>
      {config.label}
    </span>
  );
}
