import { useQuery } from "@tanstack/react-query";
import { createFileRoute, Link } from "@tanstack/react-router";
import { Minus, Plus, ShoppingBasket, Trash2 } from "lucide-react";
import { EmptyState, ErrorMessage, LoadingSpinner } from "@/components/common/States";
import { Button } from "@/components/ui/button";
import { useCart } from "@/hooks/use-cart";
import { cartTotal, isLineOrderable, MAX_PER_LINE } from "@/lib/cart";
import { catalogQueryOptions } from "@/lib/catalog";
import { formatPrice, site } from "@/lib/site";
export const Route = createFileRoute("/cart")({
    head: () => ({
        meta: [
            { title: `Your basket — ${site.name}` },
            { name: "description", content: `Review the products in your ${site.name} basket.` },
            { name: "robots", content: "noindex" },
        ],
    }),
    component: CartPage,
});
function CartPage() {
    const cart = useCart();
    const catalog = useQuery(catalogQueryOptions);
    if (!cart.ready || catalog.isPending) {
        return <LoadingSpinner label="Loading your basket…" className="py-32"/>;
    }
    if (catalog.isError) {
        return (<div className="container-page py-24">
        <ErrorMessage action={<Button variant="outline" size="sm" onClick={() => void catalog.refetch()}>
              Try again
            </Button>}>
          We couldn't load your basket just now.
        </ErrorMessage>
      </div>);
    }
    const products = catalog.data.products;
    const byId = new Map(products.map((product) => [product.id, product]));
    const total = cartTotal(cart.lines, products);
    const orderableCount = cart.lines.filter((line) => isLineOrderable(line, byId.get(line.productId))).length;
    const blocked = cart.lines.length - orderableCount;
    return (<div className="container-page py-12 sm:py-16">
      <h1 className="text-4xl font-semibold text-forest">Your basket</h1>
      {cart.lines.length === 0 ? (<div className="mt-8">
          <EmptyState icon={<ShoppingBasket aria-hidden="true"/>} title="Your basket is empty" action={<Button asChild>
                <Link to="/products">Browse products</Link>
              </Button>}>
            Add some products and it will show up here.
          </EmptyState>
        </div>) : (<div className="mt-8 grid gap-8 lg:grid-cols-[minmax(0,1fr)_22rem] lg:items-start">
          <ul className="divide-y divide-border rounded-3xl border border-border bg-card shadow-soft">
            {cart.lines.map((line) => {
                const product = byId.get(line.productId);
                if (!product) {
                    return (<li key={line.productId} className="flex items-center justify-between gap-4 p-5">
                    <p className="text-sm text-muted-foreground">This product is no longer sold.</p>
                    <Button variant="outline" size="sm" onClick={() => cart.remove(line.productId)}>
                      Remove
                    </Button>
                  </li>);
                }
                const orderable = isLineOrderable(line, product);
                const max = Math.min(product.stock, MAX_PER_LINE);
                return (<li key={line.productId} className="grid grid-cols-[5rem_minmax(0,1fr)] gap-4 p-5 sm:grid-cols-[6rem_minmax(0,1fr)_auto] sm:items-center">
                  <img src={product.imageUrl} alt="" width={192} height={192} loading="lazy" className="size-20 rounded-xl object-cover sm:size-24"/>
                  <div className="min-w-0">
                    <Link to="/products/$id" params={{ id: product.id }} className="font-display text-lg font-semibold text-forest hover:text-primary">
                      {product.name}
                    </Link>
                    <p className="text-sm text-muted-foreground">
                      {formatPrice(product.price)} · {product.unit}
                    </p>
                    {!orderable ? (<p role="alert" className="mt-1 text-sm font-medium text-destructive">
                        {!product.isAvailable || product.stock === 0
                            ? "Not available right now — remove it to continue."
                            : `Only ${product.stock} left — please reduce the quantity.`}
                      </p>) : null}
                  </div>
                  <div className="col-span-2 flex items-center justify-between gap-4 sm:col-span-1 sm:justify-end">
                    <div className="inline-flex items-center rounded-full border border-input">
                      <Button variant="ghost" size="icon" aria-label={`Decrease quantity of ${product.name}`} onClick={() => cart.setLineQuantity(product.id, line.quantity - 1, Math.max(product.stock, line.quantity))}>
                        <Minus aria-hidden="true"/>
                      </Button>
                      <span className="w-8 text-center text-sm font-medium">{line.quantity}</span>
                      <Button variant="ghost" size="icon" aria-label={`Increase quantity of ${product.name}`} disabled={line.quantity >= max} onClick={() => cart.setLineQuantity(product.id, line.quantity + 1, product.stock)}>
                        <Plus aria-hidden="true"/>
                      </Button>
                    </div>
                    <p className="w-20 text-right font-semibold text-forest">
                      {formatPrice(product.price * line.quantity)}
                    </p>
                    <Button variant="ghost" size="icon" aria-label={`Remove ${product.name}`} onClick={() => cart.remove(product.id)}>
                      <Trash2 aria-hidden="true"/>
                    </Button>
                  </div>
                </li>);
            })}
          </ul>

          <aside className="rounded-3xl border border-border bg-card p-6 shadow-soft">
            <h2 className="text-xl font-semibold text-forest">Order summary</h2>
            <dl className="mt-5 space-y-3 text-sm">
              <div className="flex justify-between">
                <dt className="text-muted-foreground">Items</dt>
                <dd>{cart.count}</dd>
              </div>
              <div className="flex justify-between border-t border-border pt-3 text-base font-semibold text-forest">
                <dt>Total</dt>
                <dd>{formatPrice(total)}</dd>
              </div>
            </dl>
            {blocked > 0 ? (<p className="mt-4 text-sm text-destructive">
                Fix the highlighted {blocked === 1 ? "item" : "items"} before checking out.
              </p>) : null}
            {blocked > 0 ? (<Button size="lg" className="mt-5 w-full" disabled>
                Checkout
              </Button>) : (<Button asChild size="lg" className="mt-5 w-full">
                <Link to="/checkout">Checkout</Link>
              </Button>)}
            <Button asChild variant="link" className="mt-2 w-full">
              <Link to="/products">Continue shopping</Link>
            </Button>
          </aside>
        </div>)}
    </div>);
}
