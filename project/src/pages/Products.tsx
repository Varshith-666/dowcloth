import { useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { io } from 'socket.io-client';
import { Filter, Grid, List, ArrowUpDown } from 'lucide-react';
import { mockProducts } from '../data/products';
import ProductCard from '../components/ProductCard';
import { fetchProducts } from '../data/api';

const CATEGORIES = ['Men','Women','Kids','Athleisure','Formal','Casual'];

export default function Products() {
  const [all, setAll] = useState(mockProducts);
  const [searchParams, setSearchParams] = useSearchParams();
  const [showFilters, setShowFilters] = useState(false);
  const [sortBy, setSortBy] = useState('featured');
  const [priceRange, setPriceRange] = useState([0, 10000]);
  const [selectedColors, setSelectedColors] = useState<string[]>([]);
  const [selectedSizes, setSelectedSizes] = useState<string[]>([]);

  const category = searchParams.get('category');

  useEffect(() => {
    fetchProducts().then(setAll).catch(() => setAll(mockProducts));
    const socket = io();
    socket.on('product:update', (payload: any) => {
      setAll(prev => prev.map(p => (p.id === payload.id || (p as any)._id === payload.id) ? { ...(payload.doc as any), id: (payload.doc as any)._id?.toString?.() || (payload.doc as any).id } : p));
    });
    socket.on('product:insert', (payload: any) => {
      const doc = payload.doc as any;
      setAll(prev => [{ ...doc, id: doc._id?.toString?.() || doc.id }, ...prev]);
    });
    socket.on('product:delete', (payload: any) => {
      setAll(prev => prev.filter(p => p.id !== payload.id));
    });
    return () => { socket.close(); };
  }, []);

  const filteredProducts = useMemo(() => {
    let filtered = all;

    // Filter by category
    if (category) {
      filtered = filtered.filter(p => p.category === category);
    }

    // Filter by price range
    filtered = filtered.filter(p => p.price >= priceRange[0] && p.price <= priceRange[1]);

    // Filter by colors
    if (selectedColors.length > 0) {
      filtered = filtered.filter(p => 
        p.colors.some(color => selectedColors.includes(color))
      );
    }

    // Filter by sizes
    if (selectedSizes.length > 0) {
      filtered = filtered.filter(p => 
        p.sizes.some(size => selectedSizes.includes(size))
      );
    }

    // Sort products
    switch (sortBy) {
      case 'price-low':
        filtered = filtered.sort((a, b) => a.price - b.price);
        break;
      case 'price-high':
        filtered = filtered.sort((a, b) => b.price - a.price);
        break;
      case 'rating':
        filtered = filtered.sort((a, b) => (b.rating || 0) - (a.rating || 0));
        break;
      case 'newest':
        filtered = filtered.sort((a, b) => b.id.localeCompare(a.id));
        break;
      default:
        // Featured - show best sellers first
        filtered = filtered.sort((a, b) => {
          const aFeatured = a.tags?.includes('best-seller') ? 1 : 0;
          const bFeatured = b.tags?.includes('best-seller') ? 1 : 0;
          return bFeatured - aFeatured;
        });
    }

    return filtered;
  }, [all, category, priceRange, selectedColors, selectedSizes, sortBy]);

  const grouped = useMemo(() => {
    const by: Record<string, any[]> = {};
    for (const cat of CATEGORIES) by[cat] = [];
    for (const p of all) {
      if (by[p.category] && by[p.category].length < 8) by[p.category].push(p);
    }
    return by;
  }, [all]);

  const allColors = useMemo(() => {
    const colors = new Set<string>();
    all.forEach(p => p.colors.forEach(c => colors.add(c)));
    return Array.from(colors);
  }, [all]);

  const allSizes = useMemo(() => {
    const sizes = new Set<string>();
    all.forEach(p => p.sizes.forEach(s => sizes.add(s)));
    return Array.from(sizes);
  }, [all]);

  const toggleColor = (color: string) => {
    setSelectedColors(prev => 
      prev.includes(color) 
        ? prev.filter(c => c !== color)
        : [...prev, color]
    );
  };

  const toggleSize = (size: string) => {
    setSelectedSizes(prev => 
      prev.includes(size) 
        ? prev.filter(s => s !== size)
        : [...prev, size]
    );
  };

  const clearFilters = () => {
    setPriceRange([0, 10000]);
    setSelectedColors([]);
    setSelectedSizes([]);
    setSortBy('featured');
  };

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">
            {category ? `${category} Collection` : 'All Products'}
          </h1>
          <p className="text-gray-600 mt-2">
            {category 
              ? `Discover our ${category.toLowerCase()} collection` 
              : 'Explore our complete collection of fashion items'
            }
          </p>
        </div>
        
        <div className="flex items-center gap-4">
          <button
            onClick={() => setShowFilters(!showFilters)}
            className="flex items-center gap-2 px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors duration-200"
          >
            <Filter className="w-4 h-4" />
            Filters
          </button>
          
          <div className="flex items-center gap-2">
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            >
              <option value="featured">Featured</option>
              <option value="price-low">Price: Low to High</option>
              <option value="price-high">Price: High to Low</option>
              <option value="rating">Highest Rated</option>
              <option value="newest">Newest</option>
            </select>
          </div>
        </div>
      </div>

      <div className="flex gap-8">
        {/* Filters Sidebar */}
        <div className={`w-80 ${showFilters ? 'block' : 'hidden lg:block'}`}>
          <div className="bg-white border border-gray-200 rounded-xl p-6 space-y-6">
            <div className="flex items-center justify-between">
              <h3 className="font-semibold text-gray-900">Filters</h3>
              <button
                onClick={clearFilters}
                className="text-sm text-blue-600 hover:text-blue-700 transition-colors duration-200"
              >
                Clear All
              </button>
            </div>

            {/* Price Range */}
            <div>
              <h4 className="font-medium text-gray-900 mb-3">Price Range</h4>
              <div className="space-y-2">
                <input
                  type="range"
                  min="0"
                  max="10000"
                  step="100"
                  value={priceRange[1]}
                  onChange={(e) => setPriceRange([priceRange[0], parseInt(e.target.value)])}
                  className="w-full"
                />
                <div className="flex justify-between text-sm text-gray-600">
                  <span>₹{priceRange[0]}</span>
                  <span>₹{priceRange[1]}</span>
                </div>
              </div>
            </div>

            {/* Colors */}
            <div>
              <h4 className="font-medium text-gray-900 mb-3">Colors</h4>
              <div className="grid grid-cols-4 gap-2">
                {allColors.map(color => (
                  <button
                    key={color}
                    onClick={() => toggleColor(color)}
                    className={`w-8 h-8 rounded-full border-2 transition-all duration-200 ${
                      selectedColors.includes(color)
                        ? 'border-blue-600 scale-110'
                        : 'border-gray-300 hover:border-gray-400'
                    }`}
                    style={{ backgroundColor: color === 'white' ? '#ffffff' : color === 'black' ? '#000000' : color }}
                    title={color}
                  />
                ))}
              </div>
            </div>

            {/* Sizes */}
            <div>
              <h4 className="font-medium text-gray-900 mb-3">Sizes</h4>
              <div className="flex flex-wrap gap-2">
                {allSizes.map(size => (
                  <button
                    key={size}
                    onClick={() => toggleSize(size)}
                    className={`px-3 py-1 text-sm rounded-lg border transition-all duration-200 ${
                      selectedSizes.includes(size)
                        ? 'bg-blue-600 text-white border-blue-600'
                        : 'bg-white text-gray-700 border-gray-300 hover:border-gray-400'
                    }`}
                  >
                    {size}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Products Grid */}
        <div className="flex-1">
          {category ? (
            // Single category view
            <div className="space-y-6">
              <div className="flex items-center justify-between">
                <p className="text-gray-600">
                  Showing {filteredProducts.length} products
                </p>
              </div>
              
              {filteredProducts.length > 0 ? (
                <div className="grid gap-6 grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
                  {filteredProducts.map((product, index) => (
                    <div 
                      key={product.id}
                      className="animate-fade-in-up"
                      style={{ animationDelay: `${index * 50}ms` }}
                    >
                      <ProductCard product={product} />
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center py-12">
                  <div className="w-24 h-24 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
                    <Filter className="w-12 h-12 text-gray-400" />
                  </div>
                  <h3 className="text-lg font-medium text-gray-900 mb-2">No products found</h3>
                  <p className="text-gray-600 mb-4">Try adjusting your filters to see more results</p>
                  <button
                    onClick={clearFilters}
                    className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors duration-200"
                  >
                    Clear Filters
                  </button>
                </div>
              )}
            </div>
          ) : (
            // All categories view
            <div className="space-y-12">
              {CATEGORIES.map(cat => (
                <section key={cat} className="space-y-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <h2 className="text-2xl font-bold text-gray-900">{cat}</h2>
                      <p className="text-gray-600">Explore our {cat.toLowerCase()} collection</p>
                    </div>
                    <a 
                      href={`/products?category=${encodeURIComponent(cat)}`}
                      className="flex items-center gap-2 px-4 py-2 text-blue-600 hover:text-blue-700 font-medium transition-colors duration-200"
                    >
                      View all
                      <ArrowUpDown className="w-4 h-4" />
                    </a>
                  </div>
                  
                  <div className="grid gap-6 grid-cols-1 sm:grid-cols-2 lg:grid-cols-4">
                    {grouped[cat]?.map((product, index) => (
                      <div 
                        key={product.id}
                        className="animate-fade-in-up"
                        style={{ animationDelay: `${index * 100}ms` }}
                      >
                        <ProductCard product={product} />
                      </div>
                    ))}
                  </div>
                  
                  {(!grouped[cat] || grouped[cat].length === 0) && (
                    <div className="text-center py-8 text-gray-500">
                      No items available in {cat} category yet.
                    </div>
                  )}
                </section>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}


