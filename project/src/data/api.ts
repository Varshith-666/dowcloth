import { Product } from '../store/Store';

export async function fetchProducts(params?: Record<string, string | number>) {
  const qs = params ? '?' + new URLSearchParams(Object.entries(params).map(([k,v]) => [k, String(v)])) : '';
  const res = await fetch(`/api/products${qs}`);
  if (!res.ok) throw new Error('Failed to load products');
  return (await res.json()) as Product[];
}

export async function fetchProductById(id: string) {
  const res = await fetch(`/api/products/${id}`);
  if (!res.ok) throw new Error('Failed to load product');
  return (await res.json()) as Product;
}

export async function apiRegister(name: string, email: string, password: string) {
  const res = await fetch('/api/auth/register', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ name, email, password }) });
  if (!res.ok) throw new Error('Registration failed');
  return await res.json();
}

export async function apiLogin(email: string, password: string) {
  const res = await fetch('/api/auth/login', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ email, password }) });
  if (!res.ok) throw new Error('Login failed');
  return await res.json();
}

export function setAuthToken(token: string | null) {
  if (token) localStorage.setItem('dc_token', token); else localStorage.removeItem('dc_token');
}

export function getAuthHeader(): Record<string, string> {
  const t = localStorage.getItem('dc_token');
  return t ? { Authorization: `Bearer ${t}` } : {} as Record<string, string>;
}

export async function apiWishlistList() {
  const res = await fetch('/api/wishlist', { headers: getAuthHeader() });
  if (!res.ok) throw new Error('Wishlist fetch failed');
  return await res.json();
}

export async function apiWishlistAdd(productId: string) {
  const res = await fetch(`/api/wishlist/${productId}`, { method: 'POST', headers: getAuthHeader() });
  if (!res.ok) throw new Error('Wishlist add failed');
}

export async function apiWishlistRemove(productId: string) {
  const res = await fetch(`/api/wishlist/${productId}`, { method: 'DELETE', headers: getAuthHeader() });
  if (!res.ok) throw new Error('Wishlist remove failed');
}

export async function apiPlaceOrder(items: { productId: string; size: string; color: string; quantity: number }[]) {
  const res = await fetch('/api/orders', { method: 'POST', headers: Object.assign({ 'Content-Type': 'application/json' }, getAuthHeader()), body: JSON.stringify({ items }) });
  if (!res.ok) throw new Error('Order failed');
  return await res.json();
}

export async function apiOrdersList() {
  const res = await fetch('/api/orders', { headers: getAuthHeader() });
  if (!res.ok) throw new Error('Orders fetch failed');
  return await res.json();
}


