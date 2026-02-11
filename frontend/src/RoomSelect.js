import React from 'react';
import { useNavigate } from 'react-router-dom';

const rooms = [
  'devops',
  'cloud computing',
  'covid19',
  'sports',
  'nodeJS'
];

function RoomSelect() {
  const navigate = useNavigate();

  const handleJoin = (room) => {
    navigate(`/chat/${room}`);
  };

  const handleLogout = () => {
    window.localStorage.removeItem('chat_username');
    navigate('/login');
  };

  return (
    <div className="App">
      <header className="App-header">
        <h1>Select a Room</h1>
        <ul style={{ listStyle: 'none', padding: 0 }}>
          {rooms.map(room => (
            <li key={room} style={{ margin: '12px 0' }}>
              <button onClick={() => handleJoin(room)} style={{ padding: 10, width: 200 }}>{room}</button>
            </li>
          ))}
        </ul>
        <button onClick={handleLogout} style={{ padding: 10, marginTop: 32, background: '#dc3545', color: '#fff' }}>Logout</button>
      </header>
    </div>
  );
}

export default RoomSelect;
