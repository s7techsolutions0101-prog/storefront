import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { createFileRoute } from "@tanstack/react-router";
import { ImagePlus, Milk, Pencil, Plus, Trash2 } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { z } from "zod";
import { FormField } from "@/components/common/AuthShell";
import { EmptyState, ErrorMessage, LoadingSpinner } from "@/components/common/States";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, } from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Textarea } from "@/components/ui/textarea";
import { api } from "@/lib/api";
import { shrinkImage } from "@/lib/image";
import { formatPrice } from "@/lib/site";
export const Route = createFileRoute("/_authenticated/admin/products")({
    component: AdminProducts,
});
const TEN_YEARS_IN_SECONDS = 60 * 60 * 24 * 365 * 10;
const MAX_IMAGE_BYTES = 5 * 1024 * 1024;
const productSchema = z.object({
    name: z.string().trim().min(2, "Please enter a name").max(120),
    category_id: z.string().min(1, "Please choose a category"),
    description: z.string().trim().min(5, "Please add a short description").max(300),
    details: z.string().trim().max(2000),
    price: z.number({ message: "Enter a price" }).min(0, "Price can't be negative").max(1_000_000),
    unit: z.string().trim().min(1, "Enter the quantity or unit, such as 1 litre").max(60),
    stock_quantity: z.number({ message: "Enter the stock" }).int("Use a whole number").min(0).max(1_000_000),
});
const blank = {
    name: "",
    category_id: "",
    description: "",
    details: "",
    price: "",
    unit: "",
    stock_quantity: "0",
    is_available: true,
    is_featured: false,
    image_url: "",
    specifications: "",
};
/** "Fat: 4.5%" lines → { Fat: "4.5%" } */
function parseSpecifications(text) {
    const result = {};
    for (const line of text.split("\n")) {
        const index = line.indexOf(":");
        if (index < 1)
            continue;
        const label = line.slice(0, index).trim();
        const value = line.slice(index + 1).trim();
        if (label && value)
            result[label] = value;
    }
    return result;
}
function formatSpecifications(value) {
    if (typeof value !== "object" || value === null || Array.isArray(value))
        return "";
    return Object.entries(value)
        .map(([label, entry]) => `${label}: ${String(entry)}`)
        .join("\n");
}
function AdminProducts() {
    const queryClient = useQueryClient();
    const [editing, setEditing] = useState(null);
    const [values, setValues] = useState(blank);
    const [errors, setErrors] = useState({});
    const [uploading, setUploading] = useState(false);
    const [deleting, setDeleting] = useState(null);
    const [categoryOpen, setCategoryOpen] = useState(false);
    const [categoryName, setCategoryName] = useState("");
    const products = useQuery({
        queryKey: ["admin", "products"],
        queryFn: async () => {
            const { data, error } = await api
                .from("products")
                .select("id, category_id, name, description, details, price, unit, stock_quantity, is_available, is_featured, image_url, specifications, categories(name)")
                .order("name");
            if (error)
                throw error;
            return data;
        },
    });
    const categories = useQuery({
        queryKey: ["admin", "categories"],
        queryFn: async () => {
            const { data, error } = await api.from("categories").select("id, name").order("sort_order");
            if (error)
                throw error;
            return data;
        },
    });
    // The shop pages read the same products, so refresh those too.
    const refresh = async () => {
        await Promise.all([
            queryClient.invalidateQueries({ queryKey: ["admin"] }),
            queryClient.invalidateQueries({ queryKey: ["catalog"] }),
        ]);
    };
    const save = useMutation({
        mutationFn: async () => {
            const parsed = productSchema.safeParse({
                name: values.name,
                category_id: values.category_id,
                description: values.description,
                details: values.details,
                price: values.price.trim() === "" ? Number.NaN : Number(values.price),
                unit: values.unit,
                stock_quantity: values.stock_quantity.trim() === "" ? Number.NaN : Number(values.stock_quantity),
            });
            if (!parsed.success) {
                const next = {};
                for (const issue of parsed.error.issues) {
                    const key = String(issue.path[0]);
                    if (!next[key])
                        next[key] = issue.message;
                }
                setErrors(next);
                throw new Error("validation");
            }
            setErrors({});
            const row = {
                ...parsed.data,
                is_available: values.is_available,
                is_featured: values.is_featured,
                image_url: values.image_url,
                specifications: parseSpecifications(values.specifications),
            };
            const { error } = editing === "new"
                ? await api.from("products").insert(row)
                : await api.from("products").update(row).eq("id", editing ?? "");
            if (error)
                throw error;
        },
        onSuccess: async () => {
            await refresh();
            toast.success(editing === "new" ? "Product added." : "Product updated.");
            setEditing(null);
        },
        onError: (error) => {
            if (error.message !== "validation")
                toast.error("We couldn't save the product.");
        },
    });
    const toggleAvailable = useMutation({
        mutationFn: async ({ id, value }) => {
            const { error } = await api.from("products").update({ is_available: value }).eq("id", id);
            if (error)
                throw error;
        },
        onSuccess: refresh,
        onError: () => toast.error("We couldn't update availability."),
    });
    const remove = useMutation({
        mutationFn: async (id) => {
            const { error } = await api.from("products").delete().eq("id", id);
            if (error)
                throw error;
        },
        onSuccess: async () => {
            await refresh();
            toast.success("Product deleted.");
        },
        onError: () => toast.error("We couldn't delete the product."),
    });
    const addCategory = useMutation({
        mutationFn: async (name) => {
            const slug = name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
            const { data, error } = await api
                .from("categories")
                .insert({ name, slug, sort_order: (categories.data?.length ?? 0) + 1 })
                .select("id")
                .single();
            if (error)
                throw error;
            return data.id;
        },
        onSuccess: async (id) => {
            await refresh();
            setValues((current) => ({ ...current, category_id: id }));
            setCategoryName("");
            setCategoryOpen(false);
            toast.success("Category added.");
        },
        onError: () => toast.error("We couldn't add the category. It may already exist."),
    });
    function openNew() {
        setValues({ ...blank, category_id: categories.data?.[0]?.id ?? "" });
        setErrors({});
        setEditing("new");
    }
    function openEdit(id) {
        const product = products.data?.find((item) => item.id === id);
        if (!product)
            return;
        setValues({
            name: product.name,
            category_id: product.category_id,
            description: product.description,
            details: product.details,
            price: String(product.price),
            unit: product.unit,
            stock_quantity: String(product.stock_quantity),
            is_available: product.is_available,
            is_featured: product.is_featured,
            image_url: product.image_url,
            specifications: formatSpecifications(product.specifications),
        });
        setErrors({});
        setEditing(id);
    }
    async function handleImage(file) {
        if (!file)
            return;
        if (!file.type.startsWith("image/")) {
            toast.error("Please choose an image file.");
            return;
        }
        setUploading(true);
        // Large photos are made smaller first, so the shop pages stay quick however many products there are.
        const photo = await shrinkImage(file);
        if (photo.size > MAX_IMAGE_BYTES) {
            setUploading(false);
            toast.error("That image is larger than 5 MB. Please choose a smaller one.");
            return;
        }
        const extension = photo === file
            ? (file.name.split(".").pop() ?? "jpg").toLowerCase().replace(/[^a-z0-9]/g, "") || "jpg"
            : "webp";
        const path = `${crypto.randomUUID()}.${extension}`;
        const upload = await api.storage
            .from("product-images")
            .upload(path, photo, { contentType: photo.type, cacheControl: "31536000" });
        if (upload.error) {
            setUploading(false);
            toast.error("We couldn't upload the photo.");
            return;
        }
        const signed = await api.storage.from("product-images").createSignedUrl(path, TEN_YEARS_IN_SECONDS);
        setUploading(false);
        if (signed.error) {
            toast.error("The photo uploaded but couldn't be linked. Please try again.");
            return;
        }
        setValues((current) => ({ ...current, image_url: signed.data.signedUrl }));
    }
    function handleSubmit(event) {
        event.preventDefault();
        save.mutate();
    }
    function text(name) {
        return {
            id: `product-${name}`,
            value: values[name],
            onChange: (event) => setValues((current) => ({ ...current, [name]: event.target.value })),
            "aria-invalid": errors[name] ? true : undefined,
            className: "bg-background",
        };
    }
    return (<div>
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-3xl font-semibold text-forest">Products</h1>
          <p className="mt-1 text-sm text-muted-foreground">Add, edit and remove what the shop sells.</p>
        </div>
        <Button onClick={openNew} disabled={categories.isPending}>
          <Plus aria-hidden="true"/> Add product
        </Button>
      </div>

      <div className="mt-6">
        {products.isPending ? (<LoadingSpinner />) : products.isError ? (<ErrorMessage action={<Button variant="outline" size="sm" onClick={() => void products.refetch()}>Try again</Button>}>
            We couldn't load the products.
          </ErrorMessage>) : products.data.length === 0 ? (<EmptyState icon={<Milk aria-hidden="true"/>} title="No products yet" action={<Button onClick={openNew}>Add your first product</Button>}>
            Products you add will appear in the shop straight away.
          </EmptyState>) : (<div className="overflow-x-auto rounded-2xl border border-border bg-card shadow-soft">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Product</TableHead>
                  <TableHead>Category</TableHead>
                  <TableHead className="text-right">Price</TableHead>
                  <TableHead className="text-right">Stock</TableHead>
                  <TableHead>Available</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {products.data.map((product) => (<TableRow key={product.id}>
                    <TableCell>
                      <span className="flex items-center gap-3">
                        {product.image_url ? (<img src={product.image_url} alt="" width={96} height={96} loading="lazy" className="size-12 shrink-0 rounded-lg object-cover"/>) : (<span className="flex size-12 shrink-0 items-center justify-center rounded-lg bg-muted text-muted-foreground">
                            <Milk className="size-5" aria-hidden="true"/>
                          </span>)}
                        <span className="min-w-0">
                          <span className="block font-medium text-foreground">{product.name}</span>
                          <span className="text-xs text-muted-foreground">{product.unit}</span>
                        </span>
                      </span>
                    </TableCell>
                    <TableCell>{product.categories?.name ?? "—"}</TableCell>
                    <TableCell className="text-right font-medium">{formatPrice(Number(product.price))}</TableCell>
                    <TableCell className="text-right">
                      <span className={product.stock_quantity === 0 ? "font-medium text-destructive" : undefined}>
                        {product.stock_quantity}
                      </span>
                    </TableCell>
                    <TableCell>
                      <Switch checked={product.is_available} aria-label={`${product.name} available`} onCheckedChange={(value) => toggleAvailable.mutate({ id: product.id, value })}/>
                    </TableCell>
                    <TableCell className="text-right">
                      <span className="inline-flex gap-1">
                        <Button variant="ghost" size="icon" aria-label={`Edit ${product.name}`} onClick={() => openEdit(product.id)}>
                          <Pencil aria-hidden="true"/>
                        </Button>
                        <Button variant="ghost" size="icon" aria-label={`Delete ${product.name}`} className="text-destructive hover:text-destructive" onClick={() => setDeleting({ id: product.id, name: product.name })}>
                          <Trash2 aria-hidden="true"/>
                        </Button>
                      </span>
                    </TableCell>
                  </TableRow>))}
              </TableBody>
            </Table>
          </div>)}
      </div>

      <Dialog open={editing !== null} onOpenChange={(value) => !value && setEditing(null)}>
        <DialogContent className="max-h-[92vh] overflow-y-auto sm:max-w-2xl">
          <DialogHeader>
            <DialogTitle>{editing === "new" ? "Add product" : "Edit product"}</DialogTitle>
            <DialogDescription>Changes show in the shop as soon as you save.</DialogDescription>
          </DialogHeader>
          <form onSubmit={handleSubmit} noValidate className="grid items-start gap-5 sm:grid-cols-2">
            <div className="sm:col-span-2">
              <FormField id="product-name" label="Name" error={errors["name"]}>
                <Input {...text("name")}/>
              </FormField>
            </div>
            <div className="grid gap-2">
              <span id="product-category-label" className="text-sm font-medium">Category</span>
              <div className="flex gap-2">
                <Select value={values.category_id} onValueChange={(value) => setValues((current) => ({ ...current, category_id: value }))}>
                  <SelectTrigger aria-labelledby="product-category-label" className="bg-background">
                    <SelectValue placeholder="Choose a category"/>
                  </SelectTrigger>
                  <SelectContent>
                    {(categories.data ?? []).map((category) => (<SelectItem key={category.id} value={category.id}>{category.name}</SelectItem>))}
                  </SelectContent>
                </Select>
                <Button type="button" variant="outline" size="icon" aria-label="Add category" onClick={() => setCategoryOpen(true)}>
                  <Plus aria-hidden="true"/>
                </Button>
              </div>
              {errors["category_id"] ? <p role="alert" className="text-sm text-destructive">{errors["category_id"]}</p> : null}
            </div>
            <FormField id="product-unit" label="Quantity / unit" error={errors["unit"]}>
              <Input {...text("unit")} placeholder="1 litre, 250 g…"/>
            </FormField>
            <FormField id="product-price" label="Price" error={errors["price"]}>
              <Input {...text("price")} type="number" inputMode="decimal" min={0} step="0.01"/>
            </FormField>
            <FormField id="product-stock_quantity" label="Stock available" error={errors["stock_quantity"]}>
              <Input {...text("stock_quantity")} type="number" inputMode="numeric" min={0} step="1"/>
            </FormField>
            <div className="sm:col-span-2">
              <FormField id="product-description" label="Short description" error={errors["description"]}>
                <Textarea {...text("description")} rows={2}/>
              </FormField>
            </div>
            <div className="sm:col-span-2">
              <FormField id="product-details" label="Full description" error={errors["details"]}>
                <Textarea {...text("details")} rows={4}/>
              </FormField>
            </div>
            <div className="sm:col-span-2">
              <FormField id="product-specifications" label={<>Specifications <span className="font-normal text-muted-foreground">(one per line, like “Fat: 4.5%”)</span></>}>
                <Textarea {...text("specifications")} rows={4}/>
              </FormField>
            </div>
            <div className="grid gap-2 sm:col-span-2">
              <span className="text-sm font-medium">Photo</span>
              <div className="flex flex-wrap items-center gap-4">
                {values.image_url ? (<img src={values.image_url} alt="Current product photo" width={192} height={144} className="h-24 w-32 rounded-xl object-cover"/>) : (<span className="flex h-24 w-32 items-center justify-center rounded-xl bg-muted text-muted-foreground">
                    <ImagePlus className="size-6" aria-hidden="true"/>
                  </span>)}
                <div>
                  <label htmlFor="product-image" className="sr-only">Upload product photo</label>
                  <Input id="product-image" type="file" accept="image/*" disabled={uploading} onChange={(event) => void handleImage(event.target.files?.[0])} className="max-w-xs bg-background"/>
                  <p className="mt-1 text-xs text-muted-foreground">
                    {uploading ? "Uploading…" : "JPG, PNG or WebP. Large photos are made smaller automatically."}
                  </p>
                </div>
              </div>
            </div>
            <label className="flex items-center gap-3 text-sm">
              <Switch checked={values.is_available} onCheckedChange={(value) => setValues((current) => ({ ...current, is_available: value }))}/>
              Available to order
            </label>
            <label className="flex items-center gap-3 text-sm">
              <Switch checked={values.is_featured} onCheckedChange={(value) => setValues((current) => ({ ...current, is_featured: value }))}/>
              Feature on the home page
            </label>
            <DialogFooter className="sm:col-span-2">
              <Button type="button" variant="outline" onClick={() => setEditing(null)}>Cancel</Button>
              <Button type="submit" disabled={save.isPending || uploading}>
                {save.isPending ? "Saving…" : "Save product"}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      <Dialog open={categoryOpen} onOpenChange={setCategoryOpen}>
        <DialogContent className="sm:max-w-sm">
          <DialogHeader>
            <DialogTitle>Add category</DialogTitle>
            <DialogDescription>Categories group products in the shop.</DialogDescription>
          </DialogHeader>
          <form onSubmit={(event) => {
            event.preventDefault();
            const name = categoryName.trim();
            if (name.length < 2)
                return;
            addCategory.mutate(name);
        }} className="grid gap-4">
            <FormField id="category-name" label="Category name">
              <Input id="category-name" value={categoryName} maxLength={60} onChange={(event) => setCategoryName(event.target.value)} className="bg-background"/>
            </FormField>
            <DialogFooter>
              <Button type="submit" disabled={addCategory.isPending || categoryName.trim().length < 2}>
                {addCategory.isPending ? "Adding…" : "Add category"}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      <AlertDialog open={!!deleting} onOpenChange={(value) => !value && setDeleting(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete {deleting?.name}?</AlertDialogTitle>
            <AlertDialogDescription>
              It will disappear from the shop. Past orders keep their record of it.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={() => {
            if (deleting)
                remove.mutate(deleting.id);
            setDeleting(null);
        }}>
              Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>);
}
