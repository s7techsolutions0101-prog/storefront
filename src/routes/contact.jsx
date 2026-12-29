import { useMutation } from "@tanstack/react-query";
import { createFileRoute } from "@tanstack/react-router";
import { CheckCircle2, Clock, Mail, MapPin, Phone } from "lucide-react";
import { useState } from "react";
import { PageHero } from "@/components/common/PageHero";
import { ErrorMessage } from "@/components/common/States";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { contactSchema } from "@/lib/contact";
import { submitContactMessage } from "@/lib/contact.functions";
import { site } from "@/lib/site";
const title = `Contact us — ${site.name}`;
const description = `Get in touch with ${site.name} about deliveries, bulk supply or anything else. Send us a message, call, or visit the farm.`;
export const Route = createFileRoute("/contact")({
    head: () => ({
        meta: [
            { title },
            { name: "description", content: description },
            { property: "og:title", content: title },
            { property: "og:description", content: description },
            { property: "og:type", content: "website" },
            { name: "twitter:card", content: "summary_large_image" },
        ],
    }),
    component: ContactPage,
});
const empty = { name: "", email: "", phone: "", subject: "", message: "" };
function ContactPage() {
    const send = submitContactMessage;
    const [values, setValues] = useState(empty);
    const [trap, setTrap] = useState("");
    const [errors, setErrors] = useState({});
    const mutation = useMutation({
        mutationFn: (input) => send({ data: input }),
        onSuccess: (result) => {
            if (result.ok)
                setValues(empty);
        },
    });
    const failed = mutation.isError || (mutation.isSuccess && !mutation.data.ok);
    const sent = mutation.isSuccess && mutation.data.ok;
    function handleSubmit(event) {
        event.preventDefault();
        const parsed = contactSchema.safeParse({ ...values, website: trap });
        if (!parsed.success) {
            const next = {};
            for (const issue of parsed.error.issues) {
                const key = issue.path[0];
                if (typeof key === "string" && key in empty && !next[key]) {
                    next[key] = issue.message;
                }
            }
            setErrors(next);
            return;
        }
        setErrors({});
        mutation.mutate(parsed.data);
    }
    function field(name) {
        const error = errors[name];
        return {
            id: `contact-${name}`,
            name,
            value: values[name],
            onChange: (event) => setValues((current) => ({ ...current, [name]: event.target.value })),
            "aria-invalid": error ? true : undefined,
            "aria-describedby": error ? `contact-${name}-error` : undefined,
            className: "bg-card",
        };
    }
    function FieldError({ name }) {
        const error = errors[name];
        return error ? (<p id={`contact-${name}-error`} role="alert" className="text-sm text-destructive">
        {error}
      </p>) : null;
    }
    return (<>
      <PageHero eyebrow="Contact us" title="We'd love to hear from you">
        Questions about deliveries, bulk supply or our products? Send us a message.
      </PageHero>

      <section className="container-page grid gap-12 py-16 lg:grid-cols-[minmax(0,3fr)_minmax(0,2fr)]">
        <div className="rounded-3xl border border-border bg-card p-6 shadow-soft sm:p-10">
          <h2 className="text-2xl font-semibold text-forest">Send a message</h2>
          {sent ? (<div role="status" className="mt-6 rounded-2xl bg-accent p-6 text-accent-foreground">
              <CheckCircle2 className="size-8 text-success" aria-hidden="true"/>
              <p className="mt-3 text-lg font-semibold">Thank you — your message has been received.</p>
              <p className="mt-1 text-sm">We'll get back to you using the details you gave us.</p>
              <Button variant="outline" className="mt-5" onClick={() => mutation.reset()}>
                Send another message
              </Button>
            </div>) : (<form onSubmit={handleSubmit} noValidate className="mt-6 grid gap-5 sm:grid-cols-2">
              <div className="grid gap-2">
                <Label htmlFor="contact-name">Name</Label>
                <Input {...field("name")} autoComplete="name" maxLength={100}/>
                <FieldError name="name"/>
              </div>
              <div className="grid gap-2">
                <Label htmlFor="contact-email">Email</Label>
                <Input {...field("email")} type="email" autoComplete="email" maxLength={255}/>
                <FieldError name="email"/>
              </div>
              <div className="grid gap-2">
                <Label htmlFor="contact-phone">
                  Phone <span className="font-normal text-muted-foreground">(optional)</span>
                </Label>
                <Input {...field("phone")} type="tel" autoComplete="tel" maxLength={20}/>
                <FieldError name="phone"/>
              </div>
              <div className="grid gap-2">
                <Label htmlFor="contact-subject">Subject</Label>
                <Input {...field("subject")} maxLength={150}/>
                <FieldError name="subject"/>
              </div>
              <div className="grid gap-2 sm:col-span-2">
                <Label htmlFor="contact-message">Message</Label>
                <Textarea {...field("message")} rows={6} maxLength={2000}/>
                <FieldError name="message"/>
              </div>
              <div className="hidden" aria-hidden="true">
                <label htmlFor="contact-website">Website</label>
                <input id="contact-website" tabIndex={-1} autoComplete="off" value={trap} onChange={(event) => setTrap(event.target.value)}/>
              </div>
              {failed ? (<div className="sm:col-span-2">
                  <ErrorMessage>
                    Your message couldn't be sent. Please try again in a moment.
                  </ErrorMessage>
                </div>) : null}
              <div className="sm:col-span-2">
                <Button type="submit" size="lg" disabled={mutation.isPending}>
                  {mutation.isPending ? "Sending…" : "Send message"}
                </Button>
              </div>
            </form>)}
        </div>

        <aside className="space-y-6">
          <div className="rounded-3xl bg-forest p-7 text-primary-foreground shadow-soft">
            <h2 className="text-2xl font-semibold">Find us</h2>
            <ul className="mt-5 space-y-4 text-sm">
              <li className="flex gap-3">
                <MapPin className="mt-0.5 size-5 shrink-0 text-wheat" aria-hidden="true"/>
                <span>{site.address}</span>
              </li>
              <li className="flex gap-3">
                <Phone className="mt-0.5 size-5 shrink-0 text-wheat" aria-hidden="true"/>
                <span>{site.phone}</span>
              </li>
              <li className="flex gap-3">
                <Mail className="mt-0.5 size-5 shrink-0 text-wheat" aria-hidden="true"/>
                <span className="break-all">{site.email}</span>
              </li>
            </ul>
            <h3 className="mt-7 flex items-center gap-2 font-sans text-sm font-semibold uppercase tracking-widest text-wheat">
              <Clock className="size-4" aria-hidden="true"/> Working hours
            </h3>
            <dl className="mt-3 space-y-2 text-sm">
              {site.hours.map((entry) => (<div key={entry.days} className="flex justify-between gap-4">
                  <dt>{entry.days}</dt>
                  <dd className="text-primary-foreground/80">{entry.time}</dd>
                </div>))}
            </dl>
          </div>
          <div className="overflow-hidden rounded-3xl border border-border bg-card shadow-soft">
            <iframe title="Map" loading="lazy" className="aspect-[4/3] w-full border-0" src="https://www.openstreetmap.org/export/embed.html?bbox=68.0%2C7.5%2C97.5%2C36.0&layer=mapnik"/>
            <p className="px-5 py-3 text-xs text-muted-foreground">
               Map data ©
              OpenStreetMap contributors.
            </p>
          </div>
        </aside>
      </section>
    </>);
}
