import { AlertCircle, Loader2 } from "lucide-react";
import { cn } from "@/lib/utils";
export function LoadingSpinner({ label = "Loading…", className }) {
    return (<div role="status" className={cn("flex items-center justify-center gap-3 py-16 text-muted-foreground", className)}>
      <Loader2 className="size-5 animate-spin" aria-hidden="true"/>
      <span className="text-sm">{label}</span>
    </div>);
}
export function ErrorMessage({ children, action }) {
    return (<div role="alert" className="flex flex-col items-start gap-3 rounded-xl border border-destructive/30 bg-destructive/5 p-4 text-sm text-destructive sm:flex-row sm:items-center">
      <AlertCircle className="size-5 shrink-0" aria-hidden="true"/>
      <div className="min-w-0 flex-1">{children}</div>
      {action}
    </div>);
}
export function EmptyState({ icon, title, children, action, }) {
    return (<div className="flex flex-col items-center rounded-2xl border border-dashed border-border bg-card px-6 py-14 text-center">
      {icon ? (<div className="mb-4 flex size-12 items-center justify-center rounded-full bg-accent text-accent-foreground [&_svg]:size-6">
          {icon}
        </div>) : null}
      <h3 className="text-xl font-semibold text-forest">{title}</h3>
      {children ? <p className="mt-2 max-w-md text-sm text-muted-foreground">{children}</p> : null}
      {action ? <div className="mt-6">{action}</div> : null}
    </div>);
}
