import { useState, useEffect } from "react";
import { Toaster } from "sonner";
import { ContactsTable } from "@/components/ContactsTable";
import type { Lead } from "@/types";
import {
  LayoutDashboard,
  Users,
  Moon,
  Sun,
  CalendarDays,
} from "lucide-react";

const INITIAL_LEADS: Lead[] = [
  {
    id: "1",
    name: "Sarah Chen",
    phone: "+1 (415) 555-0192",
    status: "new",
  },
  {
    id: "2",
    name: "Marcus Rivera",
    phone: "+1 (310) 555-0147",
    status: "contacted",
  },
  {
    id: "3",
    name: "Priya Patel",
    phone: "+1 (646) 555-0183",
    status: "qualified",
  },
  {
    id: "4",
    name: "James Okonkwo",
    phone: "+1 (512) 555-0119",
    status: "lost",
  },
  {
    id: "5",
    name: "Elena Vargas",
    phone: "+1 (206) 555-0174",
    status: "new",
  },
  {
    id: "6",
    name: "David Kim",
    phone: "+1 (718) 555-0136",
    status: "contacted",
  },
];

export default function App() {
  const [leads, setLeads] = useState<Lead[]>(INITIAL_LEADS);
  const [isDark, setIsDark] = useState(true);

  useEffect(() => {
    document.documentElement.classList.toggle("dark", isDark);
  }, [isDark]);

  const toggleTheme = () => {
    setIsDark((prev) => !prev);
  };

  const handleLeadUpdated = (updated: Lead) => {
    setLeads((prev) =>
      prev.map((l) => (l.id === updated.id ? updated : l))
    );
  };

  const stats = {
    total: leads.length,
    new: leads.filter((l) => l.status === "new").length,
    scheduled: leads.filter((l) => l.status === "scheduled").length,
    qualified: leads.filter((l) => l.status === "qualified").length,
  };

  return (
    <div className="min-h-screen bg-zinc-50 dark:bg-zinc-950 text-zinc-900 dark:text-zinc-50">
      {/* Top Nav */}
      <header className="sticky top-0 z-40 border-b border-zinc-200 dark:border-zinc-800 bg-white/80 dark:bg-zinc-950/80 backdrop-blur-md">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex h-16 items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-indigo-600 text-white">
                <LayoutDashboard className="h-5 w-5" />
              </div>
              <div>
                <h1 className="text-lg font-semibold tracking-tight">
                  Apex CRM
                </h1>
                <p className="text-xs text-zinc-500 dark:text-zinc-400 -mt-0.5">
                  Appointment & Calendar Scheduling
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <button
                onClick={toggleTheme}
                className="rounded-lg p-2 text-zinc-500 hover:text-zinc-900 dark:hover:text-zinc-100 hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors"
                aria-label="Toggle theme"
              >
                {isDark ? (
                  <Sun className="h-5 w-5" />
                ) : (
                  <Moon className="h-5 w-5" />
                )}
              </button>
            </div>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-8 space-y-8">
        {/* Stats Cards */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <StatCard
            icon={<Users className="h-5 w-5" />}
            label="Total Leads"
            value={stats.total}
            color="indigo"
          />
          <StatCard
            icon={<Users className="h-5 w-5" />}
            label="New"
            value={stats.new}
            color="blue"
          />
          <StatCard
            icon={<CalendarDays className="h-5 w-5" />}
            label="Scheduled"
            value={stats.scheduled}
            color="violet"
          />
          <StatCard
            icon={<Users className="h-5 w-5" />}
            label="Qualified"
            value={stats.qualified}
            color="emerald"
          />
        </div>

        {/* Section Header */}
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-xl font-semibold tracking-tight">
              Contacts / Leads
            </h2>
            <p className="mt-1 text-sm text-zinc-500 dark:text-zinc-400">
              Click “Call Now” or “Schedule” to open the appointment picker and
              trigger an automated outbound call.
            </p>
          </div>
        </div>

        {/* Table */}
        <ContactsTable leads={leads} onLeadUpdated={handleLeadUpdated} />
      </main>

      <Toaster richColors position="top-right" closeButton />
    </div>
  );
}

function StatCard({
  icon,
  label,
  value,
  color,
}: {
  icon: JSX.Element;
  label: string;
  value: number;
  color: "indigo" | "blue" | "violet" | "emerald";
}) {
  const colorMap = {
    indigo: "bg-indigo-100 text-indigo-600 dark:bg-indigo-900/40 dark:text-indigo-400",
    blue: "bg-blue-100 text-blue-600 dark:bg-blue-900/40 dark:text-blue-400",
    violet: "bg-violet-100 text-violet-600 dark:bg-violet-900/40 dark:text-violet-400",
    emerald:
      "bg-emerald-100 text-emerald-600 dark:bg-emerald-900/40 dark:text-emerald-400",
  };

  return (
    <div className="rounded-xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-950 p-4 shadow-sm">
      <div className="flex items-center gap-3">
        <div
          className={`flex h-10 w-10 items-center justify-center rounded-lg ${colorMap[color]}`}
        >
          {icon}
        </div>
        <div>
          <p className="text-sm text-zinc-500 dark:text-zinc-400">{label}</p>
          <p className="text-2xl font-semibold tracking-tight">{value}</p>
        </div>
      </div>
    </div>
  );
}
