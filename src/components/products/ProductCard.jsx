import { Link } from "@tanstack/react-router";
import { ShoppingBasket } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { useCart } from "@/hooks/use-cart";
import { availabilityLabel, availabilityOf, canOrder } from "@/lib/catalog";
import { formatPrice } from "@/lib/site";
import { cn } from "@/lib/utils";
export function AvailabilityBadge({ product, className }) {
    const state = availabilityOf(product);
    return (<span className={cn("inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-medium", state === "in_stock" && "bg-accent text-accent-foreground", state === "low_stock" && "bg-wheat/40 text-earth", (state === "out_of_stock" || state === "unavailable") && "bg-muted text-muted-foreground", className)}>
      <span aria-hidden="true" className={cn("size-1.5 rounded-full", state === "in_stock" && "bg-success", state === "low_stock" && "bg-earth", (state === "out_of_stock" || state === "unavailable") && "bg-muted-foreground")}/>
      {availabilityLabel[state]}
    </span>);
}
export function ProductCard({ product }) {
    const cart = useCart();
    const orderable = canOrder(product);
    return (<article className="group flex flex-col overflow-hidden rounded-2xl border border-border bg-card shadow-soft transition duration-300 hover:-translate-y-1 hover:shadow-lift">
      <Link to="/products/$id" params={{ id: product.id }} className="relative block aspect-[4/3] overflow-hidden bg-cream" aria-label={`View ${product.name}`}>
        <img src={product.imageUrl} alt={product.name} loading="lazy" width={800} height={600} className={cn("size-full object-cover transition duration-500 group-hover:scale-105", !orderable && "opacity-70 saturate-50")}/>
        <span className="absolute left-3 top-3 rounded-full bg-card/95 px-3 py-1 text-xs font-medium text-forest">
          {product.categoryName}
        </span>
      </Link>
      <div className="flex flex-1 flex-col p-5">
        <div className="grid grid-cols-[minmax(0,1fr)_auto] items-start gap-3">
          <h3 className="min-w-0 text-lg font-semibold text-forest">
            <Link to="/products/$id" params={{ id: product.id }} className="hover:text-primary">
              {product.name}
            </Link>
          </h3>
          <p className="shrink-0 text-right">
            <span className="block font-display text-xl font-semibold text-primary">
              {formatPrice(product.price)}
            </span>
            <span className="block text-xs text-muted-foreground">{product.unit}</span>
          </p>
        </div>
        <p className="mt-2 line-clamp-2 text-sm leading-relaxed text-muted-foreground">
          {product.description}
        </p>
        <div className="mt-auto flex flex-wrap items-center justify-between gap-3 pt-5">
          <AvailabilityBadge product={product}/>
          <Button size="sm" disabled={!orderable} onClick={() => {
            cart.add(product.id, 1, product.stock);
            toast.success(`${product.name} added to your basket`);
        }}>
            <ShoppingBasket aria-hidden="true"/>
            Add
          </Button>
        </div>
      </div>
    </article>);
}
export function ProductGrid({ products }) {
    return (<div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
      {products.map((product) => (<ProductCard key={product.id} product={product}/>))}
    </div>);
}
