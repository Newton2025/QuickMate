/**
 * Socket.IO connection manager.
 * Handles authenticated connections, room management, and event broadcasting.
 */
const { verifyToken } = require('./jwt');

/** @type {import('socket.io').Server | null} */
let io = null;

/** Map of userId → Set<socketId> for quick user lookup */
const userSockets = new Map();

/**
 * Initialize Socket.IO on the HTTP server.
 * @param {import('http').Server} httpServer
 * @returns {import('socket.io').Server}
 */
function initSocketIO(httpServer) {
  const { Server } = require('socket.io');

  io = new Server(httpServer, {
    cors: { origin: '*', methods: ['GET', 'POST'] },
    path: '/socket.io',
  });

  io.use((socket, next) => {
    const token = socket.handshake.auth?.token;
    if (!token) {
      return next(new Error('Authentication required'));
    }
    try {
      const payload = verifyToken(token);
      if (!payload.id || !payload.role) {
        return next(new Error('Invalid token'));
      }
      socket.userId = payload.id;
      socket.userRole = payload.role;
      next();
    } catch {
      next(new Error('Invalid or expired token'));
    }
  });

  io.on('connection', (socket) => {
    const { userId, userRole } = socket;

    // Track user sockets
    if (!userSockets.has(userId)) {
      userSockets.set(userId, new Set());
    }
    userSockets.get(userId).add(socket.id);

    // Join role-based room (all partners or all customers)
    socket.join(`role:${userRole}`);

    // Join user-specific room for targeted events
    socket.join(`user:${userId}`);

    socket.on('disconnect', () => {
      const sockets = userSockets.get(userId);
      if (sockets) {
        sockets.delete(socket.id);
        if (sockets.size === 0) {
          userSockets.delete(userId);
        }
      }
    });

    // Join a booking room (for tracking / chat)
    socket.on('booking:join', (bookingId) => {
      if (bookingId) {
        socket.join(`booking:${bookingId}`);
      }
    });

    // Leave a booking room
    socket.on('booking:leave', (bookingId) => {
      if (bookingId) {
        socket.leave(`booking:${bookingId}`);
      }
    });
  });

  return io;
}

/**
 * Get the Socket.IO server instance.
 * @returns {import('socket.io').Server | null}
 */
function getIO() {
  return io;
}

/**
 * Emit an event to a specific user (all their connected sockets).
 */
function emitToUser(userId, event, data) {
  if (io) {
    io.to(`user:${userId}`).emit(event, data);
  }
}

/**
 * Emit an event to all users of a specific role.
 */
function emitToRole(role, event, data) {
  if (io) {
    io.to(`role:${role}`).emit(event, data);
  }
}

/**
 * Emit an event to a booking room (both customer and partner in that booking).
 */
function emitToBooking(bookingId, event, data) {
  if (io) {
    io.to(`booking:${bookingId}`).emit(event, data);
  }
}

/**
 * Check if a user is currently connected.
 */
function isUserOnline(userId) {
  const sockets = userSockets.get(userId);
  return Boolean(sockets && sockets.size > 0);
}

module.exports = {
  initSocketIO,
  getIO,
  emitToUser,
  emitToRole,
  emitToBooking,
  isUserOnline,
};
