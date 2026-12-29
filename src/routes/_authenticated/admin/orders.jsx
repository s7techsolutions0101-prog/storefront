import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { createFileRoute } from "@tanstack/react-router";
import { Package } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { EmptyState, ErrorMessage, LoadingSpinner } from "@/components/common/States";
import { OrderStatusBadge } from "@/components/common/StatusBadge";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { api } from "@/lib/api";
import { orderStatuses, orderStatusLabel, paymentLabel } from "@/lib/orders";
import { formatDate, formatPrice } from "@/lib/site";
import { cn } from "@/lib/utils";
export const Route = createFileRoute("/_authenticated/admin/orders")({
    component: AdminOrders,
});
const filters = [
    { id: "all", label: "All" },
    { id: "open", label: "Pending & in progress" },
    { id: "done", label: "Completed" },
    { id: "cancelled", label: "Cancelled" },
];
function matches(filter, status) {
    if (filter === "open")
        return status === "pending" || status === "confirmed" || status === "out_for_delivery";
    if (filter === "done")
        return status === "delivered";
    if (filter === "cancelled")
        return status === "cancelled";
    return true;
}
function AdminOrders() {
    const queryClient = useQueryClient();
    const [filter, setFilter] = useState("all");
    const [openId, setOpenId] = useState(null);
    const orders = useQuery({
        queryKey: ["admin", "orders", "all"],
        queryFn: async () => {
            const { data, error } = await api
                .from("orders")
                .select("id, order_number, status, total, payment_method, payment_status, created_at, delivery_name, delivery_phone, delivery_address, delivery_city, delivery_state, delivery_postal_code, notes, order_items(id, product_name, unit, unit_price, quantity, line_total)")
                .order("created_at", { ascending: false })
                .limit(500);
            if (error)
                throw error;
            return data;
        },
    });
    const updateStatus = useMutation({
        mutationFn: async ({ id, status }) => {
            const { error } = await api.from("orders").update({ status }).eq("id", id);
            if (error)
                throw error;
        },
        onSuccess: async () => {
            await queryClient.invalidateQueries({ queryKey: ["admin"] });
            toast.success("Order status updated.");
        },
        onError: () => toast.error("We couldn't update the order."),
    });
    const visible = (orders.data ?? []).filter((order) => matches(filter, order.status));
    const open = orders.data?.find((order) => order.id === openId);
    function StatusSelect({ id, status }) {
        return (<Select value={status} onValueChange={(value) => updateStatus.mutate({ id, status: value })}>
        <SelectTrigger className="h-9 w-44 bg-background" aria-label="Order status">
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          {orderStatuses.map((value) => (<SelectItem key={value} value={value}>{orderStatusLabel[value]}</SelectItem>))}
        </SelectContent>
      </Select>);
    }
    return (<div>
      <h1 className="text-3xl font-semibold text-forest">Orders</h1>
      <p className="mt-1 text-sm text-muted-foreground">View orders and update their delivery status.</p>

      <div role="group" aria-label="Filter orders" className="mt-6 flex flex-wrap gap-2">
        {filters.map((item) => (<button key={item.id} type="button" aria-pressed={filter === item.id} onClick={() => setFilter(item.id)} className={cn("cursor-pointer rounded-full border px-4 py-2 text-sm font-medium transition-colors", filter === item.id ? "border-primary bg-primary text-primary-foreground" : "border-border bg-card hover:bg-accent")}>
            {item.label}
          </button>))}
      </div>

      <div className="mt-5">
        {orders.isPending ? (<LoadingSpinner />) : orders.isError ? (<ErrorMessage action={<Button variant="outline" size="sm" onClick={() => void orders.refetch()}>Try again</Button>}>
            We couldn't load the orders.
          </ErrorMessage>) : visible.length === 0 ? (<EmptyState icon={<Package aria-hidden="true"/>} title="No orders here">
            {filter === "all" ? "Orders will appear here once customers place them." : "No orders match this filter."}
          </EmptyState>) : (<div className="overflow-x-auto rounded-2xl border border-border bg-card shadow-soft">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Order</TableHead>
                  <TableHead>Customer</TableHead>
                  <TableHead>Date</TableHead>
                  <TableHead className="text-right">Total</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead className="text-right">Details</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {visible.map((order) => (<TableRow key={order.id}>
                    <TableCell className="font-medium">#{order.order_number}</TableCell>
                    <TableCell>
                      <span className="block">{order.delivery_name}</span>
                      <span className="text-xs text-muted-foreground">{order.delivery_phone}</span>
                    </TableCell>
                    <TableCell className="whitespace-nowrap">{formatDate(order.created_at)}</TableCell>
                    <TableCell className="text-right font-medium">{formatPrice(Number(order.total))}</TableCell>
                    <TableCell><StatusSelect id={order.id} status={order.status}/></TableCell>
                    <TableCell className="text-right">
                      <Button variant="outline" size="sm" onClick={() => setOpenId(order.id)}>View</Button>
                    </TableCell>
                  </TableRow>))}
              </TableBody>
            </Table>
          </div>)}
      </div>

      <Dialog open={!!open} onOpenChange={(value) => !value && setOpenId(null)}>
        <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-xl">
          {open ? (<>
              <DialogHeader>
                <DialogTitle className="flex items-center gap-3">
                  Order #{open.order_number} <OrderStatusBadge status={open.status}/>
                </DialogTitle>
                <DialogDescription>Placed {formatDate(open.created_at)}</DialogDescription>
              </DialogHeader>
              <dl className="grid gap-3 text-sm sm:grid-cols-2">
                <div>
                  <dt className="text-muted-foreground">Customer</dt>
                  <dd className="font-medium">{open.delivery_name}</dd>
                  <dd>{open.delivery_phone}</dd>
                </div>
                <div>
                  <dt className="text-muted-foreground">Delivery address</dt>
                  <dd>
                    {open.delivery_address}, {open.delivery_city}
                    {open.delivery_state ? `, ${open.delivery_state}` : ""} {open.delivery_postal_code}
                  </dd>
                </div>
                <div>
                  <dt className="text-muted-foreground">Payment</dt>
                  <dd>{paymentLabel(open.payment_method, open.payment_status)}</dd>
                </div>
                {open.notes ? (<div className="sm:col-span-2">
                    <dt className="text-muted-foreground">Notes</dt>
                    <dd>{open.notes}</dd>
                  </div>) : null}
              </dl>
              <ul className="divide-y divide-border border-y border-border text-sm">
                {open.order_items.map((item) => (<li key={item.id} className="grid grid-cols-[minmax(0,1fr)_auto] gap-3 py-2.5">
                    <span>
                      {item.product_name}
                      <span className="text-muted-foreground"> · {item.unit} · {item.quantity} × {formatPrice(Number(item.unit_price))}</span>
                    </span>
                    <span className="font-medium">{formatPrice(Number(item.line_total))}</span>
                  </li>))}
              </ul>
              <div className="flex flex-wrap items-center justify-between gap-3">
                <StatusSelect id={open.id} status={open.status}/>
                <p className="text-lg font-semibold text-forest">Total {formatPrice(Number(open.total))}</p>
              </div>
            </>) : null}
        </DialogContent>
      </Dialog>
    </div>);
}
