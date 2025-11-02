import { useEffect, useState } from 'react';
import { io } from 'socket.io-client';

interface Post { id: string; user: string; caption: string; image?: string; likes: number }

export default function Community() {
  const [posts, setPosts] = useState<Post[]>([]);
  const [messages, setMessages] = useState<{ id: string; user: string; text: string; at?: string }[]>([]);
  const [text, setText] = useState('');
  const [newCaption, setNewCaption] = useState('');
  const [newImage, setNewImage] = useState<string | null>(null);

  useEffect(() => {
    fetch('/api/community').then(r => r.json()).then(setPosts).catch(() => setPosts([]));
    fetch('/api/chat').then(r => r.json()).then(setMessages).catch(() => setMessages([]));
    const socket = io();
    socket.on('like:post', (data: { id: string; likes: number }) => {
      setPosts(ps => ps.map(p => p.id === data.id ? { ...p, likes: data.likes } : p));
    });
    socket.on('chat:message', (msg: any) => setMessages(ms => [...ms, msg]));
    socket.on('community:new', (post: Post) => setPosts(ps => [post, ...ps]));
    socket.on('community:delete', (payload: { id: string }) => setPosts(ps => ps.filter(p => p.id !== payload.id)));
    return () => { socket.close(); };
  }, []);

  async function like(id: string) {
    await fetch(`/api/community/${id}/like`, { method: 'POST' });
  }

  function onImageFile(e: React.ChangeEvent<HTMLInputElement>) {
    const f = e.target.files?.[0];
    if (!f) return;
    const reader = new FileReader();
    reader.onload = () => setNewImage(reader.result as string);
    reader.readAsDataURL(f);
  }

  async function submitPost(e: React.FormEvent) {
    e.preventDefault();
    if (!newCaption.trim() && !newImage) return;
    // lightweight local optimistic add — real API will broadcast via socket
    const post: Post = { id: String(Date.now()), user: 'You', caption: newCaption, image: newImage || undefined, likes: 0 };
    setPosts(ps => [post, ...ps]);
    setNewCaption('');
    setNewImage(null);
    try {
      await fetch('/api/community', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ caption: post.caption, image: post.image }) });
    } catch {}
  }

  return (
    <div className="space-y-6">
      <header className="bg-gradient-to-r from-yellow-50 to-amber-50 rounded-lg p-6">
        <div className="max-w-5xl mx-auto flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-semibold">Community</h1>
            <p className="text-sm text-gray-600">Share looks, ask for feedback, and chat with other members.</p>
          </div>
          <div className="text-sm text-gray-500">Be kind — follow community guidelines.</div>
        </div>
      </header>

      <div className="max-w-5xl mx-auto grid gap-6 lg:grid-cols-3">
        <main className="lg:col-span-2 space-y-4">
          <div className="bg-white border rounded-lg p-4">
            <form className="space-y-3" onSubmit={submitPost}>
              <textarea className="w-full border rounded p-2" placeholder="Share your look or ask a question" value={newCaption} onChange={e => setNewCaption(e.target.value)} />
              <div className="flex items-center gap-3">
                <input type="file" accept="image/*" onChange={onImageFile} />
                {newImage && <img src={newImage} className="w-24 h-16 object-cover rounded border" />}
                <div className="flex-1 text-sm text-gray-500">Attach a photo to get more helpful feedback.</div>
                <button type="submit" className="px-4 py-2 bg-amber-500 text-white rounded">Post</button>
              </div>
            </form>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            {posts.map(p => (
              <article key={p.id} className="border rounded overflow-hidden bg-white shadow-sm">
                <div className="relative">
                  <img src={p.image || `https://source.unsplash.com/featured/?fashion,${encodeURIComponent(p.caption || 'style')}`} className="w-full aspect-[4/3] object-cover" />
                  <div className="absolute top-3 left-3 bg-white/70 rounded-full px-2 py-1 text-xs">{p.user}</div>
                </div>
                <div className="p-3">
                  <p className="text-sm text-gray-700">{p.caption}</p>
                  <div className="mt-3 flex items-center justify-between">
                    <div className="text-sm text-gray-500">{p.likes} likes</div>
                    <div>
                      <button className="text-sm text-pink-600 mr-2" onClick={() => like(p.id)}>♥ Like</button>
                      <button className="text-sm text-gray-500">Share</button>
                    </div>
                  </div>
                </div>
              </article>
            ))}
          </div>
        </main>

        <aside className="space-y-4">
          <div className="bg-white border rounded-lg p-4">
            <h3 className="font-medium mb-2">Live Chat</h3>
            <div className="h-72 overflow-y-auto space-y-2">
              {messages.map(m => (
                <div key={m.id} className="text-sm"><span className="font-medium">{m.user}:</span> {m.text}</div>
              ))}
            </div>
            <form className="mt-3 flex gap-2" onSubmit={async e => { e.preventDefault(); if (!text.trim()) return; await fetch('/api/chat', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ text, user: 'Guest' }) }); setText(''); }}>
              <input className="flex-1 border rounded px-3 py-2" placeholder="Message the community" value={text} onChange={e => setText(e.target.value)} />
              <button className="px-3 py-2 bg-amber-500 text-white rounded">Send</button>
            </form>
          </div>

          <div className="bg-white border rounded-lg p-4 text-sm text-gray-600">
            <div className="font-medium mb-1">About</div>
            Connect with other fashion lovers. Post outfits, ask for fit advice, and discover new brands.
          </div>
        </aside>
      </div>
    </div>
  );
}


