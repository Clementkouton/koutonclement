"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import {
  IconLoader2,
  IconEye,
  IconEyeOff,
  IconBrandGoogle,
  IconBrandGithub,
  IconAlertTriangle,
  IconWand,
  IconKey,
  IconLock,
  IconArrowLeft,
  IconCircleCheck,
  IconCircleCheckFilled,
} from "@tabler/icons-react";
import { login, register, requestLoginCode, verifyLoginCode } from "@/actions/auth";
import {
  type LoginState,
  type RegisterState,
  type OtpRequestState,
  type OtpVerifyState,
  initialLoginState,
  initialRegisterState,
  initialOtpRequestState,
  initialOtpVerifyState,
} from "@/actions/types";
import { useActionState } from "react";
import { loginSchema, registerSchema } from "@/lib/validators";

/* Bloc de connexion / inscription « App Sign In » :
   - onglets animés (Framer Motion) Connexion / Créer un compte
   - double méthode : mot de passe (validation Zod temps réel) ou lien magique OTP 6 chiffres
   - mots de passe affichables via boutons œil indépendants (showPassword / showConfirmPassword)
   - accès démo « Remplir » avec confirmation visuelle
   - Aucun dégradé — aplats Webgiverse uniquement, boutons primaires #1D4ED8 → #1E40AF. */

const inputClass =
  "h-11 w-full rounded-xl border border-line bg-background px-4 text-sm text-foreground placeholder:text-muted focus:border-electric focus:outline-none focus:ring-2 focus:ring-electric-soft";

const inputClassWithEye = `${inputClass} pr-11`;

const ssoButtonClass =
  "inline-flex h-11 flex-1 items-center justify-center gap-2 rounded-xl border border-line bg-surface text-sm font-semibold text-foreground opacity-60";

const primaryButtonClass =
  "inline-flex h-11 w-full items-center justify-center gap-2 rounded-full bg-[#1D4ED8] text-sm font-semibold text-white transition-colors hover:bg-[#1E40AF] disabled:opacity-60";

const eyeButtonClass =
  "absolute right-3 top-1/2 z-10 -translate-y-1/2 cursor-pointer text-muted transition-colors hover:text-foreground";

type AuthMethod = "password" | "magic";

function FieldError({ message }: { message?: string }) {
  if (!message) return null;
  return <p className="mt-1.5 text-xs font-medium text-warning">{message}</p>;
}

function ErrorBanner({ message }: { message?: string }) {
  if (!message) return null;
  return (
    <p role="alert" className="flex items-start gap-2 rounded-xl bg-warning-soft px-4 py-3 text-sm font-medium text-warning">
      <IconAlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
      {message}
    </p>
  );
}

/* Bouton œil réutilisable : type="button" impératif (jamais de soumission),
   toggle indépendant, alternance IconEye / IconEyeOff. */
function PasswordEye({
  visible,
  onToggle,
  label,
}: {
  visible: boolean;
  onToggle: () => void;
  label: string;
}) {
  return (
    <button
      type="button"
      onClick={onToggle}
      aria-label={label}
      aria-pressed={visible}
      className={eyeButtonClass}
    >
      {visible ? <IconEyeOff className="h-4.5 w-4.5" /> : <IconEye className="h-4.5 w-4.5" />}
    </button>
  );
}

export function AppSignIn() {
  /* États nommés de la mission, déclarés au niveau du composant racine :
     mode (login | register), authMethod (password | magic), visibilités des mots de passe. */
  const [mode, setMode] = useState<"login" | "register">("login");
  const [authMethod, setAuthMethod] = useState<"password" | "magic">("password");
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  return (
    <div className="w-full">
      {/* Onglets animés */}
      <div className="relative grid grid-cols-2 rounded-xl border border-line bg-surface p-1">
        {(
          [
            { key: "login" as const, label: "Connexion" },
            { key: "register" as const, label: "Créer un compte" },
          ]
        ).map((item) => (
          <button
            key={item.key}
            type="button"
            onClick={() => setMode(item.key)}
            className={`relative z-10 rounded-lg py-2.5 text-sm font-semibold transition-colors ${
              mode === item.key ? "text-electric" : "text-muted hover:text-foreground"
            }`}
          >
            {mode === item.key ? (
              <motion.span
                layoutId="appsignin-tab-underline"
                className="absolute inset-0 rounded-lg bg-background shadow-sm"
                transition={{ type: "spring", stiffness: 400, damping: 32 }}
              />
            ) : null}
            <span className="relative z-10">{item.label}</span>
          </button>
        ))}
      </div>

      <AnimatePresence mode="wait" initial={false}>
        {mode === "login" ? (
          <motion.div
            key="login"
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.18 }}
          >
            <LoginPanel
              authMethod={authMethod}
              setAuthMethod={setAuthMethod}
              setMode={setMode}
              showPassword={showPassword}
              setShowPassword={setShowPassword}
              onSwitchToRegister={() => setMode("register")}
            />
          </motion.div>
        ) : (
          <motion.div
            key="register"
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.18 }}
          >
            <RegisterPanel
              showPassword={showPassword}
              setShowPassword={setShowPassword}
              showConfirmPassword={showConfirmPassword}
              setShowConfirmPassword={setShowConfirmPassword}
              onSwitchToLogin={() => setMode("login")}
            />
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

/* ------------------------- Connexion ------------------------- */

function LoginPanel({
  authMethod,
  setAuthMethod,
  setMode,
  showPassword,
  setShowPassword,
  onSwitchToRegister,
}: {
  authMethod: AuthMethod;
  setAuthMethod: (method: AuthMethod) => void;
  setMode: (mode: "login" | "register") => void;
  showPassword: boolean;
  setShowPassword: (update: (previous: boolean) => boolean) => void;
  onSwitchToRegister: () => void;
}) {
  return (
    <div className="mt-6">
      <div className="mb-6 flex flex-col gap-3">
        <button type="button" disabled className={ssoButtonClass} title="Bientôt disponible — en attendant, connectez-vous par email">
          <IconBrandGoogle className="h-4.5 w-4.5" />
          Continuer avec Google
          <span className="ml-1 rounded-full bg-surface-alt px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide text-muted">
            Bientôt
          </span>
        </button>
        <button type="button" disabled className={ssoButtonClass} title="Bientôt disponible — en attendant, connectez-vous par email">
          <IconBrandGithub className="h-4.5 w-4.5" />
          Continuer avec GitHub
          <span className="ml-1 rounded-full bg-surface-alt px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide text-muted">
            Bientôt
          </span>
        </button>
      </div>

      <div className="mb-5 grid grid-cols-2 gap-2 rounded-xl border border-line bg-surface p-1">
        <button
          type="button"
          onClick={() => setAuthMethod("password")}
          className={`inline-flex items-center justify-center gap-1.5 rounded-lg px-3 py-2 text-xs font-semibold transition-colors ${
            authMethod === "password" ? "bg-background text-electric shadow-sm" : "text-muted hover:text-foreground"
          }`}
        >
          <IconLock className="h-3.5 w-3.5" />
          Mot de passe
        </button>
        <button
          type="button"
          onClick={() => setAuthMethod("magic")}
          className={`inline-flex items-center justify-center gap-1.5 rounded-lg px-3 py-2 text-xs font-semibold transition-colors ${
            authMethod === "magic" ? "bg-background text-electric shadow-sm" : "text-muted hover:text-foreground"
          }`}
        >
          <IconKey className="h-3.5 w-3.5" />
          Sans mot de passe
        </button>
      </div>

      <AnimatePresence mode="wait" initial={false}>
        {authMethod === "password" ? (
          <motion.div key="password" initial={{ opacity: 0, x: 12 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -12 }} transition={{ duration: 0.16 }}>
            <PasswordForm setMode={setMode} setAuthMethod={setAuthMethod} showPassword={showPassword} setShowPassword={setShowPassword} />
          </motion.div>
        ) : (
          <motion.div key="magic" initial={{ opacity: 0, x: 12 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -12 }} transition={{ duration: 0.16 }}>
            <OtpFlow />
          </motion.div>
        )}
      </AnimatePresence>

      <p className="mt-5 text-center text-sm text-muted">
        Pas encore d&apos;accès ?{" "}
        <button
          type="button"
          onClick={onSwitchToRegister}
          className="font-semibold text-electric hover:text-electric-hover"
        >
          Créez votre compte
        </button>{" "}
        en 30 secondes.
      </p>
    </div>
  );
}

function PasswordForm({
  setMode,
  setAuthMethod,
  showPassword,
  setShowPassword,
}: {
  setMode: (mode: "login" | "register") => void;
  setAuthMethod: (method: AuthMethod) => void;
  showPassword: boolean;
  setShowPassword: (update: (previous: boolean) => boolean) => void;
}) {
  const [state, formAction, isPending] = useActionState<LoginState, FormData>(login, initialLoginState);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [touched, setTouched] = useState<{ email: boolean; password: boolean }>({ email: false, password: false });
  const [demoFilled, setDemoFilled] = useState(false);

  const fieldErrors = useMemo(() => {
    const errors: { email?: string; password?: string } = {};
    if (touched.email && email.length > 0) {
      const parsed = loginSchema.pick({ email: true }).safeParse({ email });
      if (!parsed.success) errors.email = parsed.error.issues[0]?.message;
    }
    if (touched.password && password.length > 0) {
      const parsed = loginSchema.pick({ password: true }).safeParse({ password });
      if (!parsed.success) errors.password = parsed.error.issues[0]?.message;
    }
    return errors;
  }, [email, password, touched]);

  /* Accès démo : force le mode connexion + mot de passe, remplit les champs,
     puis affiche une confirmation visuelle (bandeau succès). */
  function fillDemoCredentials() {
    setMode("login");
    setAuthMethod("password");
    setEmail("client@webgiverse.com");
    setPassword("Demo1234!");
    setTouched({ email: false, password: false });
    setDemoFilled(true);
  }

  return (
    <form action={formAction} className="space-y-4" noValidate>
      <div>
        <label htmlFor="signin-email" className="mb-1.5 block text-sm font-semibold text-foreground">
          Email professionnel
        </label>
        <input
          id="signin-email"
          name="email"
          type="email"
          required
          autoComplete="email"
          maxLength={254}
          placeholder="vous@entreprise.com"
          value={email}
          onChange={(event) => {
            setEmail(event.target.value);
            setDemoFilled(false);
          }}
          onBlur={() => setTouched((prev) => ({ ...prev, email: true }))}
          aria-invalid={fieldErrors.email ? "true" : "false"}
          className={`${inputClass} ${fieldErrors.email ? "border-warning" : ""}`}
        />
        <FieldError message={fieldErrors.email ?? state.errors?.email} />
      </div>

      <div>
        <div className="mb-1.5 flex items-center justify-between">
          <label htmlFor="signin-password" className="block text-sm font-semibold text-foreground">
            Mot de passe
          </label>
          <a href="/contact" className="text-xs font-semibold text-electric hover:text-electric-hover">
            Mot de passe oublié ?
          </a>
        </div>
        <div className="relative">
          <input
            id="signin-password"
            name="password"
            type={showPassword ? "text" : "password"}
            required
            autoComplete="current-password"
            maxLength={128}
            placeholder="Votre mot de passe"
            value={password}
            onChange={(event) => {
              setPassword(event.target.value);
              setDemoFilled(false);
            }}
            onBlur={() => setTouched((prev) => ({ ...prev, password: true }))}
            aria-invalid={fieldErrors.password ? "true" : "false"}
            className={`${inputClassWithEye} ${fieldErrors.password ? "border-warning" : ""}`}
          />
          <PasswordEye
            visible={showPassword}
            onToggle={() => setShowPassword((prev) => !prev)}
            label={showPassword ? "Masquer le mot de passe" : "Afficher le mot de passe"}
          />
        </div>
        <FieldError message={fieldErrors.password ?? state.errors?.password} />
      </div>

      <label className="flex cursor-pointer items-center gap-2.5 text-sm text-muted">
        <input type="checkbox" name="remember" className="h-4 w-4 rounded border-line text-electric focus:ring-electric-soft" />
        Se souvenir de moi pendant 30 jours
      </label>

      <ErrorBanner message={state.status === "error" ? state.message : undefined} />

      <button type="submit" disabled={isPending} className={primaryButtonClass}>
        {isPending ? <IconLoader2 className="h-4 w-4 animate-spin" /> : null}
        {isPending ? "Connexion en cours..." : "Se connecter"}
      </button>

      <div className="rounded-xl border border-line bg-surface px-4 py-3.5">
        <div className="flex items-center justify-between gap-3">
          <div>
            <p className="text-xs font-semibold text-foreground">Compte de démonstration</p>
            <p className="mt-1 text-xs leading-relaxed text-muted">client@webgiverse.com — Demo1234!</p>
          </div>
          <button
            type="button"
            onClick={fillDemoCredentials}
            className="inline-flex shrink-0 items-center gap-1.5 rounded-full border border-line bg-background px-3 py-1.5 text-xs font-semibold text-electric transition-colors hover:bg-electric-soft"
          >
            <IconWand className="h-3.5 w-3.5" />
            Remplir
          </button>
        </div>
        {demoFilled ? (
          <p className="mt-2.5 flex items-center gap-1.5 rounded-lg bg-success-soft px-3 py-2 text-xs font-semibold text-success">
            <IconCircleCheckFilled className="h-3.5 w-3.5" />
            Identifiants de démonstration insérés — cliquez sur « Se connecter ».
          </p>
        ) : null}
      </div>
    </form>
  );
}

/* ------------------------- Lien magique (OTP) ------------------------- */

function OtpFlow() {
  const router = useRouter();
  const [requestState, requestAction, requestPending] = useActionState<OtpRequestState, FormData>(
    requestLoginCode,
    initialOtpRequestState
  );
  const [verifyState, verifyAction, verifyPending] = useActionState<OtpVerifyState, FormData>(
    verifyLoginCode,
    initialOtpVerifyState
  );
  const [step, setStep] = useState<"email" | "code">("email");
  const [otpEmail, setOtpEmail] = useState("");
  const [digits, setDigits] = useState<string[]>(Array(6).fill(""));
  const [countdown, setCountdown] = useState(0);
  const inputsRef = useRef<Array<HTMLInputElement | null>>(Array(6).fill(null));

  /* Quand un code est émis : passage à l'étape grille + compte à rebours de renvoi. */
  useEffect(() => {
    if (requestState.status === "code_sent") {
      setStep("code");
      setCountdown(60);
      setDigits(Array(6).fill(""));
      setTimeout(() => inputsRef.current[0]?.focus(), 50);
    }
  }, [requestState]);

  useEffect(() => {
    if (countdown <= 0) return;
    const timer = setInterval(() => setCountdown((value) => Math.max(0, value - 1)), 1000);
    return () => clearInterval(timer);
  }, [countdown]);

  useEffect(() => {
    if (verifyState.status === "verified") {
      router.push("/espace-client/dashboard");
    }
  }, [verifyState, router]);

  function setDigit(index: number, value: string) {
    const digit = value.replace(/\D/g, "").slice(-1);
    setDigits((prev) => {
      const next = [...prev];
      next[index] = digit;
      return next;
    });
    if (digit && index < 5) {
      inputsRef.current[index + 1]?.focus();
    }
  }

  function handleKeyDown(index: number, event: React.KeyboardEvent<HTMLInputElement>) {
    if (event.key === "Backspace" && !digits[index] && index > 0) {
      inputsRef.current[index - 1]?.focus();
    }
  }

  function handlePaste(event: React.ClipboardEvent<HTMLInputElement>) {
    const pasted = event.clipboardData.getData("text").replace(/\D/g, "").slice(0, 6);
    if (!pasted) return;
    event.preventDefault();
    setDigits((prev) => {
      const next = [...prev];
      for (let i = 0; i < pasted.length; i += 1) next[i] = pasted[i];
      return next;
    });
    inputsRef.current[Math.min(pasted.length, 5)]?.focus();
  }

  const codeComplete = digits.every((digit) => digit !== "");

  return (
    <div>
      {step === "email" ? (
        <form action={requestAction} className="space-y-4" noValidate>
          <div>
            <label htmlFor="otp-email" className="mb-1.5 block text-sm font-semibold text-foreground">
              Email professionnel
            </label>
            <input
              id="otp-email"
              name="email"
              type="email"
              required
              autoComplete="email"
              maxLength={254}
              placeholder="vous@entreprise.com"
              value={otpEmail}
              onChange={(event) => setOtpEmail(event.target.value)}
              className={inputClass}
            />
            <p className="mt-1.5 text-xs text-muted">
              Nous vous envoyons un code à 6 chiffres, valable 10 minutes. Aucun mot de passe à retenir.
            </p>
          </div>

          <ErrorBanner message={requestState.status === "error" ? requestState.message : undefined} />

          <button type="submit" disabled={requestPending || otpEmail.length === 0} className={primaryButtonClass}>
            {requestPending ? <IconLoader2 className="h-4 w-4 animate-spin" /> : <IconKey className="h-4 w-4" />}
            {requestPending ? "Envoi du code..." : "Recevoir mon code"}
          </button>
        </form>
      ) : (
        <div>
          <button
            type="button"
            onClick={() => setStep("email")}
            className="mb-4 inline-flex items-center gap-1.5 text-xs font-semibold text-muted transition-colors hover:text-foreground"
          >
            <IconArrowLeft className="h-3.5 w-3.5" />
            Modifier l&apos;email
          </button>
          <p className="text-sm text-muted">
            Code envoyé à <b className="text-foreground">{otpEmail || "votre email"}</b>. Saisissez les 6 chiffres :
          </p>

          {/* Mode démo : SMTP non configuré, le code s'affiche ici */}
          {requestState.devCode ? (
            <div className="mt-4 flex items-center justify-between gap-3 rounded-xl border border-line bg-surface px-4 py-3">
              <div>
                <p className="text-xs font-semibold text-foreground">Mode démo — votre code</p>
                <p className="mt-0.5 font-mono text-sm font-bold tracking-[0.3em] text-electric">{requestState.devCode}</p>
              </div>
              <button
                type="button"
                onClick={() => {
                  setDigits(requestState.devCode!.split(""));
                  inputsRef.current[5]?.focus();
                }}
                className="inline-flex shrink-0 items-center gap-1.5 rounded-full border border-line bg-background px-3 py-1.5 text-xs font-semibold text-electric transition-colors hover:bg-electric-soft"
              >
                <IconWand className="h-3.5 w-3.5" />
                Remplir
              </button>
            </div>
          ) : null}

          <form action={verifyAction} className="mt-4 space-y-4">
            <input type="hidden" name="email" value={otpEmail} />
            <input type="hidden" name="code" value={digits.join("")} />
            <div className="grid grid-cols-6 gap-2" role="group" aria-label="Code à 6 chiffres">
              {digits.map((digit, index) => (
                <input
                  key={index}
                  ref={(element) => {
                    inputsRef.current[index] = element;
                  }}
                  value={digit}
                  onChange={(event) => setDigit(index, event.target.value)}
                  onKeyDown={(event) => handleKeyDown(index, event)}
                  onPaste={handlePaste}
                  inputMode="numeric"
                  autoComplete="one-time-code"
                  maxLength={1}
                  aria-label={`Chiffre ${index + 1}`}
                  className="h-12 w-full rounded-xl border border-line bg-background text-center font-display text-lg font-bold text-foreground focus:border-electric focus:outline-none focus:ring-2 focus:ring-electric-soft"
                />
              ))}
            </div>

            <ErrorBanner message={verifyState.status === "error" ? verifyState.message : undefined} />

            <button type="submit" disabled={verifyPending || !codeComplete} className={primaryButtonClass}>
              {verifyPending ? <IconLoader2 className="h-4 w-4 animate-spin" /> : <IconCircleCheck className="h-4 w-4" />}
              {verifyPending ? "Vérification..." : "Vérifier et me connecter"}
            </button>
          </form>

          <p className="mt-3 text-center text-xs text-muted">
            {countdown > 0 ? (
              <>Nouveau code possible dans {countdown} s</>
            ) : (
              <button
                type="button"
                onClick={() => {
                  setStep("email");
                  setTimeout(() => document.getElementById("otp-email")?.focus(), 50);
                }}
                className="font-semibold text-electric hover:text-electric-hover"
              >
                Renvoyer un nouveau code
              </button>
            )}
          </p>
        </div>
      )}
    </div>
  );
}

/* ------------------------- Inscription ------------------------- */

function RegisterPanel({
  showPassword,
  setShowPassword,
  showConfirmPassword,
  setShowConfirmPassword,
  onSwitchToLogin,
}: {
  showPassword: boolean;
  setShowPassword: (update: (previous: boolean) => boolean) => void;
  showConfirmPassword: boolean;
  setShowConfirmPassword: (update: (previous: boolean) => boolean) => void;
  onSwitchToLogin: () => void;
}) {
  const [state, formAction, isPending] = useActionState<RegisterState, FormData>(register, initialRegisterState);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [company, setCompany] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [touched, setTouched] = useState<Record<string, boolean>>({});

  const fieldErrors = useMemo(() => {
    const errors: Record<string, string> = {};
    if (touched.name && name.length > 0) {
      const parsed = registerSchema.pick({ name: true }).safeParse({ name });
      if (!parsed.success) errors.name = parsed.error.issues[0]?.message;
    }
    if (touched.email && email.length > 0) {
      const parsed = registerSchema.pick({ email: true }).safeParse({ email });
      if (!parsed.success) errors.email = parsed.error.issues[0]?.message;
    }
    if (touched.password && password.length > 0) {
      const parsed = registerSchema.pick({ password: true }).safeParse({ password });
      if (!parsed.success) errors.password = parsed.error.issues[0]?.message;
    }
    if (touched.confirmPassword && confirmPassword.length > 0 && confirmPassword !== password) {
      errors.confirmPassword = "Les deux mots de passe ne correspondent pas.";
    }
    return errors;
  }, [name, email, password, confirmPassword, touched]);

  /* La confirmation doit BLOQUER la soumission : sans preventDefault, l'action
     serveur partirait même si les deux mots de passe diffèrent. */
  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    if (confirmPassword !== password) {
      event.preventDefault();
      setTouched((prev) => ({ ...prev, confirmPassword: true }));
    }
  }

  return (
    <form action={formAction} onSubmit={handleSubmit} className="mt-6 space-y-4" noValidate>
      <div>
        <label htmlFor="register-name" className="mb-1.5 block text-sm font-semibold text-foreground">
          Nom complet
        </label>
        <input
          id="register-name"
          name="name"
          type="text"
          required
          autoComplete="name"
          maxLength={120}
          placeholder="Awa Dossou"
          value={name}
          onChange={(event) => setName(event.target.value)}
          onBlur={() => setTouched((prev) => ({ ...prev, name: true }))}
          className={`${inputClass} ${fieldErrors.name ? "border-warning" : ""}`}
        />
        <FieldError message={fieldErrors.name ?? state.errors?.name} />
      </div>

      <div>
        <label htmlFor="register-company" className="mb-1.5 block text-sm font-semibold text-foreground">
          Entreprise <span className="font-normal text-muted">(optionnel)</span>
        </label>
        <input
          id="register-company"
          name="company"
          type="text"
          autoComplete="organization"
          maxLength={120}
          placeholder="Votre entreprise"
          value={company}
          onChange={(event) => setCompany(event.target.value)}
          className={inputClass}
        />
      </div>

      <div>
        <label htmlFor="register-email" className="mb-1.5 block text-sm font-semibold text-foreground">
          Email professionnel
        </label>
        <input
          id="register-email"
          name="email"
          type="email"
          required
          autoComplete="email"
          maxLength={254}
          placeholder="vous@entreprise.com"
          value={email}
          onChange={(event) => setEmail(event.target.value)}
          onBlur={() => setTouched((prev) => ({ ...prev, email: true }))}
          className={`${inputClass} ${fieldErrors.email ? "border-warning" : ""}`}
        />
        <FieldError message={fieldErrors.email ?? state.errors?.email} />
      </div>

      <div>
        <label htmlFor="register-password" className="mb-1.5 block text-sm font-semibold text-foreground">
          Mot de passe
        </label>
        <div className="relative">
          <input
            id="register-password"
            name="password"
            type={showPassword ? "text" : "password"}
            required
            autoComplete="new-password"
            maxLength={128}
            placeholder="8 caractères minimum, lettres et chiffres"
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            onBlur={() => setTouched((prev) => ({ ...prev, password: true }))}
            className={`${inputClassWithEye} ${fieldErrors.password ? "border-warning" : ""}`}
          />
          <PasswordEye
            visible={showPassword}
            onToggle={() => setShowPassword((prev) => !prev)}
            label={showPassword ? "Masquer le mot de passe" : "Afficher le mot de passe"}
          />
        </div>
        <FieldError message={fieldErrors.password ?? state.errors?.password} />
      </div>

      <div>
        <label htmlFor="register-confirm" className="mb-1.5 block text-sm font-semibold text-foreground">
          Confirmation du mot de passe
        </label>
        <div className="relative">
          <input
            id="register-confirm"
            name="confirmPassword"
            type={showConfirmPassword ? "text" : "password"}
            required
            autoComplete="new-password"
            maxLength={128}
            placeholder="Ressaisissez votre mot de passe"
            value={confirmPassword}
            onChange={(event) => setConfirmPassword(event.target.value)}
            onBlur={() => setTouched((prev) => ({ ...prev, confirmPassword: true }))}
            aria-invalid={fieldErrors.confirmPassword ? "true" : "false"}
            className={`${inputClassWithEye} ${fieldErrors.confirmPassword ? "border-warning" : ""}`}
          />
          <PasswordEye
            visible={showConfirmPassword}
            onToggle={() => setShowConfirmPassword((prev) => !prev)}
            label={showConfirmPassword ? "Masquer la confirmation" : "Afficher la confirmation"}
          />
        </div>
        <FieldError message={fieldErrors.confirmPassword} />
      </div>

      <ErrorBanner message={state.status === "error" ? state.message : undefined} />

      <button type="submit" disabled={isPending} className={primaryButtonClass}>
        {isPending ? <IconLoader2 className="h-4 w-4 animate-spin" /> : null}
        {isPending ? "Création du compte..." : "Créer mon espace client"}
      </button>

      <p className="text-center text-sm text-muted">
        Déjà client ?{" "}
        <button
          type="button"
          onClick={onSwitchToLogin}
          className="font-semibold text-electric hover:text-electric-hover"
        >
          Se connecter
        </button>
      </p>

      <p className="text-xs leading-relaxed text-muted">
        La création du compte vous donne un accès client au Portail : suivi de projets, exécutions d&apos;agents,
        factures et messagerie. Les données de projet réelles restent rattachées par notre équipe.
      </p>
    </form>
  );
}
