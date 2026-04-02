import React, { useState } from 'react';
import authService from '../services/authService';
import { Link } from 'react-router-dom';

const Login = () => {
    const [username, setUsername] = useState('');
    const [password, setPassword] = useState('');
    const [error, setError] = useState('');

    const handleLogin = async (e) => {
        e.preventDefault();
        setError('');
        try {
            const response = await authService.login(username, password);
            if (response.data.accessToken) {
                authService.saveToken(response.data.accessToken);
                window.location.reload(); // Refresh pentru ca App.js sa redirectioneze
            } else {
                setError('Login esuat.');
            }
        } catch (err) {
            setError('User sau parola incorecte.');
        }
    };

    return (
        <div style={{ maxWidth: '400px', margin: '50px auto', padding: '20px', border: '1px solid #ccc', borderRadius: '8px' }}>
            <h2>Login</h2>
            <form onSubmit={handleLogin}>
                <div style={{ marginBottom: '10px' }}>
                    <label>Username:</label>
                    <input type="text" value={username} onChange={e => setUsername(e.target.value)} required style={{ width: '100%' }} />
                </div>
                <div style={{ marginBottom: '10px' }}>
                    <label>Parola:</label>
                    <input type="password" value={password} onChange={e => setPassword(e.target.value)} required style={{ width: '100%' }} />
                </div>
                <button type="submit" style={{ width: '100%', padding: '10px' }}>Autentificare</button>
                {error && <p style={{ color: 'red', marginTop: '10px' }}>{error}</p>}
            </form>
            <p style={{ marginTop: '20px' }}>
                Nu ai cont? <Link to="/register">Inregistreaza-te</Link>
            </p>
        </div>
    );
};

export default Login;