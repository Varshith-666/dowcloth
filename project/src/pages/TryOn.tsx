import { useEffect, useMemo, useRef, useState } from 'react';
import { io, Socket } from 'socket.io-client';

type Product = { id: string; name: string; category: string; imageUrl: string };
const CATEGORIES = ['Men', 'Women', 'Kids', 'Athleisure', 'Formal', 'Casual'];

export default function TryOn() {
  const [image, setImage] = useState<string | null>(null);
  const [products, setProducts] = useState<Product[]>([]);
  const [cat, setCat] = useState<string>('Men');
  const [selected, setSelected] = useState<Product | null>(null);
  const [progress, setProgress] = useState(0);
  const [jobId, setJobId] = useState<string | null>(null);
  const [resultImage, setResultImage] = useState<string | null>(null);
  const socketRef = useRef<Socket | null>(null);
  const [prefId] = useState<string | null>(() => new URLSearchParams(location.search).get('productId'));

  function onFile(e: React.ChangeEvent<HTMLInputElement>) {
    const f = e.target.files?.[0];
    if (!f) return;
    const reader = new FileReader();
    reader.onload = () => {
      setImage(reader.result as string);
      setResultImage(null);
      setProgress(0);
      setJobId(null);
    };
    reader.readAsDataURL(f);
  }

  useEffect(() => {
    fetch('/api/products')
      .then(r => r.json())
      .then((items: any[]) => {
        const mapped: Product[] = items.map((p: any) => ({ id: p._id?.toString?.() || p.id, name: p.name, category: p.category, imageUrl: p.imageUrl }));
        setProducts(mapped);
        if (prefId) {
          const found = mapped.find(m => m.id === prefId);
          if (found) {
            setSelected(found);
            setCat(found.category);
          }
        }
      })
      .catch(() => setProducts([]));
  }, [prefId]);

  useEffect(() => {
    const s = io();
    socketRef.current = s;
    s.on('tryon:progress', (msg: { id: string; progress: number }) => {
      if (msg.id === jobId) setProgress(msg.progress);
    });
    s.on('tryon:done', (msg: { id: string; resultImage: string }) => {
      if (msg.id === jobId) setResultImage(msg.resultImage);
    });
    return () => {
      s.close();
    };
  }, [jobId]);

  async function startTryOn() {
    if (!image || !selected) return;
    setProgress(0);
    setResultImage(null);
    try {
      const r = await fetch('/api/tryon', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ imageBase64: image, garmentUrl: selected.imageUrl }) });
      const d = await r.json();
      if (r.ok && d.id) setJobId(d.id);
    } catch (e) {
      // swallow network errors for now
    }
  }

  const preview = useMemo(() => resultImage || image, [resultImage, image]);
  const gallery = useMemo(() => products.filter(p => p.category === cat).slice(0, 12), [products, cat]);

  return (
    <div className="space-y-6">
      <header className="bg-gradient-to-r from-pink-50 to-indigo-50 rounded-lg p-6">
        <div className="max-w-5xl mx-auto flex items-center justify-between gap-6">
          <div>
            <h1 className="text-2xl font-semibold">Virtual Try‑On</h1>
            <p className="text-sm text-gray-600">Upload a photo or use your camera, choose a garment and see the result in seconds.</p>
          </div>
          <div className="text-right text-sm text-gray-500">
            Tip: For best results upload a clear full-body image.
          </div>
        </div>
      </header>

      <div className="max-w-5xl mx-auto grid grid-cols-1 lg:grid-cols-3 gap-6">
        <section className="lg:col-span-2 bg-white border rounded-lg p-6 space-y-4">
          <div className="flex flex-col sm:flex-row gap-4">
            <div className="flex-1">
              <label className="block text-sm font-medium text-gray-700">Your Photo</label>
              <div className="mt-2 flex items-center gap-3">
                <input type="file" accept="image/*" onChange={onFile} className="text-sm" />
                <CameraPreview />
              </div>
              <div className="mt-4 bg-gray-50 rounded-lg overflow-hidden h-96 flex items-center justify-center border">
                {preview ? (
                  <img src={preview} className="w-full h-full object-cover" alt="preview" />
                ) : (
                  <div className="text-center text-gray-400 px-6">
                    <div className="mb-2">No photo uploaded</div>
                    <div className="text-xs">Upload a clear photo or use the camera to try on garments virtually.</div>
                  </div>
                )}
              </div>
            </div>

            <aside className="w-full sm:w-80">
              <div className="flex items-center justify-between">
                <div className="font-medium">Choose category</div>
                <select className="border rounded px-2 py-1 text-sm" value={cat} onChange={e => { setCat(e.target.value); setSelected(null); }}>
                  {CATEGORIES.map(c => <option key={c} value={c}>{c}</option>)}
                </select>
              </div>

              <div className="mt-3 grid grid-cols-3 sm:grid-cols-2 gap-3 h-64 overflow-y-auto">
                {gallery.length ? gallery.map(p => (
                  <button key={p.id} className={`group relative aspect-square rounded overflow-hidden border ${selected?.id === p.id ? 'ring-2 ring-indigo-500' : ''}`} onClick={() => setSelected(p)} title={p.name}>
                    <img src={p.imageUrl || `https://source.unsplash.com/featured/?${encodeURIComponent(p.name || 'clothes')}`} className="w-full h-full object-cover transform group-hover:scale-105 transition" />
                    <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/40 text-xs text-white p-1 text-center">{p.name}</div>
                  </button>
                )) : (
                  <div className="col-span-3 text-sm text-gray-500">No products in {cat}.</div>
                )}
              </div>

              <div className="mt-4">
                <div className="text-sm text-gray-600 mb-2">Progress</div>
                <div className="w-full bg-gray-200 rounded h-2 overflow-hidden">
                  <div className="h-full bg-indigo-500" style={{ width: `${progress}%` }} />
                </div>
                <div className="mt-3 grid grid-cols-2 gap-2">
                  <button className="px-4 py-2 bg-indigo-600 text-white rounded disabled:opacity-60" disabled={!image || !selected} onClick={startTryOn}>Start Try‑On</button>
                  <button className="px-4 py-2 border rounded" onClick={() => { setImage(null); setResultImage(null); setProgress(0); setJobId(null); }}>Reset</button>
                </div>
              </div>
            </aside>
          </div>

          <div>
            <h3 className="text-sm font-medium mb-2">Result</h3>
            <div className="bg-white border rounded-lg p-4">
              {resultImage ? (
                <img src={resultImage} className="w-full h-72 object-contain" alt="tryon result" />
              ) : (
                <div className="text-gray-500 text-sm">No result yet — start a try-on to see the composite image here.</div>
              )}
            </div>
          </div>
        </section>

        <aside className="space-y-4">
          <div className="bg-white border rounded-lg p-4">
            <h4 className="font-medium">Selected</h4>
            {selected ? (
              <div className="mt-3 text-center">
                <img src={selected.imageUrl || `https://source.unsplash.com/featured/?${encodeURIComponent(selected.name)}`} className="w-full h-48 object-cover rounded" />
                <div className="mt-2 font-medium">{selected.name}</div>
                <div className="text-xs text-gray-500">Category: {selected.category}</div>
              </div>
            ) : (
              <div className="mt-3 text-sm text-gray-500">Pick a product from the gallery.</div>
            )}
          </div>

          <div className="bg-white border rounded-lg p-4 text-sm text-gray-600">
            <div className="font-medium mb-2">Advice</div>
            Wear solid colors in your photo and avoid heavy shadows for the best virtual try-on results.
          </div>
        </aside>
      </div>
    </div>
  );
}

function CameraPreview() {
  const [enabled, setEnabled] = useState(false);
  const ref = useRef<HTMLDivElement | null>(null);
  useEffect(() => {
    if (!enabled) return;
    const video = document.createElement('video');
    video.autoplay = true;
    video.playsInline = true;
    (async () => {
      try {
        const stream = await navigator.mediaDevices.getUserMedia({ video: true });
        (video as any).srcObject = stream;
      } catch {}
    })();
    if (ref.current) {
      ref.current.innerHTML = '';
      ref.current.appendChild(video);
    }
  }, [enabled]);
  return (
    <div className="flex items-center gap-2">
      <button className="px-3 py-2 border rounded text-sm" onClick={() => setEnabled(true)}>Use Camera</button>
      <div ref={ref} className="w-20 h-12 overflow-hidden rounded bg-gray-100 border" />
    </div>
  );
}

