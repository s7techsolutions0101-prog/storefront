import { Link } from "@tanstack/react-router";
import { Clock, Facebook, Instagram, Mail, MapPin, Phone, Youtube } from "lucide-react";
import { Logo } from "@/components/common/Logo";
import { site } from "@/lib/site";
const socialIcons = { Facebook, Instagram, YouTube: Youtube };
export function Footer() {
    return (<footer className="bg-forest text-primary-foreground/80">
      <div className="container-page grid gap-10 py-14 sm:grid-cols-2 lg:grid-cols-4">
        <div>
          <Logo tone="light"/>
          <p className="mt-4 max-w-xs text-sm leading-relaxed">{site.tagline}.</p>
          <ul className="mt-5 flex gap-2">
            {site.social.map((item) => {
            const Icon = socialIcons[item.label];
            return (<li key={item.label}>
                  <a href={item.href} target="_blank" rel="noreferrer" aria-label={item.label} className="flex size-10 items-center justify-center rounded-full border border-primary-foreground/20 transition-colors hover:bg-wheat hover:text-forest">
                    <Icon className="size-4" aria-hidden="true"/>
                  </a>
                </li>);
        })}
          </ul>
        </div>
        <div>
          <h2 className="font-sans text-sm font-semibold uppercase tracking-widest text-wheat">Explore</h2>
          <ul className="mt-4 space-y-2.5 text-sm">
            <li><Link to="/about" className="hover:text-primary-foreground">About us</Link></li>
            <li><Link to="/products" className="hover:text-primary-foreground">Products</Link></li>
            <li><Link to="/services" className="hover:text-primary-foreground">Services</Link></li>
            <li><Link to="/contact" className="hover:text-primary-foreground">Contact</Link></li>
          </ul>
        </div>
        <div>
          <h2 className="font-sans text-sm font-semibold uppercase tracking-widest text-wheat">Visit or call</h2>
          <ul className="mt-4 space-y-3 text-sm">
            <li className="flex gap-3"><MapPin className="mt-0.5 size-4 shrink-0" aria-hidden="true"/><span>{site.address}</span></li>
            <li className="flex gap-3"><Phone className="mt-0.5 size-4 shrink-0" aria-hidden="true"/><span>{site.phone}</span></li>
            <li className="flex gap-3"><Mail className="mt-0.5 size-4 shrink-0" aria-hidden="true"/><span className="break-all">{site.email}</span></li>
          </ul>
        </div>
        <div>
          <h2 className="font-sans text-sm font-semibold uppercase tracking-widest text-wheat">Working hours</h2>
          <ul className="mt-4 space-y-3 text-sm">
            {site.hours.map((entry) => (<li key={entry.days} className="flex gap-3">
                <Clock className="mt-0.5 size-4 shrink-0" aria-hidden="true"/>
                <span>
                  <span className="block text-primary-foreground">{entry.days}</span>
                  {entry.time}
                </span>
              </li>))}
          </ul>
        </div>
      </div>
      <div className="border-t border-primary-foreground/15">
        <p className="container-page py-5 text-xs">
          © {new Date().getFullYear()} {site.name}. All rights reserved.
        </p>
      </div>
    </footer>);
}
