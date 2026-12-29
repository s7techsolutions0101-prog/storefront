import { Link } from "@tanstack/react-router";
import { site } from "@/lib/site";
import { cn } from "@/lib/utils";
export function LogoMark({ className }) {
    return (<svg viewBox="0 0 64 64" aria-hidden="true" className={cn("size-9", className)}>
      <rect width="64" height="64" rx="16" className="fill-primary"/>
      <path d="M32 12c8 10 14 17 14 25a14 14 0 0 1-28 0c0-8 6-15 14-25z" className="fill-primary-foreground"/>
      <text x="32" y="45" textAnchor="middle" fontFamily="Georgia,serif" fontWeight="700" fontSize="15" className="fill-primary">{site.name.slice(0, 2).toUpperCase()}</text>
    </svg>);
}
export function Logo({ className, tone = "dark" }) {
    return (<Link to="/" className={cn("inline-flex items-center gap-2.5", className)}>
      <LogoMark />
      <span className={cn("font-display text-xl font-semibold tracking-tight", tone === "light" ? "text-primary-foreground" : "text-forest")}>
        {site.name}
      </span>
    </Link>);
}
