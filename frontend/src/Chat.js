import React, { useState, useEffect, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { io } from 'socket.io-client';
import './App.css';

function Chat() {
  const SOCKET_SERVER_URL = 'http://localhost:3001';
  const { room } = useParams();
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState('');
  const [users, setUsers] = useState([]);
  const [privateRecipient, setPrivateRecipient] = useState('');
  const [username, setUsername] = useState('');
  const navigate = useNavigate();
  const socketRef = useRef();

  useEffect(() => {
    let uname = window.localStorage.getItem('chat_username');
    if (!uname) {
      uname = prompt('Enter your username for chat:') || 'Anonymous';
      window.localStorage.setItem('chat_username', uname);
    }
    setUsername(uname);

    fetch(`http://localhost:3001/view/groupchat/${room}`)
      .then(res => res.json())
      .then(data => {
        setMessages(data.map(msg => ({
          text: msg.message,
          sender: msg.from_user,
          type: 'group'
        })));
      });

    socketRef.current = io(SOCKET_SERVER_URL);
    socketRef.current.emit('joinRoom', { room, username: uname });

    socketRef.current.on('chatMessage', ({ message, sender, type, to }) => {
      setMessages((prev) => [
        ...prev,
        { text: message, sender, type, to }
      ]);
    });

    socketRef.current.on('userList', (userList) => {
      setUsers(userList.filter(u => u !== uname));
    });

    return () => {
      socketRef.current.disconnect();
    };
  }, [room, navigate]);

  useEffect(() => {
    if (privateRecipient) {
      fetch(`http://localhost:3001/view/privatechat/${username}/${privateRecipient}`)
        .then(res => res.json())
        .then(data => {
          setMessages(data.map(msg => ({
            text: msg.message,
            sender: msg.from_user,
            type: 'private',
            to: msg.to_user
          })));
        });
    } else {
      fetch(`http://localhost:3001/view/groupchat/${room}`)
        .then(res => res.json())
        .then(data => {
          setMessages(data.map(msg => ({
            text: msg.message,
            sender: msg.from_user,
            type: 'group'
          })));
        });
    }
  }, [privateRecipient, room, username]);

  const handleSend = async (e) => {
    e.preventDefault();
    if (input.trim()) {
      if (privateRecipient) {
        socketRef.current.emit('privateMessage', {
          toUsername: privateRecipient,
          message: input,
          sender: username
        });
        await fetch('http://localhost:3001/view/privatechat', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            toUsername: privateRecipient,
            message: input,
            sender: username
          })
        });
      } else {
        socketRef.current.emit('chatMessage', {
          room,
          message: input,
          sender: username
        });
        await fetch('http://localhost:3001/view/groupchat', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            room,
            message: input,
            sender: username
          })
        });
      }
      setInput('');
    }
  };

  const handleLeave = () => {
    navigate('/rooms');
  };

  return (
    <div className="App">
      <header className="App-header">
        <h1>Room: {room}</h1>
        <div style={{ marginBottom: 16 }}>
          <strong>Users in room:</strong>
          <ul style={{ listStyle: 'none', padding: 0 }}>
            {users.map(u => (
              <li key={u}>
                <button
                  style={{ margin: 2, padding: 4, background: privateRecipient === u ? '#007bff' : '#eee', color: privateRecipient === u ? '#fff' : '#000' }}
                  onClick={() => setPrivateRecipient(privateRecipient === u ? '' : u)}
                >
                  {u} {privateRecipient === u ? '(Private)' : ''}
                </button>
              </li>
            ))}
          </ul>
          {privateRecipient && <div style={{ color: '#007bff' }}>Private messaging: {privateRecipient}</div>}
        </div>
        <div style={{ minHeight: 200, width: 300, border: '1px solid #ccc', marginBottom: 16, padding: 8 }}>
          {messages.map((msg, idx) => (
            <div key={idx} style={{ margin: '8px 0', color: msg.type === 'private' ? '#007bff' : '#fff' }}>
              <strong>{msg.sender}{msg.type === 'private' ? ' (private)' : ''}{msg.to ? ` → ${msg.to}` : ''}:</strong> {msg.text}
            </div>
          ))}
        </div>
        <form onSubmit={handleSend} style={{ display: 'flex', flexDirection: 'column', width: 300 }}>
          <input
            type="text"
            value={input}
            onChange={e => setInput(e.target.value)}
            placeholder={privateRecipient ? `Private to ${privateRecipient}` : 'Type your message...'}
            style={{ margin: '8px 0', padding: 8 }}
            required
          />
          <button type="submit" style={{ padding: 10 }}>{privateRecipient ? 'Send Private' : 'Send'}</button>
        </form>
        <button onClick={handleLeave} style={{ padding: 10, marginTop: 24 }}>Leave Room</button>
      </header>
    </div>
  );
}

export default Chat;