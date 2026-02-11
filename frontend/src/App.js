
import React, { useState } from 'react';
import { BrowserRouter as Router, Routes, Route, useNavigate } from 'react-router-dom';
import Login from './login';
import RoomSelect from './RoomSelect';
import Chat from './Chat';
import './App.css';

function RegisterPage() {
	const [form, setForm] = useState({ username: '', firstName: '', lastName: '', password: '' });
	const [message, setMessage] = useState('');
	const navigate = useNavigate();

	const handleChange = (e) => {
		setForm({ ...form, [e.target.name]: e.target.value });
	};

	const handleSubmit = async (e) => {
		e.preventDefault();
		setMessage('');
		try {
			const response = await fetch('http://localhost:3001/view/signup', {
				method: 'POST',
				headers: { 'Content-Type': 'application/json' },
				body: JSON.stringify(form),
			});
			const data = await response.json();
			if (response.ok) {
				setMessage('Registration successful!');
			} else {
				setMessage(data.error || 'Registration failed.');
			}
		} catch (err) {
			setMessage('Error connecting to server.');
		}
	};

	return (
		<div className="App">
			<header className="App-header">
				<h1>Register</h1>
				<form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', width: 300 }}>
					<input
						type="text"
						name="username"
						placeholder="Username"
						value={form.username}
						onChange={handleChange}
						required
						style={{ margin: '8px 0', padding: 8 }}
					/>
					<input
						type="text"
						name="firstName"
						placeholder="First Name"
						value={form.firstName}
						onChange={handleChange}
						required
						style={{ margin: '8px 0', padding: 8 }}
					/>
					<input
						type="text"
						name="lastName"
						placeholder="Last Name"
						value={form.lastName}
						onChange={handleChange}
						required
						style={{ margin: '8px 0', padding: 8 }}
					/>
					<input
						type="password"
						name="password"
						placeholder="Password"
						value={form.password}
						onChange={handleChange}
						required
						style={{ margin: '8px 0', padding: 8 }}
					/>
					<button type="submit" style={{ padding: 10, marginTop: 12 }}>Register</button>
				</form>
				{message && <p style={{ marginTop: 16 }}>{message}</p>}
				<button onClick={() => navigate('/login')} style={{ padding: 10, marginTop: 24 }}>Go to Login</button>
			</header>
		</div>
	);
}

function App() {
	return (
		<Router>
			<Routes>
				<Route path="/" element={<RegisterPage />} />
				<Route path="/login" element={<Login />} />
				<Route path="/rooms" element={<RoomSelect />} />
        <Route path="/chat/:room" element={<Chat />} />
			</Routes>
		</Router>
	);
}

export default App;
