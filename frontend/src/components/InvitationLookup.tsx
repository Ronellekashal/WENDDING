"use client";
import { useState } from "react";

const CODE = /^HE2027-[2-9A-HJKMNP-TV-Z]{5}$/;

export function InvitationLookup() {
  const [code, setCode] = useState("");
  const [state, setState] = useState<"idle" | "invalid" | "soon">("idle");

  return (
    <form
      className="mx-auto mt-12 max-w-md"
      onSubmit={(e) => {
        e.preventDefault();
        setState(CODE.test(code.trim().toUpperCase()) ? "soon" : "invalid");
      }}
    >
      <label htmlFor="code" className="block text-sm text-muted">Code de votre invitation</label>
      <div className="mt-2 flex gap-2">
        <input
          id="code"
          value={code}
          onChange={(e) => { setCode(e.target.value); setState("idle"); }}
          placeholder="HE2027-XXXXX"
          autoComplete="off"
          spellCheck={false}
          className="min-h-12 flex-1 rounded-full border border-line bg-ivory px-5 text-base uppercase tracking-wide outline-none placeholder:normal-case placeholder:text-muted/60 focus:border-gold"
        />
        <button type="submit" className="min-h-12 rounded-full bg-ink px-6 text-cream transition-colors hover:bg-bordeaux">Valider</button>
      </div>
      <p role="status" className="mt-4 min-h-12 text-sm">
        {state === "invalid" && <span className="text-bordeaux">Ce code ne semble pas valide. Il a la forme HE2027-XXXXX.</span>}
        {state === "soon" && (
          <span>Merci ! Pour ouvrir votre faire-part, utilisez le lien complet reçu sur WhatsApp : il contient la clé personnelle de votre invitation. Le code seul ne suffit pas, pour protéger vos informations.</span>
        )}
      </p>
    </form>
  );
}
