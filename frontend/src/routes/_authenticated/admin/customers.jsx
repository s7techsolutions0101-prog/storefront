import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { createFileRoute } from "@tanstack/react-router";
import { ShieldCheck, Users } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { EmptyState, ErrorMessage, LoadingSpinner } from "@/components/common/States";
import { OrderStatusBadge } from "@/components/common/StatusBadge";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { api } from "@/lib/api";
import { formatDate, formatPrice } from "@/lib/site";
export const Route = createFileRoute("/_authenticated/admin/customers")({
    component: AdminCustomers,
});
function AdminCustomers() {
    const { userId } = Route.useRouteContext();
    const queryClient = useQueryClient();
    const [search, setSearch] = useState("");
    const [openId, setOpenId] = useState(null);
    const customers = useQuery({
        queryKey: ["admin", "customers"],
        queryFn: async () => {
            const [profiles, admins] = await Promise.all([
                api
                    .from("profiles")
                    .select("id, email, full_name, phone, address_line, city, state, postal_code, created_at")
                    .order("created_at", { ascending: false })
                    .limit(1000),
                api.from("user_roles").select("user_id").eq("role", "admin"),
            ]);
            if (profiles.error)
                throw profiles.error;
            if (admins.error)
                throw admins.error;
            const adminIds = new Set(admins.data.map((row) => row.user_id));
            return profiles.data.map((profile) => ({ ...profile, isAdmin: adminIds.has(profile.id) }));
        },
    });
    const open = customers.data?.find((customer) => customer.id === openId);
    const orders = useQuery({
        queryKey: ["admin", "customer-orders", openId],
        enabled: !!openId,
        queryFn: async () => {
            if (!openId)
                return [];
            const { data, error } = await api
                .from("orders")
                .select("id, order_number, status, total, created_at")
                .eq("user_id", openId)
                .order("created_at", { ascending: false });
            if (error)
                throw error;
            return data;
        },
    });
    const setAdmin = useMutation({
        mutationFn: async ({ id, makeAdmin }) => {
            const { error } = makeAdmin
                ? await api.from("user_roles").insert({ user_id: id, role: "admin" })
                : await api.from("user_roles").delete().eq("user_id", id).eq("role", "admin");
            if (error)
                throw error;
        },
        onSuccess: async (_data, variables) => {
            await queryClient.invalidateQueries({ queryKey: ["admin", "customers"] });
            toast.success(variables.makeAdmin ? "Admin access granted." : "Admin access removed.");
        },
        onError: () => toast.error("We couldn't change this account."),
    });
    const term = search.trim().toLowerCase();
    const visible = (customers.data ?? []).filter((customer) => !term ||
        customer.full_name.toLowerCase().includes(term) ||
        customer.email.toLowerCase().includes(term) ||
        customer.phone.includes(term));
    return (<div>
      <h1 className="text-3xl font-semibold text-forest">Customers</h1>
      <p className="mt-1 text-sm text-muted-foreground">Everyone who has registered an account.</p>
      <div className="mt-6 max-w-sm">
        <label htmlFor="customer-search" className="sr-only">Search customers</label>
        <Input id="customer-search" type="search" placeholder="Search by name, email or phone" value={search} onChange={(event) => setSearch(event.target.value)} className="h-10 bg-card"/>
      </div>
      <div className="mt-5">
        {customers.isPending ? (<LoadingSpinner />) : customers.isError ? (<ErrorMessage action={<Button variant="outline" size="sm" onClick={() => void customers.refetch()}>Try again</Button>}>
            We couldn't load the customers.
          </ErrorMessage>) : visible.length === 0 ? (<EmptyState icon={<Users aria-hidden="true"/>} title={term ? "No customers match" : "No customers yet"}>
            {term ? "Try a different search." : "Registered customers will appear here."}
          </EmptyState>) : (<div className="overflow-x-auto rounded-2xl border border-border bg-card shadow-soft">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Name</TableHead>
                  <TableHead>Email</TableHead>
                  <TableHead>Phone</TableHead>
                  <TableHead>Joined</TableHead>
                  <TableHead className="text-right">Details</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {visible.map((customer) => (<TableRow key={customer.id}>
                    <TableCell className="font-medium">
                      <span className="flex items-center gap-2">
                        {customer.full_name || "—"}
                        {customer.isAdmin ? (<span className="inline-flex items-center gap-1 rounded-full bg-wheat/45 px-2 py-0.5 text-xs font-medium text-earth">
                            <ShieldCheck className="size-3" aria-hidden="true"/> Admin
                          </span>) : null}
                      </span>
                    </TableCell>
                    <TableCell>{customer.email}</TableCell>
                    <TableCell>{customer.phone || "—"}</TableCell>
                    <TableCell className="whitespace-nowrap">{formatDate(customer.created_at)}</TableCell>
                    <TableCell className="text-right">
                      <Button variant="outline" size="sm" onClick={() => setOpenId(customer.id)}>View</Button>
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
                <DialogTitle>{open.full_name || open.email}</DialogTitle>
                <DialogDescription>Customer since {formatDate(open.created_at)}</DialogDescription>
              </DialogHeader>
              <dl className="grid gap-3 text-sm sm:grid-cols-2">
                <div>
                  <dt className="text-muted-foreground">Email</dt>
                  <dd className="break-all">{open.email}</dd>
                </div>
                <div>
                  <dt className="text-muted-foreground">Phone</dt>
                  <dd>{open.phone || "—"}</dd>
                </div>
                <div className="sm:col-span-2">
                  <dt className="text-muted-foreground">Address</dt>
                  <dd>
                    {[open.address_line, open.city, open.state, open.postal_code].filter(Boolean).join(", ") || "—"}
                  </dd>
                </div>
              </dl>
              <section>
                <h3 className="font-sans text-sm font-semibold text-foreground">Orders</h3>
                {orders.isPending ? (<LoadingSpinner className="py-6"/>) : orders.isError ? (<ErrorMessage>We couldn't load this customer's orders.</ErrorMessage>) : orders.data.length === 0 ? (<p className="mt-2 text-sm text-muted-foreground">No orders yet.</p>) : (<ul className="mt-2 divide-y divide-border border-y border-border text-sm">
                    {orders.data.map((order) => (<li key={order.id} className="flex flex-wrap items-center justify-between gap-3 py-2.5">
                        <span>
                          #{order.order_number} <span className="text-muted-foreground">· {formatDate(order.created_at)}</span>
                        </span>
                        <span className="flex items-center gap-3">
                          <span className="font-medium">{formatPrice(Number(order.total))}</span>
                          <OrderStatusBadge status={order.status}/>
                        </span>
                      </li>))}
                  </ul>)}
              </section>
              <section className="rounded-xl bg-muted p-4">
                <h3 className="font-sans text-sm font-semibold text-foreground">Admin access</h3>
                <p className="mt-1 text-sm text-muted-foreground">
                  {open.id === userId
                ? "This is your own account. Another admin would need to change your access."
                : open.isAdmin
                    ? "This person can manage products, orders, customers and messages."
                    : "Give this person access to the admin area."}
                </p>
                {open.id !== userId ? (<Button variant={open.isAdmin ? "destructive" : "outline"} size="sm" className="mt-3" disabled={setAdmin.isPending} onClick={() => setAdmin.mutate({ id: open.id, makeAdmin: !open.isAdmin })}>
                    {open.isAdmin ? "Remove admin access" : "Make admin"}
                  </Button>) : null}
              </section>
            </>) : null}
        </DialogContent>
      </Dialog>
    </div>);
}
