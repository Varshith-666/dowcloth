import { Link } from 'react-router-dom';
import { useStore } from '../store/Store';
import QuantitySelector from '../components/QuantitySelector';

export default function Cart() {
  const { cart, updateCartQty, removeFromCart } = useStore();
  const total = cart.reduce((sum, i) => sum + i.product.price * i.quantity, 0);

  return (
    <div className="space-y-6">
      <h1 className="text-xl font-semibold">Shopping Cart</h1>
      {cart.length === 0 ? (
        <div className="text-sm text-gray-600">Your cart is empty. <Link to="/products" className="text-blue-600">Continue shopping</Link></div>
      ) : (
        <div className="grid gap-6 md:grid-cols-3">
          <div className="md:col-span-2 space-y-4">
            {cart.map(item => (
              <div key={`${item.product.id}-${item.size}-${item.color}`} className="flex gap-4 border rounded p-3 bg-white">
                <img src={item.product.imageUrl} className="w-24 h-24 object-cover rounded" />
                <div className="flex-1">
                  <div className="font-medium">{item.product.name}</div>
                  <div className="text-sm text-gray-600">Size {item.size} • {item.color}</div>
                  <div className="flex items-center gap-3 mt-2">
                    <QuantitySelector value={item.quantity} onChange={q => updateCartQty(item.product.id, item.size, item.color, q)} />
                    <button className="text-sm text-red-600" onClick={() => removeFromCart(item.product.id, item.size, item.color)}>Remove</button>
                  </div>
                </div>
                <div className="font-semibold">₹{item.product.price * item.quantity}</div>
              </div>
            ))}
          </div>
          <div className="border rounded p-4 bg-white space-y-3 h-fit">
            <div className="flex items-center justify-between"><span>Subtotal</span><span className="font-semibold">₹{total}</span></div>
            <Link to="/checkout" className="block w-full text-center px-4 py-2 bg-blue-600 text-white rounded">Checkout</Link>
          </div>
        </div>
      )}
    </div>
  );
}


