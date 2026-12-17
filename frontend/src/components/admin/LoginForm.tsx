"use client";
import { useActionState } from "react";
import { login } from "@/app/admin/actions";
import { btn, input, label } from "./ui";

export function LoginForm() {
  const [state, action, pending] = useActionState(login, undefined);
  return (
    <form action={action} className="mt-8 space-y-5 text-left">
      <div>
        <label htmlFor="email" className={label}>E-mail</label>
        <input id="email" name="email" type="email" autoComplete="username" required className={input} defaultValue={state?.email} key={state?.email} />
      </div>
      <div>
        <label htmlFor="password" className={label}>Mot de passe</label>
        <input id="password" name="password" type="password" autoComplete="current-password" required className={input} />
      </div>
      <p role="alert" className="min-h-6 text-sm text-bordeaux">{state?.error}</p>
      <button type="submit" disabled={pending} className={`${btn.solid} w-full`}>
        {pending ? "Connexion…" : "Se connecter"}
      </button>
    </form>
  );
}
