import { createRoot } from "react-dom/client";
import "./styles.css";

const root = document.getElementById("root");
async function start() {
  const res = await fetch("/content.json", { cache: "no-cache" });
  if (!res.ok) throw new Error("content.json could not be loaded");
  window.CONTENT = await res.json();
  const [{ RouterProvider }, { getRouter }] = await Promise.all([import("@tanstack/react-router"), import("./router")]);
  createRoot(root).render(<RouterProvider router={getRouter()} />);
}
start().catch((error) => {
  console.error(error);
  root.textContent = "The shop could not load. Check content.json and refresh.";
});
