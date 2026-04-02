import React, { useState } from 'react';
import authService from '../services/authService';
import { useNavigate, Link } from 'react-router-dom';

const Register = () => {
    const [username, setUsername] = useState('');
    const [password, setPassword] = useState('');
    const [role, setRole] = useState('CLIENT');
    const [error, setError] = useState('');
    const [success, setSuccess] = useState('');
    const navigate = useNavigate();

    const handleRegister = async (e) => {
        e.preventDefault();
        setError('');
        setSuccess('');

        try {
            await authService.register(username, password, role);

            setSuccess('Inregistrare reusita! Vei fi redirectionat la login...');

            setTimeout(() => {
                navigate('/login');
            }, 2000);

        } catch (err) {

            console.error('Eroare la inregistrare:', err);

            if (err.response) {

                if (err.response.status === 500) {

                    setError('Inregistrarea a esuat: Acest nume de utilizator este DEJA FOLOSIT.');
                } else if (err.response.status === 400) {
                    setError('Date invalide. Verifica campurile.');
                } else {
                    setError(`Eroare de la server: ${err.response.status} ${err.response.statusText}`);
                }
            } else if (err.request) {
                setError('Eroare de rețea: Serverul nu răspunde.');
            } else {
                setError(`Eroare: ${err.message}`);
            }
        }
    };

    return (
        <div style={{ padding: '50px' }}>
            <h2>Inregistrare Cont Nou</h2>
            <form onSubmit={handleRegister}>
                <div>
                    <label>Utilizator:</label>
                    <input
                        type="text"
                        value={username}
                        onChange={(e) => setUsername(e.target.value)}
                        required
                    />
                </div>
                <div style={{ marginTop: '10px' }}>
                    <label>Parola:</label>
                    <input
                        type="password"
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        required
                    />
                </div>
                <div style={{ marginTop: '10px' }}>
                    <label>Rol:</label>
                    <select value={role} onChange={(e) => setRole(e.target.value)}>
                        <option value="CLIENT">Client</option>
                        <option value="ADMIN">Administrator</option>
                    </select>
                </div>
                <button type="submit" style={{ marginTop: '20px' }}>
                    Inregistrare
                </button>
                {error && <p style={{ color: 'red' }}>{error}</p>}
                {success && <p style={{ color: 'green' }}>{success}</p>}
            </form>
            <p>
                Ai deja cont? <Link to="/login">Autentifica-te</Link>
            </p>
        </div>
    );
};

export default Register;