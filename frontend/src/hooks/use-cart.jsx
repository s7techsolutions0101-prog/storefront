import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { addToCart, cartCount, setQuantity } from "@/lib/cart";
const STORAGE_KEY = "store-cart";
const CartContext = createContext(null);
function readStored() {
    try {
        const raw = window.localStorage.getItem(STORAGE_KEY);
        if (!raw)
            return [];
        const parsed = JSON.parse(raw);
        if (!Array.isArray(parsed))
            return [];
        return parsed.flatMap((entry) => {
            if (typeof entry !== "object" || entry === null)
                return [];
            const { productId, quantity } = entry;
            return typeof productId === "string" && typeof quantity === "number" && quantity > 0
                ? [{ productId, quantity: Math.floor(quantity) }]
                : [];
        });
    }
    catch {
        return [];
    }
}
export function CartProvider({ children }) {
    const [lines, setLines] = useState([]);
    const [ready, setReady] = useState(false);
    // The basket lives on this device until an order is placed, so read it after hydration.
    useEffect(() => {
        setLines(readStored());
        setReady(true);
    }, []);
    useEffect(() => {
        if (!ready)
            return;
        try {
            window.localStorage.setItem(STORAGE_KEY, JSON.stringify(lines));
        }
        catch {
            // Storage can be unavailable (private mode); the cart then lasts for this visit only.
        }
    }, [lines, ready]);
    const add = useCallback((productId, quantity, stock) => {
        setLines((current) => addToCart(current, productId, quantity, stock));
    }, []);
    const setLineQuantity = useCallback((productId, quantity, stock) => {
        setLines((current) => setQuantity(current, productId, quantity, stock));
    }, []);
    const remove = useCallback((productId) => {
        setLines((current) => current.filter((line) => line.productId !== productId));
    }, []);
    const clear = useCallback(() => setLines([]), []);
    const value = useMemo(() => ({ lines, count: cartCount(lines), ready, add, setLineQuantity, remove, clear }), [lines, ready, add, setLineQuantity, remove, clear]);
    return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}
export function useCart() {
    const value = useContext(CartContext);
    if (!value)
        throw new Error("useCart must be used inside CartProvider");
    return value;
}
