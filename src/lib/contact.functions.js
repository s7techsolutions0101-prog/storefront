import { api } from "./api";
export async function submitContactMessage({ data: { website, ...body } }) {
  await api.from("contact_messages").insert(body);
  return { ok: true };
}
export async function subscribeToNewsletter({ data }) {
  await api.from("newsletter").insert(data);
  return { ok: true };
}
