import { api } from "./api";
export async function submitContactMessage({ data: { website, ...body } }) {
  const { error } = await api.from("contact_messages").insert(body);
  return { ok: !error };
}
export async function subscribeToNewsletter({ data }) {
  await api.from("newsletter").insert(data);
  return { ok: true };
}
