import { useMutation } from "@tanstack/react-query";
import { CheckCircle2 } from "lucide-react";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { subscribeToNewsletter } from "@/lib/contact.functions";
import { newsletterSchema } from "@/lib/contact";
export function NewsletterForm() {
    const subscribe = subscribeToNewsletter;
    const [email, setEmail] = useState("");
    const [error, setError] = useState(null);
    const mutation = useMutation({
        mutationFn: (value) => subscribe({ data: { email: value } }),
        onSuccess: (result) => {
            if (!result.ok)
                setError("We couldn't add you just now. Please try again.");
        },
        onError: () => setError("We couldn't add you just now. Please try again."),
    });
    function handleSubmit(event) {
        event.preventDefault();
        const parsed = newsletterSchema.safeParse({ email });
        if (!parsed.success) {
            setError(parsed.error.issues[0]?.message ?? "Please enter a valid email address");
            return;
        }
        setError(null);
        mutation.mutate(parsed.data.email);
    }
    if (mutation.isSuccess && mutation.data.ok) {
        return (<p role="status" className="flex items-center gap-2 text-base font-medium text-primary-foreground">
        <CheckCircle2 className="size-5 text-wheat" aria-hidden="true"/>
        You're on the list. Thank you for subscribing.
      </p>);
    }
    return (<form onSubmit={handleSubmit} noValidate className="w-full max-w-md">
      <div className="flex flex-col gap-3 sm:flex-row">
        <label htmlFor="newsletter-email" className="sr-only">
          Email address
        </label>
        <Input id="newsletter-email" type="email" autoComplete="email" placeholder="you@example.com" value={email} onChange={(event) => setEmail(event.target.value)} aria-invalid={error ? true : undefined} aria-describedby={error ? "newsletter-error" : undefined} className="h-12 rounded-full border-primary-foreground/30 bg-primary-foreground/10 px-5 text-primary-foreground placeholder:text-primary-foreground/60"/>
        <Button type="submit" variant="wheat" size="lg" disabled={mutation.isPending} className="h-12">
          {mutation.isPending ? "Subscribing…" : "Subscribe"}
        </Button>
      </div>
      {error ? (<p id="newsletter-error" role="alert" className="mt-2 text-sm text-wheat">
          {error}
        </p>) : null}
    </form>);
}
