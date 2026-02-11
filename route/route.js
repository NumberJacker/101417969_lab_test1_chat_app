const express = require('express');
const User = require('../model/model.js');
const GroupChatMessage = require('../model/groupChat.js');
const PrivateChatMessage = require('../model/privateChat.js');
const app = express();

app.post('/view/signup', async (req, res) => {
    const { username, firstName, lastName, password } = req.body;
    try {
        const newUser = new User({ username, firstName, lastName, password });
        await newUser.save();
        res.status(201).json({ message: 'User registered successfully' });
    } catch (error) {
        res.status(400).json({ error: 'Error registering user', details: error.message });
    }
});

app.post('/view/login', async (req, res) => {
    const { username, password } = req.body;
    try {
        const user = await User.findOne({ username, password });
        if (user) {
            res.status(200).json({ message: 'Login successful' });
        } else {
            res.status(401).json({ error: 'Invalid credentials' });
        }
    } catch (error) {
        res.status(500).json({ error: 'Error during login', details: error.message });
    }
});

app.post('/view/groupchat', async (req, res) => {
    const { room, message, sender } = req.body;
    try {
        const newMessage = new GroupChatMessage({ room, message, from_user: sender });
        await newMessage.save();
        res.status(201).json({ message: 'Message sent successfully' });
    } catch (error) {
        res.status(400).json({ error: 'Error sending message', details: error.message });
    }
});

app.post('/view/privatechat', async (req, res) => {
    const { toUsername, message, sender } = req.body;
    try {
        const newMessage = new PrivateChatMessage({ to_user: toUsername, message, from_user: sender });
        await newMessage.save();
        res.status(201).json({ message: 'Private message sent successfully' });
    } catch (error) {
        res.status(400).json({ error: 'Error sending private message', details: error.message });
    }
});

app.get('/view/groupchat/:room', async (req, res) => {
    const { room } = req.params;
    try {
        const messages = await GroupChatMessage.find({ room }).sort({ timestamp: 1 });
        res.status(200).json(messages);
    } catch (error) {
        res.status(500).json({ error: 'Error fetching messages', details: error.message });
    }
});

app.get('/view/privatechat/:username', async (req, res) => {
    const { username } = req.params;
    try {
        const messages = await PrivateChatMessage.find({ to_user: username }).sort({ timestamp: 1 });
        res.status(200).json(messages);
    } catch (error) {
        res.status(500).json({ error: 'Error fetching private messages', details: error.message });
    }
});

module.exports = app;