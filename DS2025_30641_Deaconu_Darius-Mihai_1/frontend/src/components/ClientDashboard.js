import React, { useState, useEffect } from 'react';
import authService from '../services/authService';
import apiService from '../services/apiService';

const ClientDashboard = () => {
    const [devices, setDevices] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [username, setUsername] = useState('');

    useEffect(() => {
        const fetchClientData = async () => {
            try {
                const currentUsername = authService.getUsername();
                if (!currentUsername) {
                    throw new Error("Nu am putut gasi username-ul.");
                }
                setUsername(currentUsername);

                const userResponse = await apiService.get(`/api/users/username/${currentUsername}`);
                const personId = userResponse.data.id;

                const devicesResponse = await apiService.get(`/api/devices/person/${personId}`);

                setDevices(devicesResponse.data);
            } catch (err) {
                setError("Nu s-au putut incarca dispozitivele.");
                console.error(err);
            } finally {
                setLoading(false);
            }
        };

        fetchClientData();
    }, []);

    const handleLogout = () => {
        authService.logout();
        window.location.reload();
    };

    return (
        <div style={{ padding: '20px' }}>
            <h1>Panoul Clientului</h1>
            <p>Bine ai venit, <strong>{username}</strong>!</p>
            <button onClick={handleLogout}>Logout</button>
            <hr style={{ margin: '20px 0' }} />

            <h2>Dispozitivele Mele</h2>
            {loading && <p>Se incarca...</p>}
            {error && <p style={{ color: 'red' }}>{error}</p>}

            {!loading && devices.length === 0 && (
                <p>Nu aveti niciun dispozitiv alocat.</p>
            )}

            {devices.length > 0 && (
                <table border="1" cellPadding="5" style={{ borderCollapse: 'collapse' }}>
                    <thead>
                    <tr>
                        <th>Nume Dispozitiv</th>
                        <th>Adresa</th>
                        <th>Consum Maxim (kW)</th>
                        <th>Descriere</th>
                    </tr>
                    </thead>
                    <tbody>
                    {devices.map(device => (
                        <tr key={device.id}>
                            <td>{device.name}</td>
                            <td>{device.address}</td>
                            <td>{device.maximumEnergyConsumption}</td>
                            <td>{device.description}</td>
                        </tr>
                    ))}
                    </tbody>
                </table>
            )}
        </div>
    );
};

export default ClientDashboard;