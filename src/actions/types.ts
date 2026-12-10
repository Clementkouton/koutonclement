export type ContactFormState = {
  status: "idle" | "success" | "error";
  message: string;
  errors: Record<string, string>;
};

export const initialContactState: ContactFormState = {
  status: "idle",
  message: "",
  errors: {},
};

export type NewsletterState = {
  status: "idle" | "success" | "error";
  message: string;
};

export const initialNewsletterState: NewsletterState = {
  status: "idle",
  message: "",
};

export type LoginState = {
  status: "idle" | "error";
  message: string;
  errors: Record<string, string>;
};

export const initialLoginState: LoginState = {
  status: "idle",
  message: "",
  errors: {},
};

export type RegisterState = {
  status: "idle" | "error";
  message: string;
  errors: Record<string, string>;
};

export const initialRegisterState: RegisterState = {
  status: "idle",
  message: "",
  errors: {},
};

export type OtpRequestState = {
  status: "idle" | "error" | "code_sent";
  message: string;
  /* Mode démo : SMTP non configuré, le code est renvoyé pour permettre le test complet.
     En production avec SMTP configuré, ce champ reste vide. */
  devCode?: string;
};

export const initialOtpRequestState: OtpRequestState = {
  status: "idle",
  message: "",
};

export type OtpVerifyState = {
  status: "idle" | "error" | "verified";
  message: string;
};

export const initialOtpVerifyState: OtpVerifyState = {
  status: "idle",
  message: "",
};
