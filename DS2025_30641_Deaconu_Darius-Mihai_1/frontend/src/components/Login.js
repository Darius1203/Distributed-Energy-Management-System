import React, { useState } from 'react';
import authService from '../services/authService';
import { useNavigate, Link } from 'react-router-dom';

const Login = () => {
    const [username, setUsername] = useState('');
    const [password, setPassword] = useState('');
    const [error, setError] = useState('');
    const navigate = useNavigate();

    const handleLogin = async (e) => {
        e.preventDefault();
        setError('');

        try {
            const response = await authService.login(username, password);

            if (response.data.accessToken) {
                authService.saveToken(response.data.accessToken);

                window.location.reload();
            } else {
                setError('Login esuat. Raspuns neasteptat de la server.');
            }
        } catch (err) {
            setError('Nume de utilizator sau parola incorecta.');
            console.error('Eroare la login:', err);
        }
    };

    return (
        <div style={{padding: '50px'}}>
            <h2>Login</h2>
            <form onSubmit={handleLogin}>
                <div>
                    <label>Utilizator:</label>
                    <input
                        type="text"
                        value={username}
                        onChange={(e) => setUsername(e.target.value)}
                        required
                    />
                </div>
                <div style={{marginTop: '10px'}}>
                    <label>Parola:</label>
                    <input
                        type="password"
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        required
                    />
                </div>
                <button type="submit" style={{marginTop: '20px'}}>
                    Login
                </button>
                {error && <p style={{color: 'red'}}>{error}</p>}
            </form>

            <p>
                Nu ai cont? <Link to="/register">Creeaza unul acum</Link>
            </p>
        </div>
    );
};

export default Login;