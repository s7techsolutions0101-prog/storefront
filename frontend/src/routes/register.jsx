import { createFileRoute, Link, useRouter } from "@tanstack/react-router";
import { MailCheck } from "lucide-react";
import { useEffect, useState } from "react";
import { z } from "zod";
import { AuthShell, FormField, OrDivider } from "@/components/common/AuthShell";
import { GoogleButton } from "@/components/common/GoogleButton";
import { ErrorMessage } from "@/components/common/States";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useAuth } from "@/hooks/use-auth";
import { api } from "@/lib/api";
import { safeReturnPath } from "@/lib/orders";
import { site } from "@/lib/site";
const schema = z
    .object({
    fullName: z.string().trim().min(2, "Please enter your name").max(100, "Name is too long"),
    email: z.string().trim().email("Please enter a valid email address").max(255),
    password: z.string().min(8, "Use at least 8 characters").max(72, "Password is too long"),
    confirm: z.string(),
})
    .refine((value) => value.password === value.confirm, {
    path: ["confirm"],
    message: "The passwords don't match",
});
export const Route = createFileRoute("/register")({
    validateSearch: (search) => {
        const path = safeReturnPath(search["redirect"]);
        return path ? { redirect: path } : {};
    },
    head: () => ({
        meta: [
            { title: `Create an account — ${site.name}` },
            { name: "description", content: `Create your ${site.name} account to order products for delivery.` },
            { property: "og:title", content: `Create an account — ${site.name}` },
            { property: "og:description", content: `Create your ${site.name} account.` },
            { property: "og:type", content: "website" },
            { name: "twitter:card", content: "summary" },
        ],
    }),
    component: RegisterPage,
});
function RegisterPage() {
    const search = Route.useSearch();
    const router = useRouter();
    const { user, loading } = useAuth();
    const [values, setValues] = useState({ fullName: "", email: "", password: "", confirm: "" });
    const [errors, setErrors] = useState({});
    const [formError, setFormError] = useState(null);
    const [busy, setBusy] = useState(false);
    const [sentTo, setSentTo] = useState(null);
    useEffect(() => {
        if (!loading && user)
            router.history.replace(search.redirect ?? "/");
    }, [loading, user, router, search.redirect]);
    async function handleSubmit(event) {
        event.preventDefault();
        const parsed = schema.safeParse(values);
        if (!parsed.success) {
            const next = {};
            for (const issue of parsed.error.issues) {
                const key = issue.path[0];
                if (!next[key])
                    next[key] = issue.message;
            }
            setErrors(next);
            return;
        }
        setErrors({});
        setFormError(null);
        setBusy(true);
        const { data, error } = await api.auth.signUp({
            email: parsed.data.email,
            password: parsed.data.password,
            options: {
                emailRedirectTo: window.location.origin,
                data: { full_name: parsed.data.fullName },
            },
        });
        setBusy(false);
        if (error) {
            setFormError(error.message.toLowerCase().includes("registered")
                ? "An account with this email already exists. Try signing in instead."
                : error.message);
            return;
        }
        // With email confirmation on there is no session yet: the customer must use the link first.
        if (!data.session)
            setSentTo(parsed.data.email);
    }
    function input(name) {
        return {
            id: `register-${name}`,
            value: values[name],
            onChange: (event) => setValues((current) => ({ ...current, [name]: event.target.value })),
            "aria-invalid": errors[name] ? true : undefined,
            "aria-describedby": errors[name] ? `register-${name}-error` : undefined,
            className: "h-11 bg-card",
        };
    }
    if (sentTo) {
        return (<AuthShell title="Check your email">
        <div role="status" className="rounded-2xl bg-accent p-6 text-accent-foreground">
          <MailCheck className="size-8 text-primary" aria-hidden="true"/>
          <p className="mt-3 font-medium">We sent a confirmation link to {sentTo}.</p>
          <p className="mt-1 text-sm">Open it to activate your account, then sign in.</p>
        </div>
        <Button asChild className="mt-6">
          <Link to="/login" search={search}>Go to sign in</Link>
        </Button>
      </AuthShell>);
    }
    return (<AuthShell title="Create your account" intro="It takes a minute, and you can order straight away.">
      <GoogleButton label="Continue with Google" returnTo={search.redirect}/>
      <OrDivider />
      <form onSubmit={handleSubmit} noValidate className="grid gap-5">
        <FormField id="register-fullName" label="Full name" error={errors.fullName}>
          <Input {...input("fullName")} autoComplete="name"/>
        </FormField>
        <FormField id="register-email" label="Email" error={errors.email}>
          <Input {...input("email")} type="email" autoComplete="email"/>
        </FormField>
        <FormField id="register-password" label="Password" error={errors.password}>
          <Input {...input("password")} type="password" autoComplete="new-password"/>
        </FormField>
        <FormField id="register-confirm" label="Confirm password" error={errors.confirm}>
          <Input {...input("confirm")} type="password" autoComplete="new-password"/>
        </FormField>
        {formError ? <ErrorMessage>{formError}</ErrorMessage> : null}
        <Button type="submit" size="lg" disabled={busy}>
          {busy ? "Creating account…" : "Create account"}
        </Button>
      </form>
      <p className="mt-6 text-sm text-muted-foreground">
        Already have an account?{" "}
        <Link to="/login" search={search} className="font-medium text-primary hover:underline">
          Sign in
        </Link>
      </p>
    </AuthShell>);
}
