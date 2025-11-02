import { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { fetchProductById } from '../data/api';
import { mockProducts } from '../data/products';
import { Star, Sparkles, Shirt, Truck } from 'lucide-react';
import ProductCard from '../components/ProductCard';

export default function ProductExperience() {
  const { id } = useParams();
  const [product, setProduct] = useState<any>(null);
  const [related, setRelated] = useState<any[]>([]);
  useEffect(() => {
    if (!id) return;
    fetchProductById(id).then(p => setProduct(p)).catch(() => setProduct(mockProducts.find(p => p.id === id)));
    setRelated(mockProducts.filter(p => p.id !== id).slice(0, 4));
  }, [id]);
  if (!product) return <div>Loading...</div>;

  return (
    <div className="space-y-10">
      <section className="grid gap-8 md:grid-cols-2">
        <div className="grid grid-cols-3 gap-2">
          {[0,1,2,3,4,5].map(i => (
            <img key={i} src={product.imageUrl} className={`aspect-square object-cover rounded ${i===0?'col-span-3 row-span-3':''}`} />
          ))}
        </div>
        <div className="space-y-4">
          <div className="inline-flex items-center gap-2 text-pink-600"><Sparkles className="w-4 h-4" /> dowcloth exclusive</div>
          <h1 className="text-3xl font-semibold">{product.name}</h1>
          <div className="flex items-center gap-2 text-yellow-600"><Star className="w-4 h-4 fill-yellow-400" /> {product.rating || 4.5}</div>
          <div className="text-2xl font-semibold">₹{product.price}</div>
          <div className="flex items-center gap-3 text-sm text-gray-600"><Truck className="w-4 h-4" /> Free shipping • 7-day returns</div>
          <div className="flex gap-3">
            <Link to={`/products/${product.id}`} className="px-4 py-2 bg-gray-900 text-white rounded inline-flex items-center gap-2"><Shirt className="w-4 h-4" /> Choose size</Link>
            <Link to="/try-on" className="px-4 py-2 border rounded">Virtual Try-On</Link>
          </div>
        </div>
      </section>
      <section>
        <h2 className="font-semibold mb-3">You may also like</h2>
        <div className="grid gap-4 grid-cols-1 sm:grid-cols-2 lg:grid-cols-4">
          {related.map(p => <ProductCard key={p.id} product={p} />)}
        </div>
      </section>
    </div>
  );
}


