
const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const Router = require('./route/route.js');
const SERVER_PORT = process.env.PORT || 3001;

const app = express();
app.use(express.json());
app.use(cors());


const DB_CONNECTION = `mongodb+srv://HenryWagner:abneio6j1mGU7aqX@nodecluster.2zthfu0.mongodb.net/serverUsers?appName=NodeCluster`

mongoose.connect(DB_CONNECTION).then(success => {
  console.log('Success Mongodb connection')
}).catch(err => {
  console.log('Error Mongodb connection')
  console.error(err)
});

app.use(Router);


const http = require('http');
const server = http.createServer(app);
const { Server } = require('socket.io');
const io = new Server(server, {
  cors: {
    origin: '*',
  }
});


const users = {};

io.on('connection', (socket) => {
  socket.on('joinRoom', ({ room, username }) => {
    socket.join(room);
    users[socket.id] = { username, room };
    const usersInRoom = Object.values(users)
      .filter(u => u.room === room)
      .map(u => u.username);
    io.to(room).emit('userList', usersInRoom);
  });

  socket.on('chatMessage', ({ room, message, sender }) => {
    io.to(room).emit('chatMessage', { message, sender, type: 'group' });
  });

  socket.on('privateMessage', ({ toUsername, message, sender }) => {
    const recipientSocketId = Object.entries(users)
      .find(([id, u]) => u.username === toUsername)?.[0];
    if (recipientSocketId) {
      io.to(recipientSocketId).emit('chatMessage', { message, sender, type: 'private' });
      socket.emit('chatMessage', { message, sender, type: 'private', to: toUsername });
    }
  });

  socket.on('disconnect', () => {
    const user = users[socket.id];
    if (user) {
      const { room } = user;
      delete users[socket.id];
      const usersInRoom = Object.values(users)
        .filter(u => u.room === room)
        .map(u => u.username);
      io.to(room).emit('userList', usersInRoom);
    }
  });
});

server.listen(SERVER_PORT, () => { console.log('Server is running...') });