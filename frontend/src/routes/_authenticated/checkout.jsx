import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { ShoppingBasket } from "lucide-react";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import { z } from "zod";
import { FormField } from "@/components/common/AuthShell";
import { EmptyState, ErrorMessage, LoadingSpinner } from "@/components/common/States";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { useCart } from "@/hooks/use-cart";
import { api } from "@/lib/api";
import { cartTotal, isLineOrderable } from "@/lib/cart";
import { catalogQueryOptions } from "@/lib/catalog";
import { formatPrice, site } from "@/lib/site";
export const Route = createFileRoute("/_authenticated/checkout")({
    head: () => ({
        meta: [
            { title: `Checkout — ${site.name}` },
            { name: "description", content: "Confirm your delivery details and place your order." },
            { name: "robots", content: "noindex" },
        ],
    }),
    component: CheckoutPage,
});
const schema = z.object({
    name: z.string().trim().min(2, "Please enter a name").max(100),
    phone: z
        .string()
        .trim()
        .min(7, "Please enter a phone number")
        .max(20, "Phone number is too long")
        .regex(/^[0-9+()\-\s]*$/, "Use digits, spaces and + ( ) - only"),
    address: z.string().trim().min(5, "Please enter the delivery address").max(300),
    city: z.string().trim().min(2, "Please enter a city or town").max(80),
    state: z.string().trim().max(80),
    postalCode: z.string().trim().min(3, "Please enter a PIN code").max(12),
    notes: z.string().trim().max(500, "Notes are too long"),
});
function CheckoutPage() {
    const { userId } = Route.useRouteContext();
    const cart = useCart();
    const navigate = useNavigate();
    const queryClient = useQueryClient();
    const catalog = useQuery(catalogQueryOptions);
    const [values, setValues] = useState({ name: "", phone: "", address: "", city: "", state: "", postalCode: "", notes: "" });
    const [errors, setErrors] = useState({});
    const [saveAddress, setSaveAddress] = useState(true);
    const profile = useQuery({
        queryKey: ["profile", userId],
        queryFn: async () => {
            const { data, error } = await api
                .from("profiles")
                .select("full_name, phone, address_line, city, state, postal_code")
                .eq("id", userId)
                .maybeSingle();
            if (error)
                throw error;
            return data;
        },
    });
    // Start from the saved address; the customer can change it for this order.
    useEffect(() => {
        const saved = profile.data;
        if (!saved)
            return;
        setValues((current) => ({
            ...current,
            name: current.name || saved.full_name,
            phone: current.phone || saved.phone,
            address: current.address || saved.address_line,
            city: current.city || saved.city,
            state: current.state || saved.state,
            postalCode: current.postalCode || saved.postal_code,
        }));
    }, [profile.data]);
    const placeOrder = useMutation({
        mutationFn: async (input) => {
            const { data, error } = await api.rpc("place_order", {
                p_items: cart.lines.map((line) => ({ product_id: line.productId, quantity: line.quantity })),
                p_name: input.name,
                p_phone: input.phone,
                p_address: input.address,
                p_city: input.city,
                p_state: input.state,
                p_postal_code: input.postalCode,
                p_notes: input.notes,
            });
            if (error)
                throw new Error(error.message);
            if (saveAddress) {
                await api
                    .from("profiles")
                    .update({
                    full_name: input.name,
                    phone: input.phone,
                    address_line: input.address,
                    city: input.city,
                    state: input.state,
                    postal_code: input.postalCode,
                })
                    .eq("id", userId);
            }
            return data;
        },
        onSuccess: async () => {
            cart.clear();
            await queryClient.invalidateQueries();
            toast.success("Thank you! Your order has been placed.");
            await navigate({ to: "/orders" });
        },
    });
    function handleSubmit(event) {
        event.preventDefault();
        const parsed = schema.safeParse(values);
        if (!parsed.success) {
            const next = {};
            for (const issue of parsed.error.issues) {
                const key = issue.path[0];
                if (!next[key])
                    next[key] = issue.message;
            }
            setErrors(next);
            return;
        }
        setErrors({});
        placeOrder.mutate(parsed.data);
    }
    function input(name) {
        return {
            id: `checkout-${name}`,
            value: values[name],
            onChange: (event) => setValues((current) => ({ ...current, [name]: event.target.value })),
            "aria-invalid": errors[name] ? true : undefined,
            className: "bg-background",
        };
    }
    if (!cart.ready || catalog.isPending)
        return <LoadingSpinner className="py-32"/>;
    if (catalog.isError) {
        return (<div className="container-page py-24">
        <ErrorMessage>We couldn't load your basket. Please refresh the page.</ErrorMessage>
      </div>);
    }
    const products = catalog.data.products;
    const byId = new Map(products.map((product) => [product.id, product]));
    const total = cartTotal(cart.lines, products);
    const blocked = cart.lines.some((line) => !isLineOrderable(line, byId.get(line.productId)));
    if (cart.lines.length === 0 && !placeOrder.isSuccess) {
        return (<div className="container-page py-16">
        <EmptyState icon={<ShoppingBasket aria-hidden="true"/>} title="Your basket is empty" action={<Button asChild>
              <Link to="/products">Browse products</Link>
            </Button>}>
          Add something to your basket before checking out.
        </EmptyState>
      </div>);
    }
    return (<div className="container-page py-12 sm:py-16">
      <h1 className="text-4xl font-semibold text-forest">Checkout</h1>
      <form onSubmit={handleSubmit} noValidate className="mt-8 grid gap-8 lg:grid-cols-[minmax(0,1fr)_24rem] lg:items-start">
        <section className="rounded-3xl border border-border bg-card p-6 shadow-soft sm:p-8">
          <h2 className="text-2xl font-semibold text-forest">Delivery details</h2>
          <div className="mt-6 grid gap-5 sm:grid-cols-2">
            <FormField id="checkout-name" label="Full name" error={errors.name}>
              <Input {...input("name")} autoComplete="name" className="h-11 bg-background"/>
            </FormField>
            <FormField id="checkout-phone" label="Phone" error={errors.phone}>
              <Input {...input("phone")} type="tel" autoComplete="tel" className="h-11 bg-background"/>
            </FormField>
            <div className="sm:col-span-2">
              <FormField id="checkout-address" label="Address" error={errors.address}>
                <Input {...input("address")} autoComplete="street-address" className="h-11 bg-background"/>
              </FormField>
            </div>
            <FormField id="checkout-city" label="City / town" error={errors.city}>
              <Input {...input("city")} autoComplete="address-level2" className="h-11 bg-background"/>
            </FormField>
            <FormField id="checkout-state" label="State" error={errors.state}>
              <Input {...input("state")} autoComplete="address-level1" className="h-11 bg-background"/>
            </FormField>
            <FormField id="checkout-postalCode" label="PIN code" error={errors.postalCode}>
              <Input {...input("postalCode")} autoComplete="postal-code" className="h-11 bg-background"/>
            </FormField>
            <div className="sm:col-span-2">
              <FormField id="checkout-notes" label={<>Delivery notes <span className="font-normal text-muted-foreground">(optional)</span></>} error={errors.notes}>
                <Textarea {...input("notes")} rows={3}/>
              </FormField>
            </div>
            <label className="flex items-center gap-3 text-sm sm:col-span-2">
              <Checkbox checked={saveAddress} onCheckedChange={(checked) => setSaveAddress(checked === true)}/>
              Save these details to my profile
            </label>
          </div>
        </section>

        <aside className="rounded-3xl border border-border bg-card p-6 shadow-soft">
          <h2 className="text-xl font-semibold text-forest">Your order</h2>
          <ul className="mt-5 space-y-3 text-sm">
            {cart.lines.map((line) => {
            const product = byId.get(line.productId);
            if (!product)
                return null;
            return (<li key={line.productId} className="grid grid-cols-[minmax(0,1fr)_auto] gap-3">
                  <span className="min-w-0">
                    <span className="block truncate font-medium text-foreground">{product.name}</span>
                    <span className="text-muted-foreground">
                      {line.quantity} × {formatPrice(product.price)}
                    </span>
                  </span>
                  <span className="font-medium">{formatPrice(product.price * line.quantity)}</span>
                </li>);
        })}
          </ul>
          <div className="mt-5 flex justify-between border-t border-border pt-4 text-lg font-semibold text-forest">
            <span>Total</span>
            <span>{formatPrice(total)}</span>
          </div>
          <fieldset className="mt-5 space-y-2 text-sm">
            <legend className="font-semibold text-forest">Payment</legend>
            <label className="flex items-start gap-3 rounded-2xl border border-primary bg-background p-3">
              <input type="radio" name="payment" value="cod" checked readOnly className="mt-1 accent-primary"/>
              <span>
                <span className="block font-medium text-foreground">Cash on delivery</span>
                <span className="text-muted-foreground">Pay when your order is delivered.</span>
              </span>
            </label>
            <label className="flex items-start gap-3 rounded-2xl border border-border p-3 opacity-60">
              <input type="radio" name="payment" value="online" disabled className="mt-1"/>
              <span>
                <span className="block font-medium text-foreground">Pay online (UPI, card, net banking)</span>
                <span className="text-muted-foreground">Online payment is not set up yet.</span>
              </span>
            </label>
          </fieldset>
          {blocked ? (<div className="mt-4">
              <ErrorMessage>
                Some items are no longer available.{" "}
                <Link to="/cart" className="font-medium underline">Review your basket</Link>
              </ErrorMessage>
            </div>) : null}
          {placeOrder.isError ? (<div className="mt-4">
              <ErrorMessage>{placeOrder.error.message}</ErrorMessage>
            </div>) : null}
          <Button type="submit" size="lg" className="mt-5 w-full" disabled={blocked || placeOrder.isPending}>
            {placeOrder.isPending ? "Placing order…" : "Place order"}
          </Button>
        </aside>
      </form>
    </div>);
}
