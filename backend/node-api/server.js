const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');
const compression = require('compression');
const { Server } = require('socket.io');
const http = require('http');
const dotenv = require('dotenv');

dotenv.config();

const app = express();
const server = http.createServer(app);
const io = new Server(server, {
  cors: {
    origin: "*",
    methods: ["GET", "POST"]
  }
});

// Middleware
app.use(helmet());
app.use(cors());
app.use(compression());
app.use(morgan('combined'));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Health check
app.get('/health', (req, res) => {
  res.json({ status: 'OK', timestamp: new Date() });
});

// API Routes
app.use('/api/auth', (req, res) => res.json({ message: 'Auth endpoint' }));
app.use('/api/products', (req, res) => res.json({ message: 'Products endpoint' }));
app.use('/api/vendors', (req, res) => res.json({ message: 'Vendors endpoint' }));
app.use('/api/orders', (req, res) => res.json({ message: 'Orders endpoint' }));
app.use('/api/payments', (req, res) => res.json({ message: 'Payments endpoint' }));
app.use('/api/chat', (req, res) => res.json({ message: 'Chat endpoint' }));

// WebSocket connection
io.on('connection', (socket) => {
  console.log('New client connected:', socket.id);
  
  socket.on('join-order-room', (orderId) => {
    socket.join(`order-${orderId}`);
    console.log(`Socket ${socket.id} joined order-${orderId}`);
  });
  
  socket.on('send-message', (data) => {
    io.to(`chat-${data.chatId}`).emit('new-message', data);
  });
  
  socket.on('disconnect', () => {
    console.log('Client disconnected:', socket.id);
  });
});

const PORT = process.env.PORT || 3000;
server.listen(PORT, () => {
  console.log(`🚀 Node API running on port ${PORT}`);
  console.log(`📡 WebSocket server ready`);
});
