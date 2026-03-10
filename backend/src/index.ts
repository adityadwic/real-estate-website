import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import { createServer } from 'http';
import { Server } from 'socket.io';
import { PrismaClient } from '@prisma/client';
import authRoutes from './routes/auth';
import propertyRoutes from './routes/properties';
import chatRoutes from './routes/chat';

dotenv.config();

const app = express();
const server = createServer(app);
const io = new Server(server, {
  cors: {
    origin: '*', // For MVP portfolio project
    methods: ['GET', 'POST']
  }
});

const prisma = new PrismaClient();
const PORT = process.env.PORT || 5000;

app.use(cors());
app.use(express.json());

app.use('/api/auth', authRoutes);
app.use('/api/properties', propertyRoutes);
app.use('/api/chat', chatRoutes);

// Basic health check endpoint
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', message: 'HomeSpot API is running' });
});

// Socket.io for Real-time chat
io.on('connection', (socket) => {
  console.log('User connected:', socket.id);

  socket.on('chat:joinRoom', (roomId) => {
    socket.join(`room_${roomId}`);
    console.log(`User ${socket.id} joined room_${roomId}`);
  });

  socket.on('chat:sendMessage', async (data) => {
    // data: { roomId, senderId, messageText }
    try {
      const message = await prisma.message.create({
        data: {
          chatRoomId: data.roomId,
          senderId: data.senderId,
          messageText: data.messageText,
        },
        include: {
          sender: {
            select: { id: true, name: true, role: true }
          }
        }
      });
      // Broadcast to room
      io.to(`room_${data.roomId}`).emit('chat:newMessage', message);
    } catch (error) {
      console.error('Error saving message:', error);
    }
  });

  socket.on('disconnect', () => {
    console.log('User disconnected:', socket.id);
  });
});

server.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});
