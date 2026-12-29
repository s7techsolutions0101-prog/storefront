import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { createFileRoute, Link } from "@tanstack/react-router";
import { Package } from "lucide-react";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import { z } from "zod";
import { FormField } from "@/components/common/AuthShell";
import { ErrorMessage, LoadingSpinner } from "@/components/common/States";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useAuth } from "@/hooks/use-auth";
import { api } from "@/lib/api";
import { site } from "@/lib/site";
export const Route = createFileRoute("/_authenticated/profile")({
    head: () => ({
        meta: [
            { title: `My profile — ${site.name}` },
            { name: "description", content: "Your account details and delivery address." },
            { name: "robots", content: "noindex" },
        ],
    }),
    component: ProfilePage,
});
const profileSchema = z.object({
    full_name: z.string().trim().min(2, "Please enter your name").max(100),
    phone: z
        .string()
        .trim()
        .max(20, "Phone number is too long")
        .regex(/^[0-9+()\-\s]*$/, "Use digits, spaces and + ( ) - only"),
    address_line: z.string().trim().max(300),
    city: z.string().trim().max(80),
    state: z.string().trim().max(80),
    postal_code: z.string().trim().max(12),
});
const blank = { full_name: "", phone: "", address_line: "", city: "", state: "", postal_code: "" };
const profileQueryKey = (userId) => ["profile", userId];
function ProfilePage() {
    const { userId, userEmail } = Route.useRouteContext();
    const { signOut, user } = useAuth();
    const queryClient = useQueryClient();
    const [values, setValues] = useState(blank);
    const [errors, setErrors] = useState({});
    const profile = useQuery({
        queryKey: profileQueryKey(userId),
        queryFn: async () => {
            const { data, error } = await api
                .from("profiles")
                .select("full_name, phone, address_line, city, state, postal_code")
                .eq("id", userId)
                .maybeSingle();
            if (error)
                throw error;
            return data ?? blank;
        },
    });
    useEffect(() => {
        if (profile.data)
            setValues(profile.data);
    }, [profile.data]);
    const save = useMutation({
        mutationFn: async (input) => {
            const { error } = await api.from("profiles").update(input).eq("id", userId);
            if (error)
                throw error;
        },
        onSuccess: async () => {
            await queryClient.invalidateQueries({ queryKey: profileQueryKey(userId) });
            toast.success("Your details have been saved.");
        },
        onError: () => toast.error("We couldn't save your details. Please try again."),
    });
    function handleSubmit(event) {
        event.preventDefault();
        const parsed = profileSchema.safeParse(values);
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
        save.mutate(parsed.data);
    }
    function input(name) {
        return {
            id: `profile-${name}`,
            value: values[name],
            onChange: (event) => setValues((current) => ({ ...current, [name]: event.target.value })),
            "aria-invalid": errors[name] ? true : undefined,
            className: "h-11 bg-background",
        };
    }
    // Google accounts have no password to change here.
    const hasPassword = user?.app_metadata.providers?.includes("email") ?? true;
    return (<div className="container-page py-12 sm:py-16">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-4xl font-semibold text-forest">My profile</h1>
          <p className="mt-2 text-muted-foreground">{userEmail}</p>
        </div>
        <div className="flex gap-2">
          <Button asChild variant="outline">
            <Link to="/orders">
              <Package aria-hidden="true"/> My orders
            </Link>
          </Button>
          <Button variant="ghost" onClick={() => void signOut()}>
            Sign out
          </Button>
        </div>
      </div>

      <div className="mt-10 grid gap-8 lg:grid-cols-[minmax(0,3fr)_minmax(0,2fr)] lg:items-start">
        <section className="rounded-3xl border border-border bg-card p-6 shadow-soft sm:p-8">
          <h2 className="text-2xl font-semibold text-forest">Details & delivery address</h2>
          {profile.isPending ? (<LoadingSpinner />) : profile.isError ? (<div className="mt-6">
              <ErrorMessage action={<Button variant="outline" size="sm" onClick={() => void profile.refetch()}>
                    Try again
                  </Button>}>
                We couldn't load your details.
              </ErrorMessage>
            </div>) : (<form onSubmit={handleSubmit} noValidate className="mt-6 grid gap-5 sm:grid-cols-2">
              <FormField id="profile-full_name" label="Full name" error={errors.full_name}>
                <Input {...input("full_name")} autoComplete="name"/>
              </FormField>
              <FormField id="profile-phone" label="Phone" error={errors.phone}>
                <Input {...input("phone")} type="tel" autoComplete="tel"/>
              </FormField>
              <div className="sm:col-span-2">
                <FormField id="profile-address_line" label="Address" error={errors.address_line}>
                  <Input {...input("address_line")} autoComplete="street-address"/>
                </FormField>
              </div>
              <FormField id="profile-city" label="City / town" error={errors.city}>
                <Input {...input("city")} autoComplete="address-level2"/>
              </FormField>
              <FormField id="profile-state" label="State" error={errors.state}>
                <Input {...input("state")} autoComplete="address-level1"/>
              </FormField>
              <FormField id="profile-postal_code" label="PIN code" error={errors.postal_code}>
                <Input {...input("postal_code")} autoComplete="postal-code"/>
              </FormField>
              <div className="sm:col-span-2">
                <Button type="submit" disabled={save.isPending}>
                  {save.isPending ? "Saving…" : "Save changes"}
                </Button>
              </div>
            </form>)}
        </section>

        {hasPassword ? <PasswordCard /> : null}
      </div>
    </div>);
}
function PasswordCard() {
    const [current, setCurrent] = useState("");
    const [next, setNext] = useState("");
    const [error, setError] = useState(null);
    const [busy, setBusy] = useState(false);
    async function handleSubmit(event) {
        event.preventDefault();
        if (!current) {
            setError("Please enter your current password.");
            return;
        }
        if (next.length < 8) {
            setError("Use at least 8 characters for the new password.");
            return;
        }
        setBusy(true);
        setError(null);
        const { error: updateError } = await api.auth.updateUser({
            password: next,
            current_password: current,
        });
        setBusy(false);
        if (updateError) {
            setError(updateError.message);
            return;
        }
        setCurrent("");
        setNext("");
        toast.success("Your password has been changed.");
    }
    return (<section className="rounded-3xl border border-border bg-card p-6 shadow-soft sm:p-8">
      <h2 className="text-2xl font-semibold text-forest">Change password</h2>
      <form onSubmit={handleSubmit} noValidate className="mt-6 grid gap-5">
        <FormField id="profile-current-password" label="Current password">
          <Input id="profile-current-password" type="password" autoComplete="current-password" value={current} onChange={(event) => setCurrent(event.target.value)} className="h-11 bg-background"/>
        </FormField>
        <FormField id="profile-new-password" label="New password">
          <Input id="profile-new-password" type="password" autoComplete="new-password" value={next} onChange={(event) => setNext(event.target.value)} className="h-11 bg-background"/>
        </FormField>
        {error ? <ErrorMessage>{error}</ErrorMessage> : null}
        <div>
          <Button type="submit" variant="outline" disabled={busy}>
            {busy ? "Updating…" : "Update password"}
          </Button>
        </div>
      </form>
    </section>);
}
