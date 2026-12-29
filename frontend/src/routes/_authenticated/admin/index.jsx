import { useQuery } from "@tanstack/react-query";
import { createFileRoute, Link } from "@tanstack/react-router";
import { Wallet, MessageSquare, Milk, Package, Users } from "lucide-react";
import { EmptyState, ErrorMessage, LoadingSpinner } from "@/components/common/States";
import { OrderStatusBadge } from "@/components/common/StatusBadge";
import { Button } from "@/components/ui/button";
import { api } from "@/lib/api";
import { formatDate, formatPrice } from "@/lib/site";
export const Route = createFileRoute("/_authenticated/admin/")({
    component: AdminOverview,
});
function toStats(value) {
    const source = (typeof value === "object" && value !== null ? value : {});
    const read = (key) => Number(source[key] ?? 0) || 0;
    return {
        total_products: read("total_products"),
        available_products: read("available_products"),
        out_of_stock_products: read("out_of_stock_products"),
        unavailable_products: read("unavailable_products"),
        total_customers: read("total_customers"),
        total_orders: read("total_orders"),
        pending_orders: read("pending_orders"),
        total_revenue: read("total_revenue"),
        new_messages: read("new_messages"),
    };
}
function DashboardCard({ icon, label, value, hint }) {
    return (<div className="rounded-2xl border border-border bg-card p-5 shadow-soft">
      <div className="flex items-center justify-between gap-3">
        <p className="text-sm text-muted-foreground">{label}</p>
        <span className="flex size-9 items-center justify-center rounded-full bg-accent text-primary [&_svg]:size-4">
          {icon}
        </span>
      </div>
      <p className="mt-3 font-display text-3xl font-semibold text-forest">{value}</p>
      {hint ? <p className="mt-1 text-xs text-muted-foreground">{hint}</p> : null}
    </div>);
}
function AdminOverview() {
    const stats = useQuery({
        queryKey: ["admin", "dashboard"],
        queryFn: async () => {
            const { data, error } = await api.rpc("admin_dashboard");
            if (error)
                throw error;
            return toStats(data);
        },
    });
    const recent = useQuery({
        queryKey: ["admin", "orders", "recent"],
        queryFn: async () => {
            const { data, error } = await api
                .from("orders")
                .select("id, order_number, status, total, created_at, delivery_name")
                .order("created_at", { ascending: false })
                .limit(6);
            if (error)
                throw error;
            return data;
        },
    });
    return (<div>
      <h1 className="text-3xl font-semibold text-forest">Overview</h1>
      <p className="mt-1 text-sm text-muted-foreground">How the shop is doing right now.</p>

      {stats.isPending ? (<LoadingSpinner />) : stats.isError ? (<div className="mt-6">
          <ErrorMessage action={<Button variant="outline" size="sm" onClick={() => void stats.refetch()}>
                Try again
              </Button>}>
            We couldn't load the numbers.
          </ErrorMessage>
        </div>) : (<>
          <div className="mt-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <DashboardCard icon={<Milk aria-hidden="true"/>} label="Total products" value={String(stats.data.total_products)}/>
            <DashboardCard icon={<Users aria-hidden="true"/>} label="Total customers" value={String(stats.data.total_customers)}/>
            <DashboardCard icon={<Package aria-hidden="true"/>} label="Total orders" value={String(stats.data.total_orders)} hint={`${stats.data.pending_orders} pending`}/>
            <DashboardCard icon={<Wallet aria-hidden="true"/>} label="Total revenue" value={formatPrice(stats.data.total_revenue)} hint="Excludes cancelled orders"/>
          </div>

          <div className="mt-8 grid gap-6 xl:grid-cols-[minmax(0,2fr)_minmax(0,1fr)]">
            <section className="rounded-2xl border border-border bg-card p-5 shadow-soft">
              <div className="flex items-center justify-between gap-3">
                <h2 className="text-xl font-semibold text-forest">Recent orders</h2>
                <Button asChild variant="link" size="sm">
                  <Link to="/admin/orders">View all</Link>
                </Button>
              </div>
              {recent.isPending ? (<LoadingSpinner />) : recent.isError ? (<ErrorMessage>We couldn't load recent orders.</ErrorMessage>) : recent.data.length === 0 ? (<div className="mt-4">
                  <EmptyState icon={<Package aria-hidden="true"/>} title="No orders yet">
                    New orders will show up here as customers place them.
                  </EmptyState>
                </div>) : (<ul className="mt-3 divide-y divide-border text-sm">
                  {recent.data.map((order) => (<li key={order.id} className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-3 py-3">
                      <span className="min-w-0">
                        <span className="block truncate font-medium text-foreground">
                          #{order.order_number} · {order.delivery_name}
                        </span>
                        <span className="text-muted-foreground">{formatDate(order.created_at)}</span>
                      </span>
                      <span className="flex items-center gap-3">
                        <span className="font-medium">{formatPrice(Number(order.total))}</span>
                        <OrderStatusBadge status={order.status}/>
                      </span>
                    </li>))}
                </ul>)}
            </section>

            <div className="space-y-6">
              <section className="rounded-2xl border border-border bg-card p-5 shadow-soft">
                <h2 className="text-xl font-semibold text-forest">Product availability</h2>
                <dl className="mt-4 space-y-3 text-sm">
                  {[
                { label: "In stock", value: stats.data.available_products, tone: "bg-success" },
                { label: "Out of stock", value: stats.data.out_of_stock_products, tone: "bg-earth" },
                { label: "Marked unavailable", value: stats.data.unavailable_products, tone: "bg-muted-foreground" },
            ].map((row) => (<div key={row.label}>
                      <div className="flex justify-between">
                        <dt className="text-muted-foreground">{row.label}</dt>
                        <dd className="font-medium">{row.value}</dd>
                      </div>
                      <div className="mt-1.5 h-2 overflow-hidden rounded-full bg-muted">
                        <div className={`h-full rounded-full ${row.tone}`} style={{ width: `${stats.data.total_products ? (row.value / stats.data.total_products) * 100 : 0}%` }}/>
                      </div>
                    </div>))}
                </dl>
              </section>
              <section className="rounded-2xl border border-border bg-card p-5 shadow-soft">
                <div className="flex items-center gap-3">
                  <MessageSquare className="size-5 text-earth" aria-hidden="true"/>
                  <h2 className="text-xl font-semibold text-forest">Messages</h2>
                </div>
                <p className="mt-2 text-sm text-muted-foreground">
                  {stats.data.new_messages === 0
                ? "No new messages."
                : `${stats.data.new_messages} new ${stats.data.new_messages === 1 ? "message" : "messages"} waiting.`}
                </p>
                <Button asChild variant="outline" size="sm" className="mt-4">
                  <Link to="/admin/messages">Open messages</Link>
                </Button>
              </section>
            </div>
          </div>
        </>)}
    </div>);
}
