import { Link } from 'react-router-dom';
import { useStore } from '../store/Store';
import ProductCard from '../components/ProductCard';

export default function Wishlist() {
  const { wishlist } = useStore();
  return (
    <div className="space-y-6">
      <h1 className="text-xl font-semibold">Wishlist</h1>
      {wishlist.length === 0 ? (
        <div className="text-sm text-gray-600">No items yet. <Link to="/products" className="text-blue-600">Browse products</Link></div>
      ) : (
        <div className="grid gap-4 grid-cols-1 sm:grid-cols-2 lg:grid-cols-4">
          {wishlist.map(p => <ProductCard key={p.id} product={p} />)}
        </div>
      )}
    </div>
  );
}


