import 'dotenv/config';
import mongoose from 'mongoose';
import Product from './models/Product.js';

const MONGO_URI = process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/dowcloth';

async function main() {
  await mongoose.connect(MONGO_URI);
  await Product.deleteMany({});
  const categories = ['Men','Women','Kids','Athleisure','Formal','Casual'];
  const baseByCategory = {
    Men: { name: 'Essential Crew Tee', description: 'Soft cotton tee', price: 999, sizes: ['S','M','L','XL'], colors: ['black','white','navy'], imageUrl: 'https://images.unsplash.com/photo-1520974749544-2f8a3f5f5b39?q=80&w=1200&auto=format&fit=crop', rating: 4.5 },
    Women: { name: 'Floral Midi Dress', description: 'Flowy silhouette', price: 2499, sizes: ['S','M','L'], colors: ['red','green','blue'], imageUrl: 'https://images.unsplash.com/photo-1520975892165-5f0b9f3a1a1f?q=80&w=1200&auto=format&fit=crop', rating: 4.8 },
    Kids: { name: 'Kids Hoodie', description: 'Warm cozy hoodie', price: 1299, sizes: ['XS','S','M'], colors: ['yellow','blue'], imageUrl: 'https://images.unsplash.com/photo-1516822003754-cca485356ecb?q=80&w=1200&auto=format&fit=crop', rating: 4.6 },
    Athleisure: { name: 'Athleisure Joggers', description: 'Moisture-wicking joggers', price: 1699, sizes: ['S','M','L','XL'], colors: ['gray','black'], imageUrl: 'https://images.unsplash.com/photo-1490481651871-ab68de25d43d?q=80&w=1200&auto=format&fit=crop', rating: 4.2 },
    Formal: { name: 'Classic Oxford Shirt', description: 'Crisp button-down', price: 1999, sizes: ['S','M','L','XL'], colors: ['white','blue'], imageUrl: 'https://images.unsplash.com/photo-1540575467063-178a50c2df87?q=80&w=1200&auto=format&fit=crop', rating: 4.1 },
    Casual: { name: 'Overshirt', description: 'Relaxed overshirt', price: 1599, sizes: ['S','M','L','XL'], colors: ['olive','beige'], imageUrl: 'https://images.unsplash.com/photo-1512436991641-6745cdb1723f?q=80&w=1200&auto=format&fit=crop', rating: 4.3 },
  };
  const perCategory = 8;
  const products = [];
  let idx = 0;
  for (const cat of categories) {
    const base = baseByCategory[cat];
    for (let i = 0; i < perCategory; i++) {
      const priceDelta = (i % 5) * 100;
      products.push({
        ...base,
        name: `${base.name} ${i + 1}`,
        price: base.price + priceDelta,
        stock: 5 + (i % 8),
        category: cat,
        imageUrl: `${base.imageUrl}&sig=${idx + 1}`,
        rating: Math.round(((base.rating || 4) + ((i % 5) * 0.1)) * 10) / 10,
      });
      idx++;
    }
  }
  await Product.insertMany(products);
  console.log('Seeded products');
  await mongoose.disconnect();
}

main().catch(err => { console.error(err); process.exit(1); });


