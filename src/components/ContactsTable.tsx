import { useState, useEffect } from "react";
import { toast } from "sonner";
import {
  Phone,
  CalendarClock,
  Loader2,
  X,
  Clock,
  User,
  MessageSquare,
} from "lucide-react";
import type { Lead } from "@/types";
import { triggerOutboundCall } from "@/lib/callWebhook";

interface ContactsTableProps {
  leads: Lead[];
  onLeadUpdated?: (updated: Lead) => void;
}

const PREDEFINED_SLOTS = [
  { label: "10:00 AM", hour: 10, minute: 0 },
  { label: "11:30 AM", hour: 11, minute: 30 },
  { label: "02:00 PM", hour: 14, minute: 0 },
  { label: "04:30 PM", hour: 16, minute: 30 },
  { label: "06:00 PM", hour: 18, minute: 0 },
];

function toDatetimeLocalValue(date: Date): string {
  const pad = (n: number) => n.toString().padStart(2, "0");
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}T${pad(date.getHours())}:${pad(date.getMinutes())}`;
}

function applySlotToDate(base: Date, hour: number, minute: number): Date {
  const d = new Date(base);
  d.setHours(hour, minute, 0, 0);
  return d;
}

export function ContactsTable({ leads, onLeadUpdated }: ContactsTableProps) {
  const [selectedLead, setSelectedLead] = useState<Lead | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [datetimeValue, setDatetimeValue] = useState("");
  const [reason, setReason] = useState("Dental Appointment Booking");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [activeSlot, setActiveSlot] = useState<string | null>(null);

  // When modal opens, set default datetime to now (rounded to next 15 min)
  useEffect(() => {
    if (isModalOpen) {
      const now = new Date();
      // Round up to next 15 minutes for nicer default
      const minutes = now.getMinutes();
      const remainder = minutes % 15;
      if (remainder !== 0) {
        now.setMinutes(minutes + (15 - remainder));
      }
      now.setSeconds(0, 0);
      setDatetimeValue(toDatetimeLocalValue(now));
      setReason(selectedLead?.reason || "Dental Appointment Booking");
      setActiveSlot(null);
    }
  }, [isModalOpen, selectedLead]);

  const openModal = (lead: Lead) => {
    setSelectedLead(lead);
    setIsModalOpen(true);
  };

  const closeModal = () => {
    if (isSubmitting) return;
    setIsModalOpen(false);
    setSelectedLead(null);
    setActiveSlot(null);
  };

  const handleSlotClick = (slot: (typeof PREDEFINED_SLOTS)[0]) => {
    const base = datetimeValue ? new Date(datetimeValue) : new Date();
    const withSlot = applySlotToDate(base, slot.hour, slot.minute);
    setDatetimeValue(toDatetimeLocalValue(withSlot));
    setActiveSlot(slot.label);
  };

  const handleConfirm = async () => {
    if (!selectedLead || !datetimeValue) return;

    const selectedDate = new Date(datetimeValue);
    if (isNaN(selectedDate.getTime())) {
      toast.error("Invalid date/time selected");
      return;
    }

    if (!reason.trim()) {
      toast.error("Please enter a call reason");
      return;
    }

    setIsSubmitting(true);

    try {
      const iso = selectedDate.toISOString();
      await triggerOutboundCall(selectedLead, iso, reason.trim());

      // Optionally update local status
      const updated: Lead = {
        ...selectedLead,
        status: "scheduled",
        preferredTime: iso,
        reason: reason.trim(),
      };
      onLeadUpdated?.(updated);

      toast.success(`Call scheduled for ${selectedLead.name}`, {
        description: `Preferred slot: ${selectedDate.toLocaleString()}`,
      });

      closeModal();
    } catch (err) {
      console.error(err);
      toast.error("Failed to trigger call", {
        description: "Please try again or check the webhook.",
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  const statusStyles: Record<Lead["status"], string> = {
    new: "bg-blue-100 text-blue-800 dark:bg-blue-900/40 dark:text-blue-300",
    contacted:
      "bg-amber-100 text-amber-800 dark:bg-amber-900/40 dark:text-amber-300",
    qualified:
      "bg-emerald-100 text-emerald-800 dark:bg-emerald-900/40 dark:text-emerald-300",
    lost: "bg-rose-100 text-rose-800 dark:bg-rose-900/40 dark:text-rose-300",
    scheduled:
      "bg-violet-100 text-violet-800 dark:bg-violet-900/40 dark:text-violet-300",
  };

  return (
    <>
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
                <th className="px-6 py-3.5 text-left font-medium text-zinc-500 dark:text-zinc-400 hidden md:table-cell">
                  Preferred Time
                </th>
                <th className="px-6 py-3.5 text-right font-medium text-zinc-500 dark:text-zinc-400">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-200 dark:divide-zinc-800">
              {leads.map((lead) => (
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
                      className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium capitalize ${statusStyles[lead.status]}`}
                    >
                      {lead.status}
                    </span>
                  </td>
                  <td className="px-6 py-4 text-zinc-500 dark:text-zinc-400 text-sm hidden md:table-cell">
                    {lead.preferredTime
                      ? new Date(lead.preferredTime).toLocaleString()
                      : "—"}
                  </td>
                  <td className="px-6 py-4 text-right">
                    <div className="flex items-center justify-end gap-2">
                      <button
                        onClick={() => openModal(lead)}
                        className="inline-flex items-center gap-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white px-3 py-1.5 text-sm font-medium transition-colors focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2 dark:focus:ring-offset-zinc-950"
                      >
                        <Phone className="h-3.5 w-3.5" />
                        Call Now
                      </button>
                      <button
                        onClick={() => openModal(lead)}
                        className="inline-flex items-center gap-1.5 rounded-lg border border-zinc-300 dark:border-zinc-700 bg-white dark:bg-zinc-900 hover:bg-zinc-50 dark:hover:bg-zinc-800 text-zinc-700 dark:text-zinc-200 px-3 py-1.5 text-sm font-medium transition-colors"
                      >
                        <CalendarClock className="h-3.5 w-3.5" />
                        Schedule
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Modal Overlay */}
      {isModalOpen && selectedLead && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          {/* Backdrop */}
          <div
            className="absolute inset-0 bg-black/50 backdrop-blur-sm"
            onClick={closeModal}
          />

          {/* Modal Panel */}
          <div className="relative w-full max-w-lg rounded-2xl bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 shadow-2xl overflow-hidden">
            {/* Header */}
            <div className="flex items-center justify-between px-6 py-4 border-b border-zinc-200 dark:border-zinc-800">
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-full bg-indigo-100 dark:bg-indigo-900/40">
                  <CalendarClock className="h-5 w-5 text-indigo-600 dark:text-indigo-400" />
                </div>
                <div>
                  <h2 className="text-lg font-semibold text-zinc-900 dark:text-zinc-50">
                    Schedule Call
                  </h2>
                  <p className="text-sm text-zinc-500 dark:text-zinc-400">
                    Pick a slot & trigger outbound call
                  </p>
                </div>
              </div>
              <button
                onClick={closeModal}
                disabled={isSubmitting}
                className="rounded-lg p-1.5 text-zinc-400 hover:text-zinc-600 dark:hover:text-zinc-200 hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors disabled:opacity-50"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {/* Body */}
            <div className="px-6 py-5 space-y-5">
              {/* Lead Info (read-only) */}
              <div className="grid grid-cols-2 gap-3">
                <div className="rounded-lg bg-zinc-50 dark:bg-zinc-800/60 px-3.5 py-2.5">
                  <div className="flex items-center gap-1.5 text-xs text-zinc-500 dark:text-zinc-400 mb-0.5">
                    <User className="h-3.5 w-3.5" />
                    Name
                  </div>
                  <p className="font-medium text-zinc-900 dark:text-zinc-100 truncate">
                    {selectedLead.name}
                  </p>
                </div>
                <div className="rounded-lg bg-zinc-50 dark:bg-zinc-800/60 px-3.5 py-2.5">
                  <div className="flex items-center gap-1.5 text-xs text-zinc-500 dark:text-zinc-400 mb-0.5">
                    <Phone className="h-3.5 w-3.5" />
                    Phone
                  </div>
                  <p className="font-medium text-zinc-900 dark:text-zinc-100 font-mono text-sm">
                    {selectedLead.phone}
                  </p>
                </div>
              </div>

              {/* DateTime Picker */}
              <div>
                <label className="block text-sm font-medium text-zinc-700 dark:text-zinc-300 mb-1.5">
                  Preferred Date & Time
                </label>
                <input
                  type="datetime-local"
                  value={datetimeValue}
                  onChange={(e) => {
                    setDatetimeValue(e.target.value);
                    setActiveSlot(null);
                  }}
                  className="w-full rounded-lg border border-zinc-300 dark:border-zinc-700 bg-white dark:bg-zinc-950 px-3.5 py-2.5 text-sm text-zinc-900 dark:text-zinc-100 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                />
              </div>

              {/* Quick Slots */}
              <div>
                <div className="flex items-center gap-1.5 text-sm font-medium text-zinc-700 dark:text-zinc-300 mb-2">
                  <Clock className="h-4 w-4" />
                  Quick Time Slots
                </div>
                <div className="flex flex-wrap gap-2">
                  {PREDEFINED_SLOTS.map((slot) => (
                    <button
                      key={slot.label}
                      type="button"
                      onClick={() => handleSlotClick(slot)}
                      className={`px-3 py-1.5 rounded-lg text-sm font-medium transition-colors ${
                        activeSlot === slot.label
                          ? "bg-indigo-600 text-white"
                          : "bg-zinc-100 dark:bg-zinc-800 text-zinc-700 dark:text-zinc-300 hover:bg-zinc-200 dark:hover:bg-zinc-700"
                      }`}
                    >
                      {slot.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Reason */}
              <div>
                <label className="flex items-center gap-1.5 text-sm font-medium text-zinc-700 dark:text-zinc-300 mb-1.5">
                  <MessageSquare className="h-4 w-4" />
                  Call Reason / Message
                </label>
                <textarea
                  value={reason}
                  onChange={(e) => setReason(e.target.value)}
                  rows={3}
                  placeholder="e.g. Dental Appointment Booking"
                  className="w-full rounded-lg border border-zinc-300 dark:border-zinc-700 bg-white dark:bg-zinc-950 px-3.5 py-2.5 text-sm text-zinc-900 dark:text-zinc-100 placeholder:text-zinc-400 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent resize-none"
                />
              </div>
            </div>

            {/* Footer */}
            <div className="flex items-center justify-end gap-3 px-6 py-4 border-t border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-900/50">
              <button
                type="button"
                onClick={closeModal}
                disabled={isSubmitting}
                className="rounded-lg px-4 py-2 text-sm font-medium text-zinc-700 dark:text-zinc-300 hover:bg-zinc-200 dark:hover:bg-zinc-800 transition-colors disabled:opacity-50"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleConfirm}
                disabled={isSubmitting || !datetimeValue || !reason.trim()}
                className="inline-flex items-center gap-2 rounded-lg bg-indigo-600 hover:bg-indigo-500 disabled:bg-indigo-400 disabled:cursor-not-allowed text-white px-4 py-2 text-sm font-medium transition-colors focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2 dark:focus:ring-offset-zinc-900"
              >
                {isSubmitting ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    Triggering…
                  </>
                ) : (
                  <>
                    <Phone className="h-4 w-4" />
                    Confirm & Trigger Call
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
