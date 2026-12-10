"use client";

import { useActionState } from "react";
import { IconLoader2, IconCircleCheck } from "@tabler/icons-react";
import { submitLeadRequest } from "@/actions/contact";
import { initialContactState } from "@/actions/types";
import { secteurs, services } from "@/content/site";

const budgetRanges = [
  "À définir lors de l'audit",
  "Moins de 500 000 FCFA",
  "500 000 - 1 500 000 FCFA",
  "1 500 000 - 5 000 000 FCFA",
  "Plus de 5 000 000 FCFA",
  "Budget en devise (USD / EUR)",
];

const inputClass =
  "h-11 w-full rounded-xl border border-line bg-background px-4 text-sm text-foreground placeholder:text-muted focus:border-electric focus:outline-none focus:ring-2 focus:ring-electric-soft";
const textareaClass =
  "w-full rounded-xl border border-line bg-background px-4 py-3 text-sm text-foreground placeholder:text-muted focus:border-electric focus:outline-none focus:ring-2 focus:ring-electric-soft";
const labelClass = "mb-1.5 block text-sm font-semibold text-foreground";
const errorClass = "mt-1 text-xs font-medium text-warning";

type FieldProps = {
  label: string;
  name: string;
  error?: string;
  children: React.ReactNode;
  required?: boolean;
};

function Field({ label, name, error, children, required = false }: FieldProps) {
  return (
    <div>
      <label htmlFor={name} className={labelClass}>
        {label}
        {required ? <span className="ml-1 text-electric">*</span> : null}
      </label>
      {children}
      {error ? (
        <p className={errorClass} role="alert">
          {error}
        </p>
      ) : null}
    </div>
  );
}

export function ContactForm() {
  const [state, formAction, isPending] = useActionState(submitLeadRequest, initialContactState);

  if (state.status === "success") {
    return (
      <div className="flex flex-col items-center rounded-2xl border border-line bg-surface p-10 text-center">
        <span className="inline-flex h-14 w-14 items-center justify-center rounded-full bg-success-soft text-success">
          <IconCircleCheck className="h-7 w-7" />
        </span>
        <h2 className="mt-5 font-display text-2xl font-bold text-foreground">Demande enregistrée</h2>
        <p className="mt-3 max-w-md text-sm leading-relaxed text-muted">{state.message}</p>
      </div>
    );
  }

  return (
    <form action={formAction} className="rounded-2xl border border-line bg-surface p-6 sm:p-8" noValidate>
      <div className="grid gap-5 sm:grid-cols-2">
        <Field label="Nom complet" name="fullName" error={state.errors.fullName} required>
          <input
            id="fullName"
            name="fullName"
            type="text"
            required
            maxLength={120}
            placeholder="Ex : Awa Dossou"
            className={inputClass}
          />
        </Field>

        <Field label="Email professionnel" name="email" error={state.errors.email} required>
          <input
            id="email"
            name="email"
            type="email"
            required
            maxLength={254}
            placeholder="vous@entreprise.com"
            className={inputClass}
          />
        </Field>

        <Field label="Entreprise" name="company" error={state.errors.company}>
          <input id="company" name="company" type="text" maxLength={120} placeholder="Nom de votre entreprise" className={inputClass} />
        </Field>

        <Field label="Téléphone / WhatsApp" name="phone" error={state.errors.phone}>
          <input id="phone" name="phone" type="tel" maxLength={30} placeholder="+229 ..." className={inputClass} />
        </Field>

        <Field label="Secteur d'activité" name="sector" error={state.errors.sector}>
          <select id="sector" name="sector" className={inputClass} defaultValue="">
            <option value="">Sélectionner un secteur</option>
            {secteurs.map((secteur) => (
              <option key={secteur.slug} value={secteur.name}>
                {secteur.name}
              </option>
            ))}
            <option value="Autre">Autre</option>
          </select>
        </Field>

        <Field label="Service souhaité" name="serviceType" error={state.errors.serviceType}>
          <select id="serviceType" name="serviceType" className={inputClass} defaultValue="">
            <option value="">Sélectionner un service</option>
            {services.map((service) => (
              <option key={service.slug} value={service.name}>
                {service.name}
              </option>
            ))}
            <option value="Je ne sais pas encore">Je ne sais pas encore</option>
          </select>
        </Field>

        <div className="sm:col-span-2">
          <Field label="Budget estimé" name="budgetRange" error={state.errors.budgetRange}>
            <select id="budgetRange" name="budgetRange" className={inputClass} defaultValue="">
              <option value="">Sélectionner une fourchette</option>
              {budgetRanges.map((range) => (
                <option key={range} value={range}>
                  {range}
                </option>
              ))}
            </select>
          </Field>
        </div>

        <div className="sm:col-span-2">
          <Field label="Votre besoin" name="message" error={state.errors.message} required>
            <textarea
              id="message"
              name="message"
              required
              rows={5}
              maxLength={2000}
              placeholder="Décrivez votre projet ou le processus que vous souhaitez automatiser (20 caractères minimum)..."
              className={textareaClass}
            />
          </Field>
        </div>
      </div>

      {state.status === "error" && Object.keys(state.errors).length === 0 && state.message ? (
        <p className="mt-4 rounded-xl bg-warning-soft px-4 py-3 text-sm font-medium text-warning" role="alert">
          {state.message}
        </p>
      ) : null}

      <div className="mt-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <p className="text-xs leading-relaxed text-muted">
          Vos données servent uniquement à vous répondre et ne sont jamais utilisées pour entraîner des modèles tiers.
        </p>
        <button
          type="submit"
          disabled={isPending}
          className="inline-flex h-11 shrink-0 items-center justify-center gap-2 rounded-full bg-[#1D4ED8] px-7 text-sm font-semibold text-white transition-colors hover:bg-[#1E40AF] disabled:opacity-60"
        >
          {isPending ? <IconLoader2 className="h-4 w-4 animate-spin" /> : null}
          {isPending ? "Envoi en cours..." : "Envoyer ma demande"}
        </button>
      </div>
    </form>
  );
}
