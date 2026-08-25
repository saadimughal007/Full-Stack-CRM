// src/components/ContactsTable.tsx
import { useState } from "react";
import { toast } from "sonner";
import { Phone, Loader2 } from "lucide-react";
import { triggerOutboundCall } from "@/lib/callWebhook";
import { Lead } from "@/types";

interface ContactsTableProps {
  leads: Lead[];
  onStatusChange?: (leadId: string, status: Lead["status"]) => void;
}

const statusStyles: Record<Lead["status"], string> = {
  new: "bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-300",
  contacted:
    "bg-amber-100 text-amber-800 dark:bg-amber-900/30 dark:text-amber-300",
  qualified:
    "bg-emerald-100 text-emerald-800 dark:bg-emerald-900/30 dark:text-emerald-300",
  lost: "bg-rose-100 text-rose-800 dark:bg-rose-900/30 dark:text-rose-300",
};

export function ContactsTable({ leads, onStatusChange }: ContactsTableProps) {
  const [loadingId, setLoadingId] = useState<string | null>(null);

  const handleCallNow = async (lead: Lead) => {
    setLoadingId(lead.id);

    try {
      await triggerOutboundCall(lead);
      onStatusChange?.(lead.id, "contacted");
      toast.success(`Call initiated for ${lead.name}`, {
        description: `Outbound call to ${lead.phone} has been queued.`,
      });
    } catch (error) {
      console.error(error);
      toast.error("Failed to trigger call", {
        description: "Please try again or check the webhook configuration.",
      });
    } finally {
      setLoadingId(null);
    }
  };

  if (leads.length === 0) {
    return (
      <div className="rounded-xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-950 shadow-sm p-10 text-center text-sm text-zinc-500 dark:text-zinc-400">
        No leads yet.
      </div>
    );
  }

  return (
    <div className="rounded-xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-950 shadow-sm overflow-hidden">
      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-900/50">
              <th className="px-6 py-3.5 text-left font-medium text-zinc-500 dark:text-zinc-400">
                Name
              </th>
              <th className="px-6 py-3.5 text-left font-medium text-zinc-500 dark:text-zinc-400">
                Phone
              </th>
              <th className="px-6 py-3.5 text-left font-medium text-zinc-500 dark:text-zinc-400">
                Status
              </th>
              <th className="px-6 py-3.5 text-right font-medium text-zinc-500 dark:text-zinc-400">
                Actions
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-zinc-200 dark:divide-zinc-800">
            {leads.map((lead) => {
              const isLoading = loadingId === lead.id;

              return (
                <tr
                  key={lead.id}
                  className="hover:bg-zinc-50 dark:hover:bg-zinc-900/40 transition-colors"
                >
                  <td className="px-6 py-4 font-medium text-zinc-900 dark:text-zinc-100">
                    {lead.name}
                  </td>
                  <td className="px-6 py-4 text-zinc-600 dark:text-zinc-400 font-mono text-sm">
                    {lead.phone}
                  </td>
                  <td className="px-6 py-4">
                    <span
                      className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium capitalize transition-colors ${statusStyles[lead.status]}`}
                    >
                      {lead.status}
                    </span>
                  </td>
                  <td className="px-6 py-4 text-right">
                    <button
                      onClick={() => handleCallNow(lead)}
                      disabled={isLoading}
                      className="inline-flex items-center gap-2 rounded-lg bg-indigo-600 hover:bg-indigo-500 disabled:bg-indigo-400 disabled:cursor-not-allowed text-white px-3.5 py-2 text-sm font-medium transition-colors focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2 dark:focus:ring-offset-zinc-950"
                    >
                      {isLoading ? (
                        <>
                          <Loader2 className="h-4 w-4 animate-spin" />
                          Calling…
                        </>
                      ) : (
                        <>
                          <Phone className="h-4 w-4" />
                          Call Now
                        </>
                      )}
                    </button>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
