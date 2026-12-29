export const orderStatusLabel = {
    pending: "Pending",
    confirmed: "Confirmed",
    out_for_delivery: "Out for delivery",
    delivered: "Delivered",
    cancelled: "Cancelled",
};
export const orderStatuses = Object.keys(orderStatusLabel);
export const messageStatusLabel = {
    new: "New",
    in_progress: "In progress",
    resolved: "Resolved",
};
export const messageStatuses = Object.keys(messageStatusLabel);
/** How an order is paid, as shown to customers and admins. */
export function paymentLabel(method, status) {
    const how = method === "online" ? "Paid online" : "Cash on delivery";
    if (method === "online")
        return status === "paid" ? how : "Online payment · not paid yet";
    return status === "paid" ? `${how} · paid` : `${how} · not paid yet`;
}
/** Internal paths only, so a sign-in link can never send someone to another site. */
export function safeReturnPath(value) {
    return typeof value === "string" && value.startsWith("/") && !value.startsWith("//")
        ? value
        : undefined;
}
