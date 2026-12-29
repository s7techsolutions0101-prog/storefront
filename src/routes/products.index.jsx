import { useSuspenseQuery } from "@tanstack/react-query";
import { createFileRoute, useRouter } from "@tanstack/react-router";
import { Search, SearchX } from "lucide-react";
import { z } from "zod";
import { PageHero } from "@/components/common/PageHero";
import { EmptyState, ErrorMessage } from "@/components/common/States";
import { ProductGrid } from "@/components/products/ProductCard";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue, } from "@/components/ui/select";
import { catalogQueryOptions } from "@/lib/catalog";
import { site } from "@/lib/site";
import { cn } from "@/lib/utils";
const title = `Products — ${site.name}`;
const description = `Fresh milk, curd, butter, cream, cheese and dairy drinks from ${site.name}. Browse by category, search and sort by price.`;
const searchSchema = z.object({
    q: z.string().optional(),
    category: z.string().optional(),
    sort: z.string().optional(),
});
export const Route = createFileRoute("/products/")({
    validateSearch: searchSchema,
    loader: ({ context }) => context.queryClient.ensureQueryData(catalogQueryOptions),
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
    component: ProductsPage,
    errorComponent: ProductsError,
    notFoundComponent: () => <div className="container-page py-24">Page not found.</div>,
});
function ProductsError({ error, reset }) {
    const router = useRouter();
    console.error(error);
    return (<div className="container-page py-24">
      <ErrorMessage action={<Button variant="outline" size="sm" onClick={() => {
                void router.invalidate();
                reset();
            }}>
            Try again
          </Button>}>
        We couldn't load the products just now.
      </ErrorMessage>
    </div>);
}
const sortOptions = [
    { value: "name", label: "Name (A–Z)" },
    { value: "price-asc", label: "Price: low to high" },
    { value: "price-desc", label: "Price: high to low" },
];
function ProductsPage() {
    const { data } = useSuspenseQuery(catalogQueryOptions);
    const search = Route.useSearch();
    const navigate = Route.useNavigate();
    const query = (search.q ?? "").trim().toLowerCase();
    const activeCategory = data.categories.find((category) => category.slug === search.category);
    const sort = sortOptions.some((option) => option.value === search.sort) ? search.sort : "name";
    const visible = data.products
        .filter((product) => !activeCategory || product.categoryId === activeCategory.id)
        .filter((product) => !query ||
        product.name.toLowerCase().includes(query) ||
        product.description.toLowerCase().includes(query) ||
        product.categoryName.toLowerCase().includes(query))
        .sort((a, b) => {
        if (sort === "price-asc")
            return a.price - b.price;
        if (sort === "price-desc")
            return b.price - a.price;
        return a.name.localeCompare(b.name);
    });
    const hasFilters = !!query || !!activeCategory;
    return (<>
      <PageHero eyebrow="Our products" title="Shop our range">
        Browse, search and sort.
      </PageHero>

      <section className="container-page py-12 sm:py-16">
        <div className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_auto] lg:items-center">
          <div className="relative max-w-md">
            <Search className="pointer-events-none absolute left-4 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" aria-hidden="true"/>
            <label htmlFor="product-search" className="sr-only">Search products</label>
            <Input id="product-search" type="search" placeholder="Search products…" value={search.q ?? ""} onChange={(event) => {
            const value = event.target.value;
            void navigate({
                to: ".",
                search: (prev) => ({ ...prev, q: value || undefined }),
                replace: true,
            });
        }} className="h-11 rounded-full bg-card pl-11"/>
          </div>
          <div className="flex items-center gap-3">
            <span id="sort-label" className="text-sm text-muted-foreground">Sort by</span>
            <Select value={sort ?? "name"} onValueChange={(value) => void navigate({
            to: ".",
            search: (prev) => ({ ...prev, sort: value === "name" ? undefined : value }),
            replace: true,
        })}>
              <SelectTrigger aria-labelledby="sort-label" className="h-11 w-52 rounded-full bg-card px-4">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {sortOptions.map((option) => (<SelectItem key={option.value} value={option.value}>{option.label}</SelectItem>))}
              </SelectContent>
            </Select>
          </div>
        </div>

        <div role="group" aria-label="Filter by category" className="mt-6 flex flex-wrap gap-2">
          {[{ id: "all", name: "All products", slug: undefined }, ...data.categories].map((category) => {
            const active = category.slug === activeCategory?.slug;
            return (<button key={category.id} type="button" aria-pressed={active} onClick={() => void navigate({
                    to: ".",
                    search: (prev) => ({ ...prev, category: category.slug }),
                    replace: true,
                })} className={cn("cursor-pointer rounded-full border px-4 py-2 text-sm font-medium transition-colors", active
                    ? "border-primary bg-primary text-primary-foreground"
                    : "border-border bg-card text-foreground/80 hover:bg-accent")}>
                {category.name}
              </button>);
        })}
        </div>

        <p className="mt-8 text-sm text-muted-foreground" role="status">
          {visible.length} {visible.length === 1 ? "product" : "products"}
          {activeCategory ? ` in ${activeCategory.name}` : ""}
        </p>

        <div className="mt-5">
          {visible.length > 0 ? (<ProductGrid products={visible}/>) : (<EmptyState icon={<SearchX aria-hidden="true"/>} title={hasFilters ? "No products match your search" : "No products yet"} action={hasFilters ? (<Button variant="outline" onClick={() => void navigate({ to: ".", search: {}, replace: true })}>
                    Clear filters
                  </Button>) : undefined}>
              {hasFilters
                ? "Try a different word or choose another category."
                : "Please check back soon."}
            </EmptyState>)}
        </div>
      </section>
    </>);
}
