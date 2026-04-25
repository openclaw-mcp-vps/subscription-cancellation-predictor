"use client";

import { FormEvent, useState } from "react";
import { CheckCircle2, Loader2, LockKeyhole, XCircle } from "lucide-react";

import { Button } from "@/components/ui/button";

export function UnlockAccessForm() {
  const [email, setEmail] = useState("");
  const [status, setStatus] = useState<"idle" | "loading" | "success" | "error">("idle");
  const [message, setMessage] = useState("");

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (!email) {
      setStatus("error");
      setMessage("Enter the email used at checkout so we can verify access.");
      return;
    }

    setStatus("loading");
    setMessage("");

    try {
      const response = await fetch("/api/access/verify", {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({ email })
      });

      if (!response.ok) {
        const body = (await response.json()) as { error?: string };
        throw new Error(body.error ?? "Unable to verify this purchase email.");
      }

      setStatus("success");
      setMessage("Access unlocked. Redirecting to your dashboard...");
      window.setTimeout(() => {
        window.location.href = "/dashboard";
      }, 650);
    } catch (error) {
      setStatus("error");
      setMessage(
        error instanceof Error
          ? error.message
          : "Unable to verify this purchase email. Contact support if this persists."
      );
    }
  }

  return (
    <form
      onSubmit={onSubmit}
      className="rounded-2xl border border-slate-800 bg-slate-900/80 p-5 shadow-[0_22px_40px_-32px_rgba(0,0,0,0.85)]"
    >
      <div className="mb-3 flex items-center gap-2 text-sm font-semibold text-slate-100">
        <LockKeyhole className="h-4 w-4 text-emerald-300" aria-hidden="true" />
        Already purchased? Unlock your dashboard
      </div>

      <label className="block text-sm text-slate-300" htmlFor="purchase-email">
        Purchase email
      </label>
      <input
        id="purchase-email"
        type="email"
        inputMode="email"
        autoComplete="email"
        placeholder="founder@yourcompany.com"
        value={email}
        onChange={(event) => setEmail(event.target.value)}
        className="mt-2 w-full rounded-lg border border-slate-700 bg-slate-950/70 px-3 py-2 text-sm text-slate-100 outline-none transition focus:border-emerald-400"
      />

      <Button type="submit" className="mt-4 w-full" disabled={status === "loading"}>
        {status === "loading" ? (
          <>
            <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
            Verifying purchase...
          </>
        ) : (
          "Unlock dashboard"
        )}
      </Button>

      {message ? (
        <p
          className={`mt-3 inline-flex items-center gap-1.5 text-xs ${
            status === "success" ? "text-emerald-300" : "text-red-200"
          }`}
        >
          {status === "success" ? (
            <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
          ) : (
            <XCircle className="h-3.5 w-3.5" aria-hidden="true" />
          )}
          {message}
        </p>
      ) : null}
    </form>
  );
}
