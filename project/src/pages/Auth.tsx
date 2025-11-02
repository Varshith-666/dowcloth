import { useState } from 'react';
import { useStore } from '../store/Store';
import { useNavigate } from 'react-router-dom';

export function Login() {
  const { login } = useStore();
  const nav = useNavigate();
  const [email, setEmail] = useState('');
  const [name, setName] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!email || !password) { setError('Email and password required'); return; }
    login(name || 'Guest', email || 'guest@example.com').then(() => nav('/')).catch(() => setError('Login failed'));
  }

  return (
    <div className="max-w-md mx-auto bg-white border rounded-xl p-6 space-y-4">
      <h1 className="text-xl font-semibold">Login</h1>
      <form className="space-y-3" onSubmit={handleSubmit}>
        <div>
          <label className="block text-xs text-gray-500">Name</label>
          <input className="w-full border rounded px-3 py-2" value={name} onChange={e => setName(e.target.value)} />
        </div>
        <div>
          <label className="block text-xs text-gray-500">Email</label>
          <input type="email" className="w-full border rounded px-3 py-2" value={email} onChange={e => setEmail(e.target.value)} />
        </div>
        <div>
          <label className="block text-xs text-gray-500">Password</label>
          <input type="password" className="w-full border rounded px-3 py-2" value={password} onChange={e => setPassword(e.target.value)} />
        </div>
        {error && <div className="text-sm text-red-600">{error}</div>}
        <button className="w-full px-4 py-2 bg-blue-600 text-white rounded" type="submit">Continue</button>
      </form>
    </div>
  );
}

export function Register() {
  const { register } = useStore();
  const nav = useNavigate();
  const [email, setEmail] = useState('');
  const [name, setName] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!email || !password || !name) { setError('All fields are required'); return; }
    try {
      await register(name, email, password);
      nav('/');
    } catch {
      setError('Registration failed');
    }
  }

  return (
    <div className="max-w-md mx-auto bg-white border rounded-xl p-6 space-y-4">
      <h1 className="text-xl font-semibold">Create account</h1>
      <form className="space-y-3" onSubmit={handleSubmit}>
        <div>
          <label className="block text-xs text-gray-500">Name</label>
          <input className="w-full border rounded px-3 py-2" value={name} onChange={e => setName(e.target.value)} />
        </div>
        <div>
          <label className="block text-xs text-gray-500">Email</label>
          <input type="email" className="w-full border rounded px-3 py-2" value={email} onChange={e => setEmail(e.target.value)} />
        </div>
        <div>
          <label className="block text-xs text-gray-500">Password</label>
          <input type="password" className="w-full border rounded px-3 py-2" value={password} onChange={e => setPassword(e.target.value)} />
        </div>
        {error && <div className="text-sm text-red-600">{error}</div>}
        <button className="w-full px-4 py-2 bg-blue-600 text-white rounded" type="submit">Create</button>
      </form>
    </div>
  );
}


