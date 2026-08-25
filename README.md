# Apex CRM — Interactive Appointment & Calendar Scheduling Dashboard

Modern full-featured CRM dashboard built with **React + Vite + Tailwind CSS + Lucide Icons + Sonner**.

## Features

- Contacts / Leads table with status badges
- **Call Now** & **Schedule** buttons
- Interactive modal with:
  - Lead name & phone (read-only)
  - HTML5 `datetime-local` picker (defaults to next 15-min slot)
  - Quick predefined time slots (10:00 AM, 11:30 AM, 02:00 PM, 04:30 PM, 06:00 PM)
  - Call reason / message textarea
  - Confirm & Trigger Call button
- Loading spinner + disabled state while webhook is in flight
- Success / error toasts via Sonner
- Dark / Light mode toggle
- Responsive design
- Exact Make.com webhook payload for calendar booking flow

## Webhook Payload

```json
{
  "session_id": "crm-booking-<timestamp>",
  "caller_name": "<lead name>",
  "phone_number": "<lead phone>",
  "preferred_slot": "<ISO datetime>",
  "message": "<reason>",
  "timestamp": "<ISO now>",
  "channel": "crm_calendar_outbound"
}
```

Target: `https://hook.us2.make.com/mtg4ivaqsucg76d7hicu4b1c9iz8w5sm`

## Quick Start

```bash
npm install
npm run dev
```

Open http://localhost:5173

## Build for Production

```bash
npm run build
npm run preview
```

## Project Structure

```
src/
├── components/
│   └── ContactsTable.tsx   # Table + Modal + webhook trigger
├── lib/
│   └── callWebhook.ts      # Exact fetch + payload
├── types.ts                # Lead interface
├── App.tsx                 # Layout, stats, theme toggle
├── main.tsx
└── index.css
```

## Tech Stack

- React 18 + TypeScript
- Vite 5
- Tailwind CSS 3 (dark mode class strategy)
- Lucide React (icons)
- Sonner (toasts)
- Make.com webhook (client-side POST)

Ready to push to GitHub / deploy to Netlify (netlify.toml included).
