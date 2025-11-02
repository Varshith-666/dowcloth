import { Link, useParams } from 'react-router-dom';
import { useEffect, useState } from 'react';
import { useStore } from '../store/Store';
import { apiOrdersList } from '../data/api';

export function Orders() {
  const { orders } = useStore();
  const [remote, setRemote] = useState(orders);
  useEffect(() => { apiOrdersList().then(setRemote).catch(() => setRemote(orders)); }, []);
  return (
    <div className="space-y-6">
      <h1 className="text-xl font-semibold">Orders</h1>
      {remote.length === 0 ? (
        <div className="text-sm text-gray-600">No orders yet.</div>
      ) : (
        <div className="space-y-3">
          {remote.map(o => (
            <Link key={o.id} to={`/orders/${o.id}`} className="block border rounded p-3 bg-white">
              <div className="flex items-center justify-between">
                <div>
                  <div className="font-medium">Order #{o.id}</div>
                  <div className="text-sm text-gray-600">{new Date(o.placedAt).toLocaleString()}</div>
                </div>
                <div className="font-semibold">₹{o.total}</div>
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}

export function OrderDetail() {
  const { id } = useParams();
  const { orders } = useStore();
  const order = orders.find(o => o.id === id);
  if (!order) return <div>Order not found.</div>;
  return (
    <div className="space-y-4">
      <h1 className="text-xl font-semibold">Order #{order.id}</h1>
      <div className="text-sm text-gray-600">Status: {order.status}</div>
      <div className="space-y-2">
        {order.items.map(i => (
          <div key={`${i.product.id}-${i.size}-${i.color}`} className="flex items-center justify-between border rounded p-3 bg-white">
            <div className="flex items-center gap-3">
              <img src={i.product.imageUrl} className="w-14 h-14 object-cover rounded" />
              <div>
                <div className="font-medium">{i.product.name}</div>
                <div className="text-xs text-gray-600">Size {i.size} • {i.color}</div>
              </div>
            </div>
            <div className="font-semibold">× {i.quantity}</div>
          </div>
        ))}
      </div>
    </div>
  );
}


