import React, { createContext, useContext, useMemo, useReducer } from 'react';
import { apiLogin, apiRegister, apiWishlistAdd, apiWishlistList, apiWishlistRemove, apiPlaceOrder, setAuthToken } from '../data/api';

export type Size = 'XS' | 'S' | 'M' | 'L' | 'XL';

export interface Product {
	id: string;
	name: string;
	description: string;
	price: number;
	category: string;
	sizes: Size[];
	colors: string[];
	imageUrl: string;
	rating?: number;
	tags?: string[];
}

export interface CartItem {
	product: Product;
	size: Size;
	color: string;
	quantity: number;
}

export interface Order {
	id: string;
	items: CartItem[];
	total: number;
	status: 'processing' | 'shipped' | 'delivered' | 'cancelled';
	placedAt: string;
}

interface AuthState {
	user: null | { id: string; name: string; email: string };
	token?: string | null;
}

interface StoreState {
	auth: AuthState;
	cart: CartItem[];
	wishlist: Product[];
	orders: Order[];
}

type StoreAction =
	| { type: 'LOGIN'; payload: { id: string; name: string; email: string; token?: string | null } }
	| { type: 'LOGOUT' }
	| { type: 'ADD_TO_CART'; payload: CartItem }
	| { type: 'REMOVE_FROM_CART'; payload: { productId: string; size: Size; color: string } }
	| { type: 'UPDATE_CART_QTY'; payload: { productId: string; size: Size; color: string; quantity: number } }
	| { type: 'CLEAR_CART' }
	| { type: 'SET_WISHLIST'; payload: Product[] }
	| { type: 'ADD_TO_WISHLIST'; payload: Product }
	| { type: 'REMOVE_FROM_WISHLIST'; payload: { productId: string } }
	| { type: 'PLACE_ORDER'; payload: Order };

const initialState: StoreState = {
	auth: { user: null, token: null },
	cart: [],
	wishlist: [],
	orders: [],
};

function storeReducer(state: StoreState, action: StoreAction): StoreState {
	switch (action.type) {
		case 'LOGIN':
			return { ...state, auth: { user: action.payload, token: action.payload.token ?? state.auth.token } };
		case 'LOGOUT':
			return { ...state, auth: { user: null, token: null } };
		case 'ADD_TO_CART':
			return { ...state, cart: mergeCartItem(state.cart, action.payload) };
		case 'REMOVE_FROM_CART':
			return {
				...state,
				cart: state.cart.filter(
					i => !(i.product.id === action.payload.productId && i.size === action.payload.size && i.color === action.payload.color)
				),
			};
		case 'UPDATE_CART_QTY':
			return {
				...state,
				cart: state.cart.map(i =>
					i.product.id === action.payload.productId && i.size === action.payload.size && i.color === action.payload.color
						? { ...i, quantity: action.payload.quantity }
						: i
				),
			};
		case 'CLEAR_CART':
			return { ...state, cart: [] };
		case 'SET_WISHLIST':
			return { ...state, wishlist: action.payload };
		case 'ADD_TO_WISHLIST':
			if (state.wishlist.find(p => p.id === action.payload.id)) return state;
			return { ...state, wishlist: [...state.wishlist, action.payload] };
		case 'REMOVE_FROM_WISHLIST':
			return { ...state, wishlist: state.wishlist.filter(p => p.id !== action.payload.productId) };
		case 'PLACE_ORDER':
			return { ...state, orders: [action.payload, ...state.orders], cart: [] };
		default:
			return state;
	}
}

function mergeCartItem(items: CartItem[], newItem: CartItem): CartItem[] {
	const idx = items.findIndex(i => i.product.id === newItem.product.id && i.size === newItem.size && i.color === newItem.color);
	if (idx === -1) return [...items, newItem];
	const updated = [...items];
	updated[idx] = { ...updated[idx], quantity: updated[idx].quantity + newItem.quantity };
	return updated;
}

interface StoreContextValue extends StoreState {
	login: (name: string, email: string) => Promise<void>;
	register: (name: string, email: string, password: string) => Promise<void>;
	logout: () => void;
	addToCart: (item: CartItem) => void;
	removeFromCart: (productId: string, size: Size, color: string) => void;
	updateCartQty: (productId: string, size: Size, color: string, quantity: number) => void;
	clearCart: () => void;
	addToWishlist: (product: Product) => void;
	removeFromWishlist: (productId: string) => void;
	refreshWishlist: () => Promise<void>;
	placeOrder: () => Promise<Order>;
}

const StoreContext = createContext<StoreContextValue | undefined>(undefined);

export function StoreProvider({ children }: { children: React.ReactNode }) {
	const [state, dispatch] = useReducer(storeReducer, initialState);

	const value = useMemo<StoreContextValue>(() => ({
		...state,
		login: async (name, email) => {
			try {
				const { token, user } = await apiLogin(email, 'password');
				setAuthToken(token);
				dispatch({ type: 'LOGIN', payload: { ...user, token } });
				await (async () => { try { const wl = await apiWishlistList(); dispatch({ type: 'SET_WISHLIST', payload: wl }); } catch {} })();
			} catch {
				// fallback guest login
				dispatch({ type: 'LOGIN', payload: { id: cryptoRandomId(), name, email, token: null } });
			}
		},
		register: async (name, email, password) => {
			await apiRegister(name, email, password);
			const { token, user } = await apiLogin(email, password);
			setAuthToken(token);
			dispatch({ type: 'LOGIN', payload: { ...user, token } });
		},
		logout: () => { setAuthToken(null); dispatch({ type: 'LOGOUT' }); },
		addToCart: item => dispatch({ type: 'ADD_TO_CART', payload: item }),
		removeFromCart: (productId, size, color) => dispatch({ type: 'REMOVE_FROM_CART', payload: { productId, size, color } }),
		updateCartQty: (productId, size, color, quantity) => dispatch({ type: 'UPDATE_CART_QTY', payload: { productId, size, color, quantity } }),
		clearCart: () => dispatch({ type: 'CLEAR_CART' }),
		addToWishlist: product => {
			dispatch({ type: 'ADD_TO_WISHLIST', payload: product });
			(async () => { try { await apiWishlistAdd(product.id); } catch {} })();
		},
		removeFromWishlist: productId => {
			dispatch({ type: 'REMOVE_FROM_WISHLIST', payload: { productId } });
			(async () => { try { await apiWishlistRemove(productId); } catch {} })();
		},
		refreshWishlist: async () => {
			try {
				const wl = await apiWishlistList();
				dispatch({ type: 'SET_WISHLIST', payload: wl });
			} catch {}
		},
		placeOrder: async () => {
			const total = state.cart.reduce((sum, i) => sum + i.product.price * i.quantity, 0);
			const itemsPayload = state.cart.map(i => ({ productId: i.product.id, size: i.size, color: i.color, quantity: i.quantity }));
			try {
				const created = await apiPlaceOrder(itemsPayload);
				const order: Order = { id: created.id, items: state.cart, total, status: 'processing', placedAt: new Date().toISOString() };
				dispatch({ type: 'PLACE_ORDER', payload: order });
				return order;
			} catch {
				const order: Order = { id: cryptoRandomId(), items: state.cart, total, status: 'processing', placedAt: new Date().toISOString() };
				dispatch({ type: 'PLACE_ORDER', payload: order });
				return order;
			}
		},
	}), [state]);

	return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>;
}

export function useStore() {
	const ctx = useContext(StoreContext);
	if (!ctx) throw new Error('useStore must be used within StoreProvider');
	return ctx;
}

function cryptoRandomId(): string {
	return Math.random().toString(36).slice(2, 10);
}


