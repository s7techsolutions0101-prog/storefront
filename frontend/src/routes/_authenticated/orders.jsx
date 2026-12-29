import { useQuery } from "@tanstack/react-query";
import { createFileRoute, Link } from "@tanstack/react-router";
import { Package } from "lucide-react";
import { EmptyState, ErrorMessage, LoadingSpinner } from "@/components/common/States";
import { OrderStatusBadge } from "@/components/common/StatusBadge";
import { Button } from "@/components/ui/button";
import { api } from "@/lib/api";
import { formatDate, formatPrice, site } from "@/lib/site";
import { paymentLabel } from "@/lib/orders";
export const Route = createFileRoute("/_authenticated/orders")({
    head: () => ({
        meta: [
            { title: `My orders — ${site.name}` },
            { name: "description", content: "Your orders and their delivery status." },
            { name: "robots", content: "noindex" },
        ],
    }),
    component: OrdersPage,
});
function OrdersPage() {
    const { userId } = Route.useRouteContext();
    const orders = useQuery({
        queryKey: ["my-orders", userId],
        queryFn: async () => {
            const { data, error } = await api
                .from("orders")
                .select("id, order_number, status, total, payment_method, payment_status, created_at, delivery_address, delivery_city, delivery_postal_code, order_items(id, product_name, unit, unit_price, quantity, line_total)")
                .eq("user_id", userId)
                .order("created_at", { ascending: false });
            if (error)
                throw error;
            return data;
        },
    });
    return (<div className="container-page py-12 sm:py-16">
      <h1 className="text-4xl font-semibold text-forest">My orders</h1>
      <div className="mt-8">
        {orders.isPending ? (<LoadingSpinner label="Loading your orders…"/>) : orders.isError ? (<ErrorMessage action={<Button variant="outline" size="sm" onClick={() => void orders.refetch()}>
                Try again
              </Button>}>
            We couldn't load your orders.
          </ErrorMessage>) : orders.data.length === 0 ? (<EmptyState icon={<Package aria-hidden="true"/>} title="No orders yet" action={<Button asChild>
                <Link to="/products">Browse products</Link>
              </Button>}>
            When you place an order it will appear here with its delivery status.
          </EmptyState>) : (<ul className="space-y-5">
            {orders.data.map((order) => (<li key={order.id} className="rounded-3xl border border-border bg-card p-6 shadow-soft">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <h2 className="text-xl font-semibold text-forest">Order #{order.order_number}</h2>
                    <p className="text-sm text-muted-foreground">Placed {formatDate(order.created_at)}</p>
                  </div>
                  <OrderStatusBadge status={order.status}/>
                </div>
                <ul className="mt-5 divide-y divide-border border-y border-border text-sm">
                  {order.order_items.map((item) => (<li key={item.id} className="grid grid-cols-[minmax(0,1fr)_auto] gap-3 py-3">
                      <span className="min-w-0">
                        <span className="font-medium text-foreground">{item.product_name}</span>
                        <span className="text-muted-foreground">
                          {" "}
                          · {item.unit} · {item.quantity} × {formatPrice(Number(item.unit_price))}
                        </span>
                      </span>
                      <span className="font-medium">{formatPrice(Number(item.line_total))}</span>
                    </li>))}
                </ul>
                <div className="mt-4 flex flex-wrap items-end justify-between gap-3">
                  <p className="text-sm text-muted-foreground">
                    Delivering to {order.delivery_address}, {order.delivery_city} {order.delivery_postal_code}
                  </p>
                  <p className="text-right">
                    <span className="block text-lg font-semibold text-forest">Total {formatPrice(Number(order.total))}</span>
                    <span className="text-sm text-muted-foreground">{paymentLabel(order.payment_method, order.payment_status)}</span>
                  </p>
                </div>
              </li>))}
          </ul>)}
      </div>
    </div>);
}
