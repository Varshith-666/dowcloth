import { Heart, Star, ShoppingCart, Eye } from 'lucide-react';
import { Link } from 'react-router-dom';
import { Product } from '../store/Store';
import { useStore } from '../store/Store';

export default function ProductCard({ product }: { product: Product }) {
  const { addToWishlist, removeFromWishlist, wishlist, addToCart } = useStore();
  const wished = wishlist.some(p => p.id === product.id);

  return (
    <div className="group border rounded-xl overflow-hidden bg-white transition-all duration-300 hover:shadow-xl hover:-translate-y-1">
      <div className="relative aspect-square overflow-hidden">
        <img 
          src={product.imageUrl} 
          alt={product.name} 
          className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105" 
        />
        <div className="absolute inset-0 bg-black bg-opacity-0 group-hover:bg-opacity-10 transition-all duration-300" />
        
        {/* Quick Actions Overlay */}
        <div className="absolute top-3 right-3 opacity-0 group-hover:opacity-100 transition-opacity duration-300">
          <button
            className={`p-2 rounded-full shadow-lg backdrop-blur-sm ${
              wished 
                ? 'bg-pink-500 text-white' 
                : 'bg-white/90 text-gray-700 hover:bg-pink-500 hover:text-white'
            } transition-colors duration-200`}
            onClick={() => (wished ? removeFromWishlist(product.id) : addToWishlist(product))}
            aria-label="Toggle wishlist"
          >
            <Heart className={`w-4 h-4 ${wished ? 'fill-current' : ''}`} />
          </button>
        </div>

        {/* Product Tags */}
        {product.tags && product.tags.length > 0 && (
          <div className="absolute top-3 left-3 flex gap-1">
            {product.tags.map((tag, index) => (
              <span 
                key={index}
                className={`px-2 py-1 text-xs font-medium rounded-full ${
                  tag === 'best-seller' 
                    ? 'bg-green-500 text-white' 
                    : tag === 'premium' 
                    ? 'bg-purple-500 text-white'
                    : 'bg-blue-500 text-white'
                }`}
              >
                {tag === 'best-seller' ? 'Best Seller' : tag === 'premium' ? 'Premium' : tag}
              </span>
            ))}
          </div>
        )}

        {/* Quick View Button */}
        <div className="absolute bottom-3 left-1/2 transform -translate-x-1/2 opacity-0 group-hover:opacity-100 transition-opacity duration-300">
          <Link 
            to={`/products/${product.id}`}
            className="flex items-center gap-2 px-4 py-2 bg-white/90 backdrop-blur-sm text-gray-700 rounded-full shadow-lg hover:bg-white hover:shadow-xl transition-all duration-200"
          >
            <Eye className="w-4 h-4" />
            <span className="text-sm font-medium">Quick View</span>
          </Link>
        </div>
      </div>

      <div className="p-4 space-y-3">
        <div className="space-y-2">
          <h3 className="font-semibold text-gray-900 line-clamp-1 group-hover:text-blue-600 transition-colors duration-200">
            {product.name}
          </h3>
          <p className="text-sm text-gray-600 line-clamp-2 leading-relaxed">
            {product.description}
          </p>
        </div>

        {/* Rating */}
        {product.rating && (
          <div className="flex items-center gap-1">
            <div className="flex items-center">
              {[...Array(5)].map((_, i) => (
                <Star 
                  key={i} 
                  className={`w-3 h-3 ${
                    i < Math.floor(product.rating!) 
                      ? 'text-yellow-400 fill-current' 
                      : 'text-gray-300'
                  }`} 
                />
              ))}
            </div>
            <span className="text-xs text-gray-500 ml-1">({product.rating})</span>
          </div>
        )}

        {/* Price and Actions */}
        <div className="flex items-center justify-between">
          <div className="space-y-1">
            <span className="text-lg font-bold text-gray-900">₹{product.price.toLocaleString()}</span>
            <div className="flex gap-1">
              {product.colors.slice(0, 3).map((color, index) => (
                <div 
                  key={index}
                  className="w-3 h-3 rounded-full border border-gray-200"
                  style={{ backgroundColor: color === 'white' ? '#ffffff' : color === 'black' ? '#000000' : color }}
                  title={color}
                />
              ))}
              {product.colors.length > 3 && (
                <span className="text-xs text-gray-500">+{product.colors.length - 3}</span>
              )}
            </div>
          </div>
          
          <div className="flex gap-2">
            <button 
              className="p-2 rounded-lg bg-blue-600 text-white hover:bg-blue-700 transition-colors duration-200 shadow-md hover:shadow-lg"
              onClick={() => addToCart({ product, size: product.sizes[0], color: product.colors[0], quantity: 1 })}
              title="Add to Cart"
            >
              <ShoppingCart className="w-4 h-4" />
            </button>
            <Link 
              to={`/try-on?productId=${encodeURIComponent(product.id)}`}
              className="p-2 rounded-lg bg-purple-600 text-white hover:bg-purple-700 transition-colors duration-200 shadow-md hover:shadow-lg"
              title="Try On"
            >
              <Eye className="w-4 h-4" />
            </Link>
          </div>
        </div>

        {/* Size Options */}
        <div className="flex gap-1">
          {product.sizes.slice(0, 4).map((size) => (
            <span 
              key={size}
              className="px-2 py-1 text-xs bg-gray-100 text-gray-600 rounded hover:bg-gray-200 transition-colors duration-200"
            >
              {size}
            </span>
          ))}
          {product.sizes.length > 4 && (
            <span className="px-2 py-1 text-xs text-gray-500">+{product.sizes.length - 4}</span>
          )}
        </div>
      </div>
    </div>
  );
}


