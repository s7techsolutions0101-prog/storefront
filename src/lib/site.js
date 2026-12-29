export const site = window.CONTENT.site;
const money = new Intl.NumberFormat(site.locale, { style: "currency", currency: site.currency, minimumFractionDigits: 0 });
export const formatPrice = (amount) => money.format(amount);
export const formatDate = (iso) => new Date(iso).toLocaleDateString(site.locale, { day: "numeric", month: "short", year: "numeric" });
