const sunset = { url: window.CONTENT.images["farm-sunset"] };
import { site } from "@/lib/site";
/** Two-column frame shared by the sign-in, register and password pages. */
export function AuthShell({ title, intro, children }) {
    return (<div className="container-page grid gap-10 py-12 lg:grid-cols-2 lg:items-stretch lg:py-16">
      <div className="relative isolate hidden overflow-hidden rounded-3xl lg:block">
        <img src={sunset.url} alt="" width={1400} height={933} className="absolute inset-0 -z-20 size-full object-cover"/>
        <div className="absolute inset-0 -z-10 bg-linear-to-t from-forest/90 to-forest/20"/>
        <div className="flex h-full min-h-[34rem] flex-col justify-end p-10 text-primary-foreground">
          <p className="font-display text-3xl font-semibold text-balance">{site.tagline}.</p>
          <p className="mt-3 text-sm text-primary-foreground/85">
            Sign in to order, track deliveries and manage your details.
          </p>
        </div>
      </div>
      <div className="mx-auto flex w-full max-w-md flex-col justify-center">
        <h1 className="text-4xl font-semibold text-forest">{title}</h1>
        {intro ? <p className="mt-3 text-muted-foreground">{intro}</p> : null}
        <div className="mt-8">{children}</div>
      </div>
    </div>);
}
export function FormField({ id, label, error, children }) {
    return (<div className="grid gap-2">
      <label htmlFor={id} className="text-sm font-medium text-foreground">
        {label}
      </label>
      {children}
      {error ? (<p id={`${id}-error`} role="alert" className="text-sm text-destructive">
          {error}
        </p>) : null}
    </div>);
}
export function OrDivider() {
    return (<div className="my-6 flex items-center gap-4 text-xs uppercase tracking-widest text-muted-foreground">
      <span className="h-px flex-1 bg-border"/>
      or
      <span className="h-px flex-1 bg-border"/>
    </div>);
}
