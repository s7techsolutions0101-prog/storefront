// Talks to the Spring Boot backend, keeping the method names the pages use.
let refreshing;
const listeners = new Set();
const token = (k) => localStorage.getItem(k);
const clear = () => { localStorage.removeItem("access"); localStorage.removeItem("refresh"); };

async function http(path, { method = "GET", body, retry = true } = {}) {
  const form = body instanceof FormData;
  const headers = { ...(body && !form && { "Content-Type": "application/json" }), ...(token("access") && { Authorization: `Bearer ${token("access")}` }) };
  const res = await fetch("/api" + path, { method, headers, body: body && (form ? body : JSON.stringify(body)) });
  if (res.status === 401 && retry && token("refresh")) {
    refreshing ??= http("/auth/refresh", { method: "POST", body: { refreshToken: token("refresh") }, retry: false })
      .then(keep, clear).finally(() => (refreshing = null));
    await refreshing;
    return http(path, { method, body, retry: false });
  }
  const json = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(Object.values(json.errors ?? {})[0] ?? json.message ?? "Request failed");
  return json.data;
}
function keep(r) {
  localStorage.setItem("access", r.accessToken);
  localStorage.setItem("refresh", r.refreshToken);
}
const wrap = async (fn) => {
  try { return { data: await fn(), error: null }; } catch (error) { return { data: null, error }; }
};

const toUser = (u) => ({ id: String(u.id), email: u.email, roles: u.roles, app_metadata: { providers: [] } });
const me = async () => {
  if (!token("access")) return null;
  try { return toUser(await http("/auth/me")); } catch { return null; }
};
const signIn = (path, body) => wrap(async () => {
  const r = await http(path, { method: "POST", body, retry: false });
  keep(r);
  const session = { user: toUser(r.user) };
  listeners.forEach((cb) => cb("SIGNED_IN", session));
  return { session };
});
export async function signInWithGoogleCredential(credential) {
  const { error } = await signIn("/auth/google", { credential });
  if (error) throw error;
}

const profile = (u) => ({ id: String(u.id), email: u.email, full_name: u.fullName, phone: u.phone ?? "", address_line: u.address?.line1 ?? "",
  city: u.address?.city ?? "", state: u.address?.state ?? "", postal_code: u.address?.postalCode ?? "", created_at: u.createdAt });
const fallbackImage = (name) => window.CONTENT.products.find((p) => p.name === name)?.image_url ?? "/favicon.svg";
const product = (p) => ({ ...p, id: String(p.id), category_id: String(p.categoryId), categories: { name: p.categoryName }, stock_quantity: p.stockQuantity,
  is_available: p.available, is_featured: p.featured, image_url: p.imageUrl || fallbackImage(p.name), gallery: [], specifications: {} });
const order = (o) => ({ id: String(o.id), order_number: o.id, user_id: String(o.userId), status: o.status.toLowerCase(), total: o.total,
  payment_method: "cod", payment_status: "unpaid", created_at: o.createdAt, delivery_name: o.deliveryName, delivery_phone: o.deliveryPhone,
  delivery_address: o.deliveryAddress, delivery_city: o.deliveryCity, delivery_state: o.deliveryState, delivery_postal_code: o.deliveryPostalCode, notes: o.notes,
  order_items: o.items.map((i) => ({ id: i.id, product_name: i.productName, unit: i.unit, unit_price: i.unitPrice, quantity: i.quantity, line_total: i.lineTotal })) });
const productBody = (r) => ({ categoryId: Number(r.category_id), name: r.name, description: r.description, details: r.details, price: r.price, unit: r.unit,
  stockQuantity: r.stock_quantity, available: r.is_available, featured: r.is_featured, imageUrl: r.image_url });
const list = async (path) => (await http(path)).content;
const users = () => list("/users?size=500");

const tables = {
  products: {
    select: async () => (await list("/products?size=500")).map(product),
    insert: (v) => http("/products", { method: "POST", body: productBody(v) }),
    update: async (v, f) => http(`/products/${f.id}`, { method: "PUT", body: productBody({ ...product(await http(`/products/${f.id}`)), ...v }) }),
    delete: (f) => http(`/products/${f.id}`, { method: "DELETE" }),
  },
  categories: {
    select: async () => (await http("/categories")).map((c) => ({ ...c, id: String(c.id) })),
    insert: async (v) => { const c = await http("/categories", { method: "POST", body: { name: v.name } }); return { ...c, id: String(c.id) }; },
  },
  orders: { select: async () => (await list("/orders?size=500")).map(order),
    update: (v, f) => http(`/orders/${f.id}/status`, { method: "PUT", body: { status: v.status.toUpperCase() } }) },
  profiles: {
    select: async (f) => (f.id ? [profile(await http(`/users/${f.id}`))] : (await users()).map(profile)),
    update: async (v, f) => {
      const p = { ...profile(await http(`/users/${f.id}`)), ...v };
      const address = p.address_line && p.city && p.postal_code ? { line1: p.address_line, city: p.city, state: p.state, postalCode: p.postal_code } : null;
      return http(`/users/${f.id}`, { method: "PUT", body: { fullName: p.full_name, phone: p.phone, address } });
    },
  },
  user_roles: {
    select: async () => (await users()).filter((u) => u.roles.includes("ADMIN")).map((u) => ({ user_id: String(u.id), role: "admin" })),
    insert: (v) => http(`/users/${v.user_id}/admin`, { method: "PUT" }),
    delete: (f) => http(`/users/${f.user_id}/admin`, { method: "DELETE" }),
  },
  contact_messages: {
    select: async () => (await list("/contact?size=500")).map((m) => ({ ...m, id: String(m.id), status: m.status.toLowerCase(), created_at: m.createdAt })),
    insert: (v) => http("/contact", { method: "POST", body: v }),
    update: (v, f) => http(`/contact/${f.id}/status`, { method: "PUT", body: { status: v.status.toUpperCase() } }),
    delete: (f) => http(`/contact/${f.id}`, { method: "DELETE" }),
  },
};

function from(name) {
  let action = "select", payload, one = false, max, sort;
  const filters = {};
  const run = () => wrap(async () => {
    const t = tables[name];
    if (!t?.[action]) throw new Error("Not supported");
    if (action === "insert") return t.insert(payload);
    if (action === "update") return t.update(payload, filters);
    if (action === "delete") return t.delete(filters);
    let out = (await t.select(filters)).filter((r) => Object.entries(filters).every(([k, v]) => r[k] === v));
    if (sort) out.sort((a, b) => (a[sort[0]] > b[sort[0]] ? 1 : -1) * (sort[1] ? 1 : -1));
    if (max) out = out.slice(0, max);
    return one ? out[0] ?? null : out;
  });
  const q = {
    select: () => q,
    insert: (v) => ((action = "insert"), (payload = v), q),
    update: (v) => ((action = "update"), (payload = v), q),
    delete: () => ((action = "delete"), q),
    eq: (k, v) => ((filters[k] = v), q),
    order: (k, o) => ((sort = [k, o?.ascending !== false]), q),
    limit: (n) => ((max = n), q),
    single: () => ((one = true), q),
    maybeSingle: () => ((one = true), q),
    then: (done, reject) => run().then(done, reject),
  };
  return q;
}

const auth = {
  getSession: async () => { const user = await me(); return { data: { session: user && { user } } }; },
  getUser: async () => ({ data: { user: await me() } }),
  onAuthStateChange: (cb) => (listeners.add(cb), { data: { subscription: { unsubscribe: () => listeners.delete(cb) } } }),
  signInWithPassword: (body) => signIn("/auth/login", body),
  signUp: ({ email, password, options }) => signIn("/auth/register", { email, password, fullName: options.data.full_name }),
  signOut: async () => { clear(); listeners.forEach((cb) => cb("SIGNED_OUT", null)); },
  updateUser: async () => ({ error: new Error("Not available yet") }),
};

const rpc = (name, a) => wrap(async () => {
  if (name === "has_role") return !!(await me())?.roles.includes("ADMIN");
  if (name === "admin_dashboard") {
    const d = await http("/admin/dashboard");
    return { total_products: d.totalProducts, available_products: d.productsInStock, out_of_stock_products: d.productsOutOfStock,
      unavailable_products: d.productsUnavailable, total_customers: d.totalCustomers, total_orders: d.totalOrders,
      pending_orders: d.pendingOrders, total_revenue: d.totalRevenue, new_messages: d.newMessages };
  }
  return http("/orders", { method: "POST", body: { items: a.p_items.map((i) => ({ productId: Number(i.product_id), quantity: i.quantity })),
    deliveryName: a.p_name, deliveryPhone: a.p_phone, deliveryAddress: a.p_address, deliveryCity: a.p_city, deliveryState: a.p_state,
    deliveryPostalCode: a.p_postal_code, notes: a.p_notes } });
});

const uploaded = new Map();
const storage = { from: () => ({
  upload: (path, blob) => wrap(async () => {
    const form = new FormData();
    form.append("file", blob, path);
    uploaded.set(path, (await http("/images", { method: "POST", body: form })).url);
  }),
  createSignedUrl: (path) => wrap(async () => ({ signedUrl: uploaded.get(path) })),
}) };

export const api = { from, auth, rpc, storage };
