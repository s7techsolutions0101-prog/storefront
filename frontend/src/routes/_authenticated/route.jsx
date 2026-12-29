import { createFileRoute, Outlet, redirect } from "@tanstack/react-router";
import { api } from "@/lib/api";
// Everything under this folder needs a signed-in customer. The session lives in the
// browser, so the check runs client-side only.
export const Route = createFileRoute("/_authenticated")({
    ssr: false,
    beforeLoad: async ({ location }) => {
        const { data } = await api.auth.getUser();
        if (!data.user) {
            throw redirect({ to: "/login", search: { redirect: location.href } });
        }
        return { userId: data.user.id, userEmail: data.user.email ?? "" };
    },
    component: AuthenticatedLayout,
});
function AuthenticatedLayout() {
    return <Outlet />;
}
