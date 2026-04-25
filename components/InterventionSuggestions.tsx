import type { ReactNode } from "react";
import { CalendarClock, HandCoins, Mail, MessageSquareMore, PhoneCall } from "lucide-react";

import { InterventionSuggestion } from "@/lib/subscriber-types";

const channelLabel: Record<InterventionSuggestion["channel"], string> = {
  email: "Email sequence",
  "in-app": "In-app prompt",
  "success-call": "Customer success call",
  offer: "Retention offer"
};

const channelIcon: Record<InterventionSuggestion["channel"], ReactNode> = {
  email: <Mail className="h-4 w-4" aria-hidden="true" />,
  "in-app": <MessageSquareMore className="h-4 w-4" aria-hidden="true" />,
  "success-call": <PhoneCall className="h-4 w-4" aria-hidden="true" />,
  offer: <HandCoins className="h-4 w-4" aria-hidden="true" />
};

interface InterventionSuggestionsProps {
  suggestions: InterventionSuggestion[];
}

export function InterventionSuggestions({ suggestions }: InterventionSuggestionsProps) {
  return (
    <div className="space-y-3">
      {suggestions.map((suggestion) => (
        <div
          key={suggestion.id}
          className="rounded-xl border border-slate-800 bg-slate-950/60 p-3 shadow-[0_8px_20px_-14px_rgba(0,0,0,0.8)]"
        >
          <div className="flex items-start justify-between gap-3">
            <div>
              <p className="text-sm font-semibold text-slate-100">{suggestion.title}</p>
              <p className="mt-1 text-xs text-slate-400">{suggestion.rationale}</p>
            </div>
            <div className="rounded-md border border-slate-700 p-1 text-slate-300">{channelIcon[suggestion.channel]}</div>
          </div>

          <div className="mt-3 grid grid-cols-1 gap-2 text-xs text-slate-300 sm:grid-cols-3">
            <span className="inline-flex items-center gap-1">
              <CalendarClock className="h-3.5 w-3.5" aria-hidden="true" />
              Due in {suggestion.dueInDays} day{suggestion.dueInDays === 1 ? "" : "s"}
            </span>
            <span>{channelLabel[suggestion.channel]}</span>
            <span className="font-medium text-emerald-300">
              +{Math.round(suggestion.expectedRetentionLift * 100)}% retention lift
            </span>
          </div>
        </div>
      ))}
    </div>
  );
}
