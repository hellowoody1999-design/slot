// Casino Slot Game Server
require('dotenv').config();
const path = require('path');
const express = require('express');
const http = require('http');
const { Server } = require('socket.io');

const app = express();
const server = http.createServer(app);
const io = new Server(server, {
    cors: { origin: '*' }
});

const PORT = process.env.PORT || 3000;

// In-memory state for giveaway functionality
let participants = new Map(); // socketId -> { name, joinedAt }
let entries = new Set(); // unique names currently in draw
let isOpen = true; // join window
let lastWinner = null;

// Static files
app.use(express.static(path.join(__dirname, 'public')));

// Health check endpoint
app.get('/health', (_req, res) => res.json({ ok: true }));

// Main route redirects to games page
app.get('/', (req, res) => {
    res.redirect('/games.html');
});

// Socket.IO connection handling
io.on('connection', (socket) => {
    // Send initial state
    socket.emit('state', serializeState());

    // Participant joins with a name
    socket.on('join', (nameRaw, cb) => {
        const name = sanitizeName(nameRaw);
        if (typeof cb !== 'function') cb = () => {};
        if (!isOpen) {
            cb({ ok: false, error: 'Регистрация закрыта' });
            return;
        }
        if (!name) {
            cb({ ok: false, error: 'Введите имя' });
            return;
        }
        if (name.length > 40) {
            cb({ ok: false, error: 'Имя слишком длинное' });
            return;
        }
        participants.set(socket.id, { name, joinedAt: Date.now() });
        entries.add(name);
        io.emit('state', serializeState());
        cb({ ok: true });
    });

    // Allow client to leave
    socket.on('leave', () => {
        const info = participants.get(socket.id);
        if (info) {
            participants.delete(socket.id);
            recountEntries();
            io.emit('state', serializeState());
        }
    });

    // Admin toggles registration
    socket.on('admin:toggle', (val) => {
        if (!isAdmin(socket)) return;
        isOpen = Boolean(val);
        io.emit('state', serializeState());
    });

    // Admin clears all
    socket.on('admin:reset', () => {
        if (!isAdmin(socket)) return;
        participants.clear();
        entries.clear();
        lastWinner = null;
        isOpen = true;
        io.emit('state', serializeState());
    });

    // Admin removes a name
    socket.on('admin:remove', (name) => {
        if (!isAdmin(socket)) return;
        entries.delete(name);
        io.emit('state', serializeState());
    });

    // Admin draws a random winner
    socket.on('admin:draw', () => {
        if (!isAdmin(socket)) return;
        const list = Array.from(entries);
        if (list.length === 0) {
            io.to(socket.id).emit('admin:notify', { type: 'error', message: 'Нет участников' });
            return;
        }
        const idx = Math.floor(Math.random() * list.length);
        const winner = list[idx];
        lastWinner = winner;
        // Keep winner in list by default; to do elimination use remove
        io.emit('winner', { winner });
    });

    socket.on('disconnect', () => {
        const info = participants.get(socket.id);
        if (info) {
            participants.delete(socket.id);
            recountEntries();
            io.emit('state', serializeState());
        }
    });
});

function recountEntries() {
    entries = new Set(Array.from(participants.values()).map(p => p.name));
}

function sanitizeName(s) {
    if (typeof s !== 'string') return '';
    return s.replace(/[\n\r\t]/g, ' ').trim();
}

function serializeState() {
    return {
        isOpen,
        participants: Array.from(entries),
        count: entries.size,
        lastWinner,
    };
}

function isAdmin(socket) {
    // Simple shared secret via query (?key=...) for demo purposes only
    const key = socket.handshake.auth && socket.handshake.auth.key;
    const expected = process.env.ADMIN_KEY || 'secret123';
    return key === expected;
}

server.listen(PORT, () => {
    console.log(`🎰 Casino Slot Game server running on http://localhost:${PORT}`);
    console.log(`📱 Games portal: http://localhost:${PORT}/games.html`);
    console.log(`🎰 Slot machine: http://localhost:${PORT}/slot.html`);
    console.log(`🎲 Giveaway: http://localhost:${PORT}/index.html`);
    console.log(`⚙️  Admin panel: http://localhost:${PORT}/admin.html`);
});
