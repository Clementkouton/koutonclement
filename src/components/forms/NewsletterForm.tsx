"use client";

import { useActionState } from "react";
import { IconLoader2, IconSend } from "@tabler/icons-react";
import { subscribeToNewsletter } from "@/actions/newsletter";
import { initialNewsletterState } from "@/actions/types";

export function NewsletterForm() {
  const [state, formAction, isPending] = useActionState(subscribeToNewsletter, initialNewsletterState);

  return (
    <div className="w-full">
      <form action={formAction} className="flex flex-col gap-3 sm:flex-row">
        <label htmlFor="newsletter-email" className="sr-only">
          Adresse email
        </label>
        <input
          id="newsletter-email"
          name="email"
          type="email"
          required
          maxLength={254}
          placeholder="Votre email professionnel"
          className="h-11 flex-1 rounded-full border border-line bg-background px-5 text-sm text-foreground placeholder:text-muted focus:border-electric focus:outline-none focus:ring-2 focus:ring-electric-soft"
        />
        <button
          type="submit"
          disabled={isPending}
          className="inline-flex h-11 items-center justify-center gap-2 rounded-full bg-[#1D4ED8] px-6 text-sm font-semibold text-white transition-colors hover:bg-[#1E40AF] disabled:opacity-60"
        >
          {isPending ? <IconLoader2 className="h-4 w-4 animate-spin" /> : <IconSend className="h-4 w-4" />}
          {isPending ? "Inscription..." : "S'inscrire"}
        </button>
      </form>

      {state.status !== "idle" ? (
        <p
          className={`mt-3 text-sm font-medium ${state.status === "success" ? "text-success" : "text-warning"}`}
          role="status"
        >
          {state.message}
        </p>
      ) : null}
    </div>
  );
}
