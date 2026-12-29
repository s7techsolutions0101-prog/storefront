import { createFileRoute, Link, useRouter } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { AuthShell, FormField, OrDivider } from "@/components/common/AuthShell";
import { GoogleButton, RETURN_TO_KEY } from "@/components/common/GoogleButton";
import { ErrorMessage, LoadingSpinner } from "@/components/common/States";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useAuth } from "@/hooks/use-auth";
import { api } from "@/lib/api";
import { safeReturnPath } from "@/lib/orders";
import { site } from "@/lib/site";
export const Route = createFileRoute("/login")({
    validateSearch: (search) => {
        const path = safeReturnPath(search["redirect"]);
        return path ? { redirect: path } : {};
    },
    head: () => ({
        meta: [
            { title: `Sign in — ${site.name}` },
            { name: "description", content: `Sign in to your ${site.name} account to order and track deliveries.` },
            { property: "og:title", content: `Sign in — ${site.name}` },
            { property: "og:description", content: `Sign in to your ${site.name} account.` },
            { property: "og:type", content: "website" },
            { name: "twitter:card", content: "summary" },
        ],
    }),
    component: LoginPage,
});
function LoginPage() {
    const search = Route.useSearch();
    const router = useRouter();
    const { user, loading } = useAuth();
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [error, setError] = useState(null);
    const [busy, setBusy] = useState(false);
    // Already signed in (or just returned from Google): continue to where they were going.
    useEffect(() => {
        if (loading || !user)
            return;
        const stored = safeReturnPath(window.sessionStorage.getItem(RETURN_TO_KEY));
        window.sessionStorage.removeItem(RETURN_TO_KEY);
        router.history.replace(search.redirect ?? stored ?? "/");
    }, [loading, user, router, search.redirect]);
    async function handleSubmit(event) {
        event.preventDefault();
        if (!email.trim() || !password) {
            setError("Please enter your email and password.");
            return;
        }
        setBusy(true);
        setError(null);
        const { error: signInError } = await api.auth.signInWithPassword({
            email: email.trim(),
            password,
        });
        setBusy(false);
        if (signInError) {
            setError(signInError.message.toLowerCase().includes("confirm")
                ? "Please confirm your email first, using the link we sent you."
                : "That email and password don't match. Please try again.");
        }
    }
    if (loading || user)
        return <LoadingSpinner label="Signing you in…" className="py-32"/>;
    return (<AuthShell title="Welcome back" intro="Sign in to place orders and see your deliveries.">
      <GoogleButton label="Continue with Google" returnTo={search.redirect}/>
      <OrDivider />
      <form onSubmit={handleSubmit} noValidate className="grid gap-5">
        <FormField id="login-email" label="Email">
          <Input id="login-email" type="email" autoComplete="email" value={email} onChange={(event) => setEmail(event.target.value)} className="h-11 bg-card"/>
        </FormField>
        <FormField id="login-password" label={<span className="flex items-center justify-between">
              Password
              
            </span>}>
          <Input id="login-password" type="password" autoComplete="current-password" value={password} onChange={(event) => setPassword(event.target.value)} className="h-11 bg-card"/>
        </FormField>
        {error ? <ErrorMessage>{error}</ErrorMessage> : null}
        <Button type="submit" size="lg" disabled={busy}>
          {busy ? "Signing in…" : "Sign in"}
        </Button>
      </form>
      <p className="mt-6 text-sm text-muted-foreground">
        New here?{" "}
        <Link to="/register" search={search} className="font-medium text-primary hover:underline">
          Create an account
        </Link>
      </p>
    </AuthShell>);
}
