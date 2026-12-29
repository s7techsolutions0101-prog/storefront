import { queryOptions } from "@tanstack/react-query";
import { notFound } from "@tanstack/react-router";
import { api } from "./api";

const toProduct = (r) => ({ ...r, categoryId: r.category_id, categoryName: r.categories?.name ?? "", price: Number(r.price), stock: r.stock_quantity,
  isAvailable: r.is_available, isFeatured: r.is_featured, imageUrl: r.image_url, gallery: r.gallery ?? [], specifications: r.specifications ?? {} });
async function load() {
  const [p, c] = await Promise.all([api.from("products").order("name"), api.from("categories").order("sort_order")]);
  return { products: p.data.map(toProduct), categories: c.data };
}
export const availabilityOf = (p) => (!p.isAvailable ? "unavailable" : p.stock <= 0 ? "out_of_stock" : p.stock <= 10 ? "low_stock" : "in_stock");
export const availabilityLabel = { in_stock: "In stock", low_stock: "Only a few left", out_of_stock: "Out of stock", unavailable: "Currently unavailable" };
export const canOrder = (p) => p.isAvailable && p.stock > 0;
export const catalogQueryOptions = queryOptions({ queryKey: ["catalog"], queryFn: load });
export const productQueryOptions = (id) => queryOptions({
  queryKey: ["catalog", "product", id],
  queryFn: async () => {
    const { products } = await load();
    const product = products.find((p) => p.id === id);
    if (!product) throw notFound();
    return { product, related: products.filter((p) => p.categoryId === product.categoryId && p.id !== id).slice(0, 4) };
  },
});
