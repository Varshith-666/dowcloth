import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import morgan from 'morgan';
import mongoose from 'mongoose';
import authRoutes from './routes/auth.js';
import productRoutes from './routes/products.js';
import cartRoutes from './routes/cart.js';
import orderRoutes from './routes/orders.js';
import { errorHandler } from './utils/errorHandler.js';
import wishlistRoutes from './routes/wishlist.js';
import communityRoutes from './routes/community.js';
import chatRoutes from './routes/chat.js';
import searchRoutes from './routes/search.js';
import tryonRoutes from './routes/tryon.js';
import garmentsRoutes from './routes/garments.js';
import { createServer } from 'http';
import { Server as SocketIOServer } from 'socket.io';

const app = express();
const httpServer = createServer(app);
export const io = new SocketIOServer(httpServer, {
  cors: { origin: '*' },
});
io.on('connection', socket => {
  socket.on('like:post', data => io.emit('like:post', data));
});
app.use(cors());
app.use(express.json());
app.use(morgan('dev'));

app.get('/api/health', (req, res) => res.json({ ok: true }));
app.use('/api/auth', authRoutes);
app.use('/api/products', productRoutes);
app.use('/api/cart', cartRoutes);
app.use('/api/orders', orderRoutes);
app.use('/api/wishlist', wishlistRoutes);
app.use('/api/community', communityRoutes);
app.use('/api/chat', chatRoutes);
app.use('/api/search', searchRoutes);
app.use('/api/tryon', tryonRoutes);
app.use('/api/garments', garmentsRoutes);

app.use(errorHandler);

const MONGO_URI = process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/dowcloth';
let PORT = Number(process.env.PORT || 4000);

function startListen() {
  httpServer.listen(PORT, () => console.log(`server listening on ${PORT}`));
}

httpServer.on('error', err => {
  if ((err && (err).code) === 'EADDRINUSE') {
    console.warn(`Port ${PORT} in use, trying ${PORT + 1}...`);
    PORT += 1;
    setTimeout(startListen, 250);
  } else {
    console.error('Server error', err);
    process.exit(1);
  }
});

mongoose
  .connect(MONGO_URI)
  .then(() => {
    startListen();
  })
  .catch(err => {
    console.error('Mongo connection error', err);
    process.exit(1);
  });


