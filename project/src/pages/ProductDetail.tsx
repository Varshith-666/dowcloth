import { useEffect, useState } from 'react';
import { io } from 'socket.io-client';
import { useParams } from 'react-router-dom';
import { mockProducts } from '../data/products';
import { Size, useStore } from '../store/Store';
import QuantitySelector from '../components/QuantitySelector';
import { fetchProductById } from '../data/api';

export default function ProductDetail() {
  const { id } = useParams();
  const [product, setProduct] = useState(() => mockProducts.find(p => p.id === id));
  useEffect(() => {
    if (!id) return;
    fetchProductById(id).then(setProduct).catch(() => setProduct(mockProducts.find(p => p.id === id)));
    const socket = io();
    socket.on('product:update', (payload: any) => {
      if (payload.id === id) {
        setProduct(() => ({ ...(payload.doc as any), id: (payload.doc as any)._id?.toString?.() || (payload.doc as any).id }));
      }
    });
    return () => { socket.close(); };
  }, [id]);
  const { addToCart } = useStore();
  const [size, setSize] = useState<Size>('M');
  const [color, setColor] = useState<string>('black');
  const [qty, setQty] = useState<number>(1);

  if (!product) return <div>Product not found.</div>;

  function handleAdd() {
    addToCart({ product: product!, size, color, quantity: qty });
  }

  return (
    <div className="grid gap-8 md:grid-cols-2">
      <div>
        <img src={product.imageUrl} alt={product.name} className="w-full aspect-square object-cover rounded-lg border" />
      </div>
      <div className="space-y-4">
        <h1 className="text-2xl font-semibold">{product.name}</h1>
        <div className="text-gray-600">{product.description}</div>
        <div className="text-xl font-semibold">₹{product.price}</div>
        <div className="space-y-2">
          <div className="flex gap-2">
            {product.sizes.map(s => (
              <button key={s} className={`px-3 py-1 border rounded ${size === s ? 'bg-gray-900 text-white' : ''}`} onClick={() => setSize(s)}>
                {s}
              </button>
            ))}
          </div>
          <div className="flex gap-2 items-center">
            {product.colors.map(c => (
              <button
                key={c}
                className={`w-6 h-6 rounded-full border ${color === c ? 'ring-2 ring-offset-2 ring-blue-500' : ''}`}
                style={{ background: c }}
                onClick={() => setColor(c)}
                aria-label={c}
              />
            ))}
          </div>
        </div>
        <div className="flex items-center gap-4">
          <QuantitySelector value={qty} onChange={setQty} />
          <button className="px-4 py-2 bg-blue-600 text-white rounded" onClick={handleAdd}>Add to cart</button>
          <a href={`/products/${id}/experience`} className="px-4 py-2 border rounded">Experience</a>
        </div>
      </div>
    </div>
  );
}


