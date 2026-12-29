import { useEffect, useRef } from "react";
import { toast } from "sonner";
import { signInWithGoogleCredential } from "@/lib/api";

export const RETURN_TO_KEY = "store-return-to";

export function GoogleButton({ returnTo }) {
  const ref = useRef(null);
  const clientId = window.CONTENT.auth.googleClientId;
  useEffect(() => {
    if (!clientId) return;
    const draw = () => {
      if (!ref.current) return;
      window.google.accounts.id.initialize({ client_id: clientId, callback: ({ credential }) => {
        if (returnTo) sessionStorage.setItem(RETURN_TO_KEY, returnTo);
        try { signInWithGoogleCredential(credential); } catch { toast.error("Google sign-in failed. Please try again."); }
      } });
      window.google.accounts.id.renderButton(ref.current, { theme: "outline", size: "large", width: 320, text: "continue_with" });
    };
    if (window.google) return draw();
    const script = document.createElement("script");
    script.src = "https://accounts.google.com/gsi/client";
    script.onload = draw;
    document.head.appendChild(script);
  }, [clientId, returnTo]);
  if (!clientId) return <p className="text-sm text-muted-foreground">Google sign-in appears once auth.googleClientId is set in content.json.</p>;
  return <div ref={ref} />;
}
