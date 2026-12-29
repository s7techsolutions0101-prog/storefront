import { useQuery } from "@tanstack/react-query";
import { createFileRoute, Link } from "@tanstack/react-router";
import { PageHero } from "@/components/common/PageHero";
import { ProductGrid } from "@/components/products/ProductCard";
import { Button } from "@/components/ui/button";
import { catalogQueryOptions } from "@/lib/catalog";

export const Route = createFileRoute("/")({ component: Home });

function Home() {
  const { data } = useQuery(catalogQueryOptions);
  const page = window.CONTENT.pages.home;
  return (
    <>
      <PageHero eyebrow={window.CONTENT.site.name} title={page.title} image={window.CONTENT.images["hero-pasture"]}>{page.text}</PageHero>
      <section className="container-page py-16">
        <h2 className="mb-8 text-3xl font-semibold text-forest">Featured products</h2>
        <ProductGrid products={(data?.products ?? []).filter((p) => p.isFeatured)} />
        <Button asChild className="mt-10"><Link to="/products">View all products</Link></Button>
      </section>
    </>
  );
}
