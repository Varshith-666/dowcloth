import { useEffect, useState } from 'react';

export default function Admin() {
  const [items, setItems] = useState<any[]>([]);
  const [adminKey, setAdminKey] = useState('devadmin');
  const [form, setForm] = useState({ name: '', description: '', price: 999, category: 'Men', sizes: 'S,M,L', colors: 'black,white', imageUrl: '' });
  const [posts, setPosts] = useState<any[]>([]);
  const [postForm, setPostForm] = useState({ caption: '', image: '' });
  useEffect(() => { refresh(); }, []);
  async function refresh() {
    const r = await fetch('/api/products');
    const d = await r.json();
    setItems(d);
    const pr = await fetch('/api/community');
    const pd = await pr.json();
    setPosts(pd);
  }
  async function create() {
    await fetch('/api/products?adminKey='+encodeURIComponent(adminKey), { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ ...form, sizes: form.sizes.split(',').map(s=>s.trim()), colors: form.colors.split(',').map(s=>s.trim()) }) });
    await refresh();
  }
  async function remove(id: string) {
    await fetch(`/api/products/${id}?adminKey=${encodeURIComponent(adminKey)}`, { method: 'DELETE' });
    await refresh();
  }
  async function createPost() {
    await fetch(`/api/community?adminKey=${encodeURIComponent(adminKey)}`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(postForm) });
    setPostForm({ caption: '', image: '' });
    await refresh();
  }
  async function deletePost(id: string) {
    await fetch(`/api/community/${id}?adminKey=${encodeURIComponent(adminKey)}`, { method: 'DELETE' });
    await refresh();
  }
  return (
    <div className="space-y-6">
      <h1 className="text-xl font-semibold">Admin Dashboard</h1>
      <div className="border rounded p-4 bg-white space-y-3">
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="block text-xs text-gray-500">Admin Key</label>
            <input className="w-full border rounded px-3 py-2" value={adminKey} onChange={e=>setAdminKey(e.target.value)} />
          </div>
          <div>
            <label className="block text-xs text-gray-500">Name</label>
            <input className="w-full border rounded px-3 py-2" value={form.name} onChange={e=>setForm({ ...form, name: e.target.value })} />
          </div>
          <div className="col-span-2">
            <label className="block text-xs text-gray-500">Description</label>
            <input className="w-full border rounded px-3 py-2" value={form.description} onChange={e=>setForm({ ...form, description: e.target.value })} />
          </div>
          <div>
            <label className="block text-xs text-gray-500">Price</label>
            <input type="number" className="w-full border rounded px-3 py-2" value={form.price} onChange={e=>setForm({ ...form, price: Number(e.target.value) })} />
          </div>
          <div>
            <label className="block text-xs text-gray-500">Category</label>
            <input className="w-full border rounded px-3 py-2" value={form.category} onChange={e=>setForm({ ...form, category: e.target.value })} />
          </div>
          <div>
            <label className="block text-xs text-gray-500">Sizes (comma)</label>
            <input className="w-full border rounded px-3 py-2" value={form.sizes} onChange={e=>setForm({ ...form, sizes: e.target.value })} />
          </div>
          <div>
            <label className="block text-xs text-gray-500">Colors (comma)</label>
            <input className="w-full border rounded px-3 py-2" value={form.colors} onChange={e=>setForm({ ...form, colors: e.target.value })} />
          </div>
          <div className="col-span-2">
            <label className="block text-xs text-gray-500">Image URL</label>
            <input className="w-full border rounded px-3 py-2" value={form.imageUrl} onChange={e=>setForm({ ...form, imageUrl: e.target.value })} />
          </div>
        </div>
        <button className="px-4 py-2 bg-blue-600 text-white rounded" onClick={create}>Create</button>
      </div>
      <div className="grid gap-3">
        {items.map(it => (
          <div key={it._id || it.id} className="flex items-center justify-between border rounded p-3 bg-white">
            <div className="flex items-center gap-3">
              <img src={it.imageUrl} className="w-14 h-14 object-cover rounded" />
              <div>
                <div className="font-medium">{it.name}</div>
                <div className="text-sm text-gray-600">₹{it.price}</div>
              </div>
            </div>
            <button className="text-sm text-red-600" onClick={() => remove(it._id || it.id)}>Delete</button>
          </div>
        ))}
      </div>

      <div className="border rounded p-4 bg-white space-y-3">
        <div className="font-medium">Community Manager</div>
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="block text-xs text-gray-500">Caption</label>
            <input className="w-full border rounded px-3 py-2" value={postForm.caption} onChange={e=>setPostForm({ ...postForm, caption: e.target.value })} />
          </div>
          <div>
            <label className="block text-xs text-gray-500">Image URL</label>
            <input className="w-full border rounded px-3 py-2" value={postForm.image} onChange={e=>setPostForm({ ...postForm, image: e.target.value })} />
          </div>
        </div>
        <button className="px-4 py-2 bg-blue-600 text-white rounded" onClick={createPost}>Publish Post</button>
      </div>
      <div className="grid gap-3">
        {posts.map(p => (
          <div key={p.id} className="flex items-center justify-between border rounded p-3 bg-white">
            <div className="flex items-center gap-3">
              <img src={p.image} className="w-14 h-14 object-cover rounded" />
              <div>
                <div className="font-medium">{p.user}</div>
                <div className="text-sm text-gray-600">{p.caption}</div>
              </div>
            </div>
            <button className="text-sm text-red-600" onClick={() => deletePost(p.id)}>Delete</button>
          </div>
        ))}
      </div>
    </div>
  );
}


