const mongoose = require('mongoose');

const userSchema = new mongoose.Schema({
    from_user: { type: String, required: true },
    to_user: { type: String, required: true },
    message: { type: String, required: true },
    date_sent: { type: Date, default: Date.now }
});

const PrivateChatMessage = mongoose.model('PrivateChatMessage', userSchema);

module.exports = PrivateChatMessage;