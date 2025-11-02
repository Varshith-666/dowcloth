import { useEffect, useRef, useState } from 'react';

export default function StylistAI() {
  const [prompt, setPrompt] = useState('');
  const [result, setResult] = useState<string | null>(null);
  const [stream, setStream] = useState('');
  const timer = useRef<any>(null);

  function recommend() {
    // Demo recommendation
    setResult(null);
    setStream('');
    const text = 'For your style, we recommend a tailored oxford shirt with athleisure joggers for a smart-casual look.';
    let i = 0;
    timer.current && clearInterval(timer.current);
    timer.current = setInterval(() => {
      i += 2;
      setStream(text.slice(0, i));
      if (i >= text.length) {
        clearInterval(timer.current);
        setResult(text);
        setStream('');
      }
    }, 40);
  }

  return (
    <div className="space-y-4">
      <h1 className="text-xl font-semibold">Personal Stylist AI</h1>
      <p className="text-sm text-gray-600">Describe your occasion, vibe, or preferences and get outfit ideas. (Demo)</p>
      <textarea className="w-full border rounded p-3" rows={4} placeholder="e.g., weekend brunch, minimal, budget under 2000"
        value={prompt} onChange={e => setPrompt(e.target.value)} />
      <button className="px-4 py-2 bg-blue-600 text-white rounded" onClick={recommend}>Get recommendation</button>
      {stream && <div className="bg-white border rounded p-4 text-gray-700">{stream}<span className="animate-pulse">▌</span></div>}
      {result && (<div className="bg-white border rounded p-4">{result}</div>)}
    </div>
  );
}


