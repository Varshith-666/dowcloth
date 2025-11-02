import { useState } from 'react';
import { mockProducts } from '../data/products';
import ProductCard from '../components/ProductCard';

export default function StyleMatch() {
  const [image, setImage] = useState<string | null>(null);
  const [results, setResults] = useState<typeof mockProducts>([]);

  function onFile(e: React.ChangeEvent<HTMLInputElement>) {
    const f = e.target.files?.[0];
    if (!f) return;
    const reader = new FileReader();
    reader.onload = () => setImage(reader.result as string);
    reader.readAsDataURL(f);
  }

  async function match() {
    // Demo keyword extraction: use simple color/words from filename if present
    const hints: string[] = [];
    if (image) {
      const lower = image.toLowerCase();
      ['red','green','blue','black','white','navy','floral','dress','shirt','tee','joggers','hoodie','formal','casual']
        .forEach(k => { if (lower.includes(k)) hints.push(k); });
    }
    try {
      const res = await fetch('/api/search/image', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ hints }) });
      if (res.ok) {
        const items = await res.json();
        // Normalize _id to id for frontend type
        setResults(items.map((p: any) => ({ ...p, id: p.id || p._id })));
        return;
      }
    } catch {}
    // Fallback to mock
    setResults(mockProducts.slice(0, 6));
  }

  return (
    <div className="space-y-6">
      <h1 className="text-xl font-semibold">Style Match from Image</h1>
      <div className="grid gap-6 md:grid-cols-3">
        <div className="md:col-span-1 border rounded p-4 bg-white space-y-3">
          <input type="file" accept="image/*" onChange={onFile} />
          <div className="aspect-square bg-gray-100 rounded grid place-items-center overflow-hidden">
            {image ? <img src={image} className="w-full h-full object-cover" /> : <span className="text-gray-500 text-sm">Reference outfit</span>}
          </div>
          <button className="w-full px-4 py-2 bg-blue-600 text-white rounded" onClick={match}>Find similar styles</button>
        </div>
        <div className="md:col-span-2">
          {results.length === 0 ? (
            <div className="text-sm text-gray-600">Upload an image to see matching products.</div>
          ) : (
            <div className="grid gap-4 grid-cols-1 sm:grid-cols-2 lg:grid-cols-3">
              {results.map(p => <ProductCard key={p.id} product={p} />)}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}


