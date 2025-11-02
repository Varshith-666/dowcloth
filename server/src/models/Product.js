import mongoose from 'mongoose';

const productSchema = new mongoose.Schema(
  {
    name: { type: String, required: true },
    description: { type: String, required: true },
    price: { type: Number, required: true },
    stock: { type: Number, default: 10 },
    category: { type: String, required: true },
    sizes: [{ type: String }],
    colors: [{ type: String }],
    imageUrl: { type: String, required: true },
    rating: { type: Number, default: 0 },
    tags: [{ type: String }],
  },
  { timestamps: true }
);

export default mongoose.model('Product', productSchema);


