import { useSuspenseQuery } from "@tanstack/react-query";
import { createFileRoute, Link, notFound, useRouter, } from "@tanstack/react-router";
import { ChevronRight, Minus, Plus, ShoppingBasket } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { EmptyState, ErrorMessage } from "@/components/common/States";
import { AvailabilityBadge, ProductCard } from "@/components/products/ProductCard";
import { Button } from "@/components/ui/button";
import { useCart } from "@/hooks/use-cart";
import { canOrder, productQueryOptions } from "@/lib/catalog";
import { MAX_PER_LINE } from "@/lib/cart";
import { formatPrice, site } from "@/lib/site";
import { cn } from "@/lib/utils";
const UUID = /.+/;
export const Route = createFileRoute("/products/$id")({
    loader: ({ context, params }) => {
        if (!UUID.test(params.id))
            throw notFound();
        return context.queryClient.ensureQueryData(productQueryOptions(params.id));
    },
    head: ({ loaderData }) => {
        if (!loaderData) {
            return { meta: [{ title: `Product — ${site.name}` }, { name: "robots", content: "noindex" }] };
        }
        const title = `${loaderData.product.name} — ${site.name}`;
        return {
            meta: [
                { title },
                { name: "description", content: loaderData.product.description },
                { property: "og:title", content: title },
                { property: "og:description", content: loaderData.product.description },
                { property: "og:type", content: "product" },
                { name: "twitter:card", content: "summary_large_image" },
            ],
        };
    },
    component: ProductPage,
    errorComponent: ProductError,
    notFoundComponent: ProductNotFound,
});
function ProductNotFound() {
    return (<div className="container-page py-24">
      <EmptyState title="We couldn't find that product" action={<Button asChild>
            <Link to="/products">Back to products</Link>
          </Button>}>
        It may have been removed, or the link may be wrong.
      </EmptyState>
    </div>);
}
function ProductError({ error, reset }) {
    const router = useRouter();
    console.error(error);
    return (<div className="container-page py-24">
      <ErrorMessage action={<Button variant="outline" size="sm" onClick={() => {
                void router.invalidate();
                reset();
            }}>
            Try again
          </Button>}>
        We couldn't load this product just now.
      </ErrorMessage>
    </div>);
}
function ProductPage() {
    const { id } = Route.useParams();
    const { data } = useSuspenseQuery(productQueryOptions(id));
    const { product, related } = data;
    const cart = useCart();
    const images = [product.imageUrl, ...product.gallery].filter(Boolean);
    const [selected, setSelected] = useState(0);
    const [quantity, setQuantity] = useState(1);
    const orderable = canOrder(product);
    const max = Math.min(product.stock, MAX_PER_LINE);
    const mainImage = images[selected] ?? images[0];
    const specs = Object.entries(product.specifications);
    return (<div className="container-page py-10 sm:py-14">
      <nav aria-label="Breadcrumb" className="flex flex-wrap items-center gap-1.5 text-sm text-muted-foreground">
        <Link to="/" className="hover:text-primary">Home</Link>
        <ChevronRight className="size-4" aria-hidden="true"/>
        <Link to="/products" className="hover:text-primary">Products</Link>
        <ChevronRight className="size-4" aria-hidden="true"/>
        <span className="text-foreground">{product.name}</span>
      </nav>

      <div className="mt-8 grid gap-10 lg:grid-cols-2 lg:gap-14">
        <div>
          <div className="aspect-[4/3] overflow-hidden rounded-3xl bg-cream shadow-soft">
            {mainImage ? (<img src={mainImage} alt={product.name} fetchPriority="high" width={1000} height={750} className="size-full object-cover"/>) : null}
          </div>
          {images.length > 1 ? (<ul className="mt-4 flex gap-3" aria-label="Product photos">
              {images.map((image, index) => (<li key={image}>
                  <button type="button" onClick={() => setSelected(index)} aria-label={`Show photo ${index + 1}`} aria-pressed={index === selected} className={cn("block size-20 cursor-pointer overflow-hidden rounded-xl border-2 transition", index === selected ? "border-primary" : "border-transparent opacity-70 hover:opacity-100")}>
                    <img src={image} alt="" width={160} height={160} loading="lazy" className="size-full object-cover"/>
                  </button>
                </li>))}
            </ul>) : null}
        </div>

        <div>
          <p className="eyebrow">{product.categoryName}</p>
          <h1 className="mt-3 text-4xl font-semibold text-forest text-balance sm:text-5xl">{product.name}</h1>
          <p className="mt-5 flex items-baseline gap-3">
            <span className="font-display text-4xl font-semibold text-primary">{formatPrice(product.price)}</span>
            <span className="text-muted-foreground">per {product.unit}</span>
          </p>
          <div className="mt-4 flex flex-wrap items-center gap-3">
            <AvailabilityBadge product={product}/>
            {orderable ? (<span className="text-sm text-muted-foreground">{product.stock} available</span>) : null}
          </div>
          <p className="mt-6 text-lg leading-relaxed text-foreground">{product.description}</p>
          {product.details ? (<p className="mt-4 leading-relaxed text-muted-foreground">{product.details}</p>) : null}

          <div className="mt-8 flex flex-wrap items-center gap-4">
            <div className="inline-flex items-center rounded-full border border-input bg-card">
              <Button variant="ghost" size="icon" aria-label="Decrease quantity" disabled={!orderable || quantity <= 1} onClick={() => setQuantity((value) => Math.max(1, value - 1))}>
                <Minus aria-hidden="true"/>
              </Button>
              <span className="w-10 text-center font-medium" aria-live="polite" aria-label={`Quantity ${quantity}`}>
                {quantity}
              </span>
              <Button variant="ghost" size="icon" aria-label="Increase quantity" disabled={!orderable || quantity >= max} onClick={() => setQuantity((value) => Math.min(max, value + 1))}>
                <Plus aria-hidden="true"/>
              </Button>
            </div>
            <Button size="lg" disabled={!orderable} onClick={() => {
            cart.add(product.id, quantity, product.stock);
            toast.success(`${quantity} × ${product.name} added to your basket`);
        }}>
              <ShoppingBasket aria-hidden="true"/>
              {orderable ? "Add to basket" : "Not available"}
            </Button>
          </div>

          {specs.length > 0 ? (<section className="mt-10">
              <h2 className="text-xl font-semibold text-forest">Specifications</h2>
              <dl className="mt-4 divide-y divide-border rounded-2xl border border-border bg-card">
                {specs.map(([label, value]) => (<div key={label} className="grid grid-cols-[minmax(0,2fr)_minmax(0,3fr)] gap-4 px-5 py-3 text-sm">
                    <dt className="text-muted-foreground">{label}</dt>
                    <dd className="font-medium text-foreground">{value}</dd>
                  </div>))}
              </dl>
            </section>) : null}
        </div>
      </div>

      {related.length > 0 ? (<section className="mt-20">
          <h2 className="text-3xl font-semibold text-forest">You may also like</h2>
          <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {related.map((item) => (<ProductCard key={item.id} product={item}/>))}
          </div>
        </section>) : null}
    </div>);
}
