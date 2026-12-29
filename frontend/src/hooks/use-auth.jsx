import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useNavigate, useRouter } from "@tanstack/react-router";
import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { api } from "@/lib/api";
const AuthContext = createContext(null);
export function AuthProvider({ children }) {
    const router = useRouter();
    const navigate = useNavigate();
    const queryClient = useQueryClient();
    const [user, setUser] = useState(null);
    const [loading, setLoading] = useState(true);
    // The one auth listener for the app: keeps the header, guards and cached data in step.
    useEffect(() => {
        let active = true;
        void api.auth.getSession().then(({ data }) => {
            if (!active)
                return;
            setUser(data.session?.user ?? null);
            setLoading(false);
        });
        const { data } = api.auth.onAuthStateChange((event, session) => {
            setUser(session?.user ?? null);
            setLoading(false);
            if (event !== "SIGNED_IN" && event !== "SIGNED_OUT" && event !== "USER_UPDATED")
                return;
            void router.invalidate();
            if (event !== "SIGNED_OUT")
                void queryClient.invalidateQueries();
        });
        return () => {
            active = false;
            data.subscription.unsubscribe();
        };
    }, [router, queryClient]);
    const userId = user?.id;
    const { data: isAdmin = false } = useQuery({
        queryKey: ["is-admin", userId],
        enabled: !!userId,
        staleTime: 60_000,
        queryFn: async () => {
            if (!userId)
                return false;
            const { data, error } = await api.rpc("has_role", { _user_id: userId, _role: "admin" });
            if (error)
                return false;
            return data === true;
        },
    });
    const signOut = useCallback(async () => {
        await queryClient.cancelQueries();
        queryClient.clear();
        await api.auth.signOut();
        await navigate({ to: "/", replace: true });
    }, [queryClient, navigate]);
    const value = useMemo(() => ({ user, loading, isAdmin: !!user && isAdmin, signOut }), [user, loading, isAdmin, signOut]);
    return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
export function useAuth() {
    const value = useContext(AuthContext);
    if (!value)
        throw new Error("useAuth must be used inside AuthProvider");
    return value;
}
