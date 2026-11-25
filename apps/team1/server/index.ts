import path from 'path';
import dotenv from 'dotenv';
import http from 'http';
import express from 'express';
import { Server } from 'socket.io';
import { PrismaClient } from '../frontend/src/generated/prisma/client';
import { PrismaPg } from '@prisma/adapter-pg';

dotenv.config({
  path: path.resolve(process.cwd(), '../frontend/.env'),
});
dotenv.config();

const adapter = new PrismaPg({
  connectionString: process.env.DATABASE_URL!,
});

const prisma = new PrismaClient({ adapter });

const app = express();
app.use(express.json());

const server = http.createServer(app);

const io = new Server(server, {
  cors: { origin: '*' },
});

const socketToCall = new Map<
  string,
  { contractId: string; userId: string; userName: string }
>();
const callParticipants = new Map<
  string,
  Map<string, { socketId: string; userName: string }>
>();

io.on('connection', (socket) => {
  console.log('user connected:', socket.id);

  socket.on('join_room', (contractId: string) => {
    socket.join(contractId);
    console.log('[socket] join_room', {
      socketId: socket.id,
      contractId,
    });
  });

  socket.on('send_message', async ({ contractId, userId, content }) => {
    try {
      console.log('[socket] send_message received', {
        socketId: socket.id,
        contractId,
        userId,
        content,
      });

      const appUser = userId
        ? await prisma.user.findUnique({
            where: { clerkId: userId },
            select: { id: true },
          })
        : null;

      console.log('[socket] resolved app user', {
        clerkId: userId,
        appUserId: appUser?.id ?? null,
      });

      const message = await prisma.message.create({
        data: {
          contractId,
          userId: appUser?.id ?? null,
          content,
          type: 'TEXT',
        },
        include: {
          user: {
            select: { id: true, username: true, avatarUrl: true },
          },
        },
      });

      console.log('[socket] message saved', {
        id: message.id,
        contractId: message.contractId,
        userId: message.userId,
      });
      io.to(contractId).emit('receive_message', message);
      console.log('[socket] receive_message emitted', {
        contractId,
        messageId: message.id,
      });
    } catch (e) {
      console.error('send_message error:', e);
      socket.emit('error', 'Мессеж хадгалахад алдаа гарлаа');
    }
  });

  socket.on('join-call', ({ contractId, userId, userName }) => {
    socket.join(contractId);
    socketToCall.set(socket.id, { contractId, userId, userName });

    const participants = callParticipants.get(contractId) ?? new Map();
    callParticipants.set(contractId, participants);

    participants.set(userId, {
      socketId: socket.id,
      userName,
    });

    socket.emit('call-participants', {
      participants: Array.from(participants.entries())
        .filter(([participantId]) => participantId !== userId)
        .map(([participantId, participant]) => ({
          userId: participantId,
          user: { name: participant.userName },
        })),
    });

    socket.to(contractId).emit('user-joined-call', {
      userId,
      user: { name: userName },
    });
  });

  socket.on('leave-call', () => {
    const call = socketToCall.get(socket.id);
    if (!call) return;

    const participants = callParticipants.get(call.contractId);
    participants?.delete(call.userId);

    if (participants && participants.size === 0) {
      callParticipants.delete(call.contractId);
    }

    socket.leave(call.contractId);
    socketToCall.delete(socket.id);

    socket.to(call.contractId).emit('user-left-call', {
      userId: call.userId,
      userName: call.userName,
    });
  });

  socket.on('offer', ({ to, offer }) => {
    const participants = Array.from(callParticipants.values());
    const target = participants
      .map((room) => room.get(to))
      .find((participant) => participant);

    const source = socketToCall.get(socket.id);
    if (!target || !source) return;

    io.to(target.socketId).emit('offer', {
      from: source.userId,
      userName: source.userName,
      offer,
    });
  });

  socket.on('answer', ({ to, answer }) => {
    const participants = Array.from(callParticipants.values());
    const target = participants
      .map((room) => room.get(to))
      .find((participant) => participant);

    const source = socketToCall.get(socket.id);
    if (!target || !source) return;

    io.to(target.socketId).emit('answer', {
      from: source.userId,
      answer,
    });
  });

  socket.on('ice-candidate', ({ to, candidate }) => {
    const participants = Array.from(callParticipants.values());
    const target = participants
      .map((room) => room.get(to))
      .find((participant) => participant);

    const source = socketToCall.get(socket.id);
    if (!target || !source) return;

    io.to(target.socketId).emit('ice-candidate', {
      from: source.userId,
      candidate,
    });
  });

  socket.on('disconnect', () => {
    const call = socketToCall.get(socket.id);
    if (call) {
      const participants = callParticipants.get(call.contractId);
      participants?.delete(call.userId);

      if (participants && participants.size === 0) {
        callParticipants.delete(call.contractId);
      }

      socket.to(call.contractId).emit('user-left-call', {
        userId: call.userId,
        userName: call.userName,
      });

      socketToCall.delete(socket.id);
    }

    console.log('user disconnected:', socket.id);
  });
});

server.listen(5000, () => {
  console.log('Socket server running on http://localhost:5000');
});
