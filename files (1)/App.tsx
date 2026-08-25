// src/App.tsx
import { useEffect, useState } from "react";
import { Toaster } from "sonner";
import { Moon, Sun, Users } from "lucide-react";
import { ContactsTable } from "@/components/ContactsTable";
import { Lead } from "@/types";

const initialLeads: Lead[] = [
  { id: "1", name: "Sarah Chen", phone: "+1 (415) 555-0192", status: "new" },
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
];

export default function App() {
  const [leads, setLeads] = useState<Lead[]>(initialLeads);
  const [isDark, setIsDark] = useState(true);

  useEffect(() => {
    document.documentElement.classList.toggle("dark", isDark);
  }, [isDark]);

  const handleStatusChange = (leadId: string, status: Lead["status"]) => {
    setLeads((current) =>
      current.map((lead) =>
        lead.id === leadId ? { ...lead, status } : lead
      )
    );
  };

  return (
    <div className="min-h-screen bg-zinc-50 dark:bg-zinc-950 transition-colors">
      <div className="mx-auto max-w-6xl p-6 md:p-10 space-y-8">
        <div className="flex items-start justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-indigo-600 text-white">
              <Users className="h-5 w-5" />
            </div>
            <div>
              <h1 className="text-2xl font-semibold tracking-tight text-zinc-900 dark:text-zinc-50">
                Contacts / Leads
              </h1>
              <p className="mt-1 text-sm text-zinc-500 dark:text-zinc-400">
                AI-ready CRM · Click "Call Now" to trigger an automated
                outbound call.
              </p>
            </div>
          </div>

          <button
            onClick={() => setIsDark((d) => !d)}
            aria-label="Toggle dark mode"
            className="flex h-10 w-10 items-center justify-center rounded-lg border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 text-zinc-600 dark:text-zinc-300 hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors"
          >
            {isDark ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
          </button>
        </div>

        <ContactsTable leads={leads} onStatusChange={handleStatusChange} />
      </div>

      <Toaster richColors position="top-right" theme={isDark ? "dark" : "light"} />
    </div>
  );
}
