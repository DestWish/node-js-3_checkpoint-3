const express = require('express');
const app = express();
const io = require('socket.io')(app.listen(3000));

const path = require('path');


app.use(express.static(__dirname));

app.get('/', (req, res) => {
    res.sendFile(path.join(__dirname, 'index.html'));
});

const users = {}; 

io.sockets.on('connection', (socket) => {
    console.log('Кто-то присоединился:', socket.id);

    socket.on('introduce', ({ name, color }) => {
        users[socket.id] = { name, color };

        const allNames = Object.values(users).map(u => u.name);

        if (allNames.length === 1) {
            socket.emit('message', { system: true, text: 'Добро пожаловать. Вы первый в чате.' });
        } else {
            socket.emit('message', { system: true, text: `Добро пожаловать. В чате уже присутствуют: ${allNames.filter(n => n !== name).join(', ')}.` });
        }

        socket.broadcast.emit('message', { system: true, text: `К нам присоединился ${name}.` });

        io.emit('users', users);
    });

    socket.on('chatMessage', (text) => {
        const user = users[socket.id];
        if (!user) return;

        io.emit('message', { user: user.name, color: user.color, text });
    });

    socket.on('disconnect', () => {
        const user = users[socket.id];
        if (user) {
            io.emit('message', { system: true, text: `${user.name} нас покинул.` });
            delete users[socket.id];
            io.emit('users', users);
        }
    });
});
