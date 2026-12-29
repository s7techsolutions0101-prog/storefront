import { messageStatusLabel, orderStatusLabel } from "@/lib/orders";
import { cn } from "@/lib/utils";
const base = "inline-flex items-center whitespace-nowrap rounded-full px-2.5 py-1 text-xs font-medium";
export function OrderStatusBadge({ status }) {
    return (<span className={cn(base, status === "pending" && "bg-wheat/45 text-earth", status === "confirmed" && "bg-accent text-accent-foreground", status === "out_for_delivery" && "bg-secondary text-secondary-foreground ring-1 ring-border", status === "delivered" && "bg-primary text-primary-foreground", status === "cancelled" && "bg-destructive/10 text-destructive")}>
      {orderStatusLabel[status]}
    </span>);
}
export function MessageStatusBadge({ status }) {
    return (<span className={cn(base, status === "new" && "bg-wheat/45 text-earth", status === "in_progress" && "bg-accent text-accent-foreground", status === "resolved" && "bg-primary text-primary-foreground")}>
      {messageStatusLabel[status]}
    </span>);
}
