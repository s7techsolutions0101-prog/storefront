import { Link } from "@tanstack/react-router";
import { LayoutDashboard, LogOut, Menu, Package, ShoppingBasket, User } from "lucide-react";
import { useState } from "react";
import { Logo } from "@/components/common/Logo";
import { Button } from "@/components/ui/button";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuLabel, DropdownMenuSeparator, DropdownMenuTrigger, } from "@/components/ui/dropdown-menu";
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { useAuth } from "@/hooks/use-auth";
import { useCart } from "@/hooks/use-cart";
const links = [
    { to: "/", label: "Home" },
    { to: "/about", label: "About" },
    { to: "/products", label: "Products" },
    { to: "/services", label: "Services" },
    { to: "/contact", label: "Contact" },
];
export function Navbar() {
    const { user, loading, isAdmin, signOut } = useAuth();
    const { count } = useCart();
    const [open, setOpen] = useState(false);
    return (<header className="sticky top-0 z-40 border-b border-border/70 bg-background/90 backdrop-blur-md">
      <div className="container-page flex h-16 items-center justify-between gap-4">
        <Logo />
        <nav aria-label="Main" className="hidden items-center gap-1 lg:flex">
          {links.map((link) => (<Link key={link.to} to={link.to} activeOptions={{ exact: link.to === "/" }} className="rounded-full px-4 py-2 text-sm font-medium text-foreground/75 transition-colors hover:bg-accent hover:text-accent-foreground" activeProps={{ className: "bg-accent text-accent-foreground" }}>
              {link.label}
            </Link>))}
        </nav>
        <div className="flex items-center gap-1.5">
          <Button asChild variant="ghost" size="icon" className="relative">
            <Link to="/cart" aria-label={`Basket, ${count} ${count === 1 ? "item" : "items"}`}>
              <ShoppingBasket aria-hidden="true"/>
              {count > 0 ? (<span className="absolute -right-0.5 -top-0.5 flex min-w-5 items-center justify-center rounded-full bg-earth px-1 text-[11px] font-semibold leading-5 text-primary-foreground">
                  {count}
                </span>) : null}
            </Link>
          </Button>
          {loading ? (<span className="hidden h-9 w-20 sm:block" aria-hidden="true"/>) : user ? (<DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="outline" size="icon" aria-label="Account menu">
                  <User aria-hidden="true"/>
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-56">
                <DropdownMenuLabel className="truncate font-normal text-muted-foreground">
                  {user.email}
                </DropdownMenuLabel>
                <DropdownMenuSeparator />
                <DropdownMenuItem asChild>
                  <Link to="/profile">
                    <User aria-hidden="true"/> My profile
                  </Link>
                </DropdownMenuItem>
                <DropdownMenuItem asChild>
                  <Link to="/orders">
                    <Package aria-hidden="true"/> My orders
                  </Link>
                </DropdownMenuItem>
                {isAdmin ? (<DropdownMenuItem asChild>
                    <Link to="/admin">
                      <LayoutDashboard aria-hidden="true"/> Admin dashboard
                    </Link>
                  </DropdownMenuItem>) : null}
                <DropdownMenuSeparator />
                <DropdownMenuItem onSelect={() => void signOut()}>
                  <LogOut aria-hidden="true"/> Sign out
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>) : (<Button asChild size="sm" className="hidden sm:inline-flex">
              <Link to="/login">Sign in</Link>
            </Button>)}
          <Sheet open={open} onOpenChange={setOpen}>
            <SheetTrigger asChild>
              <Button variant="ghost" size="icon" className="lg:hidden" aria-label="Open menu">
                <Menu aria-hidden="true"/>
              </Button>
            </SheetTrigger>
            <SheetContent side="right" className="w-72">
              <SheetHeader>
                <SheetTitle className="text-left">Menu</SheetTitle>
              </SheetHeader>
              <nav aria-label="Mobile" className="mt-2 flex flex-col gap-1 px-4">
                {links.map((link) => (<Link key={link.to} to={link.to} activeOptions={{ exact: link.to === "/" }} onClick={() => setOpen(false)} className="rounded-lg px-3 py-3 text-base font-medium text-foreground/80 hover:bg-accent" activeProps={{ className: "bg-accent text-accent-foreground" }}>
                    {link.label}
                  </Link>))}
                {!loading && !user ? (<Button asChild className="mt-4" onClick={() => setOpen(false)}>
                    <Link to="/login">Sign in</Link>
                  </Button>) : null}
              </nav>
            </SheetContent>
          </Sheet>
        </div>
      </div>
    </header>);
}
