import { categories } from '../data/products';

export interface ProductFilters {
  q: string;
  category: string | 'All';
  size: string | 'All';
  min: number | null;
  max: number | null;
}

export default function FilterBar({ value, onChange }: { value: ProductFilters; onChange: (v: ProductFilters) => void }) {
  return (
    <div className="flex flex-col sm:flex-row gap-3 sm:items-end bg-white p-4 border rounded-lg">
      <div className="flex-1">
        <label className="block text-xs text-gray-500">Search</label>
        <input
          value={value.q}
          onChange={e => onChange({ ...value, q: e.target.value })}
          placeholder="Search products"
          className="w-full border rounded px-3 py-2"
        />
      </div>
      <div>
        <label className="block text-xs text-gray-500">Category</label>
        <select
          value={value.category}
          onChange={e => onChange({ ...value, category: e.target.value as any })}
          className="border rounded px-3 py-2"
        >
          <option>All</option>
          {categories.map(c => (
            <option key={c}>{c}</option>
          ))}
        </select>
      </div>
      <div>
        <label className="block text-xs text-gray-500">Size</label>
        <select
          value={value.size}
          onChange={e => onChange({ ...value, size: e.target.value as any })}
          className="border rounded px-3 py-2"
        >
          {['All', 'XS', 'S', 'M', 'L', 'XL'].map(s => (
            <option key={s}>{s}</option>
          ))}
        </select>
      </div>
      <div>
        <label className="block text-xs text-gray-500">Min Price</label>
        <input
          type="number"
          value={value.min ?? ''}
          onChange={e => onChange({ ...value, min: e.target.value ? Number(e.target.value) : null })}
          className="w-28 border rounded px-3 py-2"
        />
      </div>
      <div>
        <label className="block text-xs text-gray-500">Max Price</label>
        <input
          type="number"
          value={value.max ?? ''}
          onChange={e => onChange({ ...value, max: e.target.value ? Number(e.target.value) : null })}
          className="w-28 border rounded px-3 py-2"
        />
      </div>
    </div>
  );
}


