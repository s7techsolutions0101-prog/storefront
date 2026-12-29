// MOCK BACKEND. Data lives in this browser (localStorage). Replace this file to connect a real API.
const C = window.CONTENT;
const read = (k, d) => { try { return JSON.parse(localStorage.getItem("mock-" + k)) ?? d; } catch { return d; } };
const write = (k, v) => localStorage.setItem("mock-" + k, JSON.stringify(v));
const seed = { categories: C.categories, products: C.products };
const rows = (t) => read(t, seed[t] ?? []);
const now = () => new Date().toISOString();
const ok = (data) => ({ data, error: null });
const fail = (message) => ({ data: null, error: { message } });

function from(table) {
  let action = "select", payload, one = false, max, sort;
  const filters = [];
  const match = (r) => filters.every(([k, v]) => r[k] === v);
  const join = (r) => table === "products"
    ? { ...r, categories: rows("categories").find((c) => c.id === r.category_id) }
    : table === "orders" ? { ...r, order_items: r.order_items ?? [] } : r;
  function run() {
    let list = rows(table), out;
    if (action === "insert") {
      out = [{ id: crypto.randomUUID(), created_at: now(), status: "new", ...payload }];
      write(table, [...list, ...out]);
    } else if (action === "update") {
      write(table, list.map((r) => (match(r) ? { ...r, ...payload } : r)));
    } else if (action === "delete") {
      write(table, list.filter((r) => !match(r)));
    } else {
      out = list.filter(match).map(join);
      if (sort) out.sort((a, b) => (a[sort[0]] > b[sort[0]] ? 1 : -1) * (sort[1] ? 1 : -1));
      if (max) out = out.slice(0, max);
    }
    return ok(one ? out?.[0] ?? null : out ?? null);
  }
  const q = {
    select: () => q,
    insert: (v) => ((action = "insert"), (payload = v), q),
    update: (v) => ((action = "update"), (payload = v), q),
    delete: () => ((action = "delete"), q),
    eq: (k, v) => (filters.push([k, v]), q),
    order: (k, o) => ((sort = [k, o?.ascending !== false]), q),
    limit: (n) => ((max = n), q),
    single: () => ((one = true), q),
    maybeSingle: () => ((one = true), q),
    then: (done, reject) => Promise.resolve().then(run).then(done, reject),
  };
  return q;
}

const listeners = new Set();
const current = () => read("session", null);
function start(email, name, provider) {
  const id = provider + ":" + email;
  const isAdmin = (provider === "google" || import.meta.env.DEV) && C.auth.adminEmails.includes(email);
  const user = { id, email, app_metadata: { providers: [provider] } };
  if (!rows("profiles").some((p) => p.id === id))
    write("profiles", [...rows("profiles"), { id, email, full_name: name, phone: "", address_line: "", city: "", state: "", postal_code: "", created_at: now() }]);
  const roles = rows("user_roles").filter((r) => r.user_id !== id || r.role !== "admin");
  write("user_roles", isAdmin ? [...roles, { user_id: id, role: "admin" }] : roles);
  write("session", user);
  listeners.forEach((cb) => cb("SIGNED_IN", { user }));
  return user;
}
export function signInWithGoogleCredential(token) {
  const body = token.split(".")[1].replace(/-/g, "+").replace(/_/g, "/");
  const claims = JSON.parse(new TextDecoder().decode(Uint8Array.from(atob(body), (c) => c.charCodeAt(0))));
  // A real backend must verify the token signature; this mock only checks the audience and expiry.
  if (claims.aud !== C.auth.googleClientId || claims.exp * 1000 < Date.now() || !claims.email_verified) throw new Error("Invalid Google sign-in");
  return start(claims.email.toLowerCase(), claims.name, "google");
}
const hash = async (text) => Array.from(new Uint8Array(await crypto.subtle.digest("SHA-256", new TextEncoder().encode(text))), (b) => b.toString(16).padStart(2, "0")).join("");

const auth = {
  getSession: async () => ok({ session: current() && { user: current() } }),
  getUser: async () => ok({ user: current() }),
  onAuthStateChange: (cb) => (listeners.add(cb), ok({ subscription: { unsubscribe: () => listeners.delete(cb) } })),
  async signUp({ email, password, options }) {
    const e = email.toLowerCase();
    if (rows("accounts").some((a) => a.email === e)) return fail("User already registered");
    write("accounts", [...rows("accounts"), { email: e, hash: await hash(password) }]);
    return ok({ session: { user: start(e, options.data.full_name, "email") } });
  },
  async signInWithPassword({ email, password }) {
    const e = email.toLowerCase(), h = await hash(password);
    if (!rows("accounts").some((a) => a.email === e && a.hash === h)) return fail("Invalid login");
    return ok({ session: { user: start(e, "", "email") } });
  },
  async signOut() { localStorage.removeItem("mock-session"); listeners.forEach((cb) => cb("SIGNED_OUT", null)); return ok(null); },
  updateUser: async () => fail("Not available in the demo"),
};

async function rpc(name, a) {
  const me = current();
  if (name === "has_role") return ok(rows("user_roles").some((r) => r.user_id === a._user_id && r.role === a._role));
  if (name === "admin_dashboard") {
    const p = rows("products"), o = rows("orders");
    return ok({ total_products: p.length, available_products: p.filter((x) => x.is_available && x.stock_quantity > 0).length,
      out_of_stock_products: p.filter((x) => x.is_available && !x.stock_quantity).length, unavailable_products: p.filter((x) => !x.is_available).length,
      total_customers: rows("profiles").length, total_orders: o.length, pending_orders: o.filter((x) => x.status === "pending").length,
      total_revenue: o.filter((x) => x.status !== "cancelled").reduce((s, x) => s + x.total, 0), new_messages: rows("contact_messages").filter((x) => x.status === "new").length });
  }
  if (!me) return fail("Please sign in");
  const items = [];
  for (const line of a.p_items) {
    const x = rows("products").find((p) => p.id === line.product_id);
    if (!x || !x.is_available || x.stock_quantity < line.quantity) return fail("An item in your basket is no longer available");
    items.push({ id: crypto.randomUUID(), product_name: x.name, unit: x.unit, unit_price: x.price, quantity: line.quantity, line_total: x.price * line.quantity });
  }
  const id = crypto.randomUUID(), list = rows("orders");
  write("orders", [...list, { id, order_number: 1001 + list.length, user_id: me.id, status: "pending", payment_method: "cod", payment_status: "unpaid", created_at: now(),
    total: items.reduce((s, i) => s + i.line_total, 0), delivery_name: a.p_name, delivery_phone: a.p_phone, delivery_address: a.p_address,
    delivery_city: a.p_city, delivery_state: a.p_state, delivery_postal_code: a.p_postal_code, notes: a.p_notes, order_items: items }]);
  return ok(id);
}

const uploads = new Map();
const storage = { from: () => ({
  upload: (path, blob) => new Promise((done) => {
    const reader = new FileReader();
    reader.onload = () => { uploads.set(path, reader.result); done(ok({ path })); };
    reader.onerror = () => done(fail("Upload failed"));
    reader.readAsDataURL(blob);
  }),
  createSignedUrl: async (path) => ok({ signedUrl: uploads.get(path) }),
}) };

export const api = { from, auth, rpc, storage };
