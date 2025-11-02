import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useStore } from '../store/Store';

export default function Checkout() {
  const { cart, placeOrder } = useStore();
  const nav = useNavigate();
  const [fullName, setFullName] = useState('');
  const [address, setAddress] = useState('');
  const [city, setCity] = useState('');
  const [zip, setZip] = useState('');

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (cart.length === 0) return;
    const order = await placeOrder();
    nav(`/orders/${order.id}`);
  }

  const total = cart.reduce((sum, i) => sum + i.product.price * i.quantity, 0);

  return (
    <div className="grid gap-6 md:grid-cols-3">
      <form className="md:col-span-2 space-y-3 bg-white border rounded p-4" onSubmit={submit}>
        <h1 className="text-xl font-semibold">Checkout</h1>
        <div>
          <label className="block text-xs text-gray-500">Full name</label>
          <input className="w-full border rounded px-3 py-2" value={fullName} onChange={e => setFullName(e.target.value)} />
        </div>
        <div>
          <label className="block text-xs text-gray-500">Address</label>
          <input className="w-full border rounded px-3 py-2" value={address} onChange={e => setAddress(e.target.value)} />
        </div>
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="block text-xs text-gray-500">City</label>
            <input className="w-full border rounded px-3 py-2" value={city} onChange={e => setCity(e.target.value)} />
          </div>
          <div>
            <label className="block text-xs text-gray-500">ZIP</label>
            <input className="w-full border rounded px-3 py-2" value={zip} onChange={e => setZip(e.target.value)} />
          </div>
        </div>
        <button className="w-full px-4 py-2 bg-blue-600 text-white rounded" disabled={cart.length === 0}>Place order</button>
      </form>
      <div className="space-y-3 bg-white border rounded p-4 h-fit">
        <div className="flex items-center justify-between"><span>Subtotal</span><span className="font-semibold">₹{total}</span></div>
        <div className="flex items-center justify-between"><span>Shipping</span><span className="font-semibold">₹0</span></div>
        <div className="flex items-center justify-between"><span>Total</span><span className="font-semibold">₹{total}</span></div>
      </div>
    </div>
  );
}


