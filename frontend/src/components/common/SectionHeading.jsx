import { cn } from "@/lib/utils";
export function SectionHeading({ eyebrow, title, children, align = "center", className }) {
    return (<div className={cn("max-w-2xl", align === "center" && "mx-auto text-center", className)}>
      {eyebrow ? <p className="eyebrow">{eyebrow}</p> : null}
      <h2 className="mt-3 text-3xl font-semibold text-forest text-balance sm:text-4xl">{title}</h2>
      {children ? (<p className="mt-4 text-base leading-relaxed text-muted-foreground sm:text-lg">{children}</p>) : null}
    </div>);
}
