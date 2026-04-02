import React, { useState, useEffect } from 'react';
import authService from '../services/authService';
import apiService from '../services/apiService';
import ChatComponent from './ChatComponent';
import {
    BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer
} from 'recharts';

const ClientDashboard = () => {
    const [devices, setDevices] = useState([]);
    const [username, setUsername] = useState('');
    const [userId, setUserId] = useState(null); // ID-ul real (UUID)
    const [selectedDeviceId, setSelectedDeviceId] = useState(null);
    const [chartData, setChartData] = useState([]);
    const [selectedDate, setSelectedDate] = useState(new Date().toISOString().split('T')[0]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const init = async () => {
            try {
                const user = authService.getUsername();
                setUsername(user);

                const userRes = await apiService.get(`/api/users/username/${user}`);
                const id = userRes.data.id;
                setUserId(id);

                const devicesRes = await apiService.get(`/api/devices/person/${id}`);
                setDevices(devicesRes.data);
            } catch (err) {
                console.error("Eroare la incarcarea datelor:", err);
            } finally {
                setLoading(false);
            }
        };
        init();
    }, []);

    const fetchMeasurements = async (deviceId, date) => {
        try {
            const res = await apiService.get(`/api/monitoring/${deviceId}?date=${date}`);
            processChartData(res.data);
        } catch (err) {
            console.error("Eroare la fetch masuratori:", err);
            setChartData([]);
        }
    };

    const processChartData = (data) => {
        const hours = Array.from({ length: 24 }, (_, i) => ({ hour: i, value: 0 }));
        data.forEach(m => {
            const h = new Date(m.timestamp).getHours();
            if (hours[h]) hours[h].value += m.measurementValue;
        });
        setChartData(hours);
    };

    const handleDeviceSelect = (id) => {
        setSelectedDeviceId(id);
        fetchMeasurements(id, selectedDate);
    };

    const handleDateChange = (e) => {
        setSelectedDate(e.target.value);
        if (selectedDeviceId) fetchMeasurements(selectedDeviceId, e.target.value);
    };

    const handleLogout = () => {
        authService.logout();
        window.location.reload();
    };

    return (
        <div style={{ padding: '20px', display: 'flex', flexDirection: 'column', minHeight: '100vh' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '20px', borderBottom: '1px solid #ccc', paddingBottom: '10px' }}>
                <div>
                    <h1>Panou Client</h1>
                    <h3>Salut, {username}!</h3>
                    {userId && <p style={{fontSize: '12px', color: '#555', fontFamily: 'monospace'}}>UUID-ul tau: <strong>{userId}</strong> (Da-l adminului pentru chat)</p>}
                </div>
                <button onClick={handleLogout} style={{ height: '40px', background: '#dc3545', color: 'white', border: 'none', padding: '0 20px', cursor: 'pointer' }}>Logout</button>
            </div>

            <div style={{ display: 'flex', flex: 1, gap: '20px' }}>
                <div style={{ width: '300px', borderRight: '1px solid #ccc', paddingRight: '10px' }}>
                    <h3>Dispozitivele Mele</h3>
                    {loading ? <p>Se incarca...</p> : (
                        <ul style={{ listStyle: 'none', padding: 0 }}>
                            {devices.length === 0 && <p>Nu ai dispozitive.</p>}
                            {devices.map(dev => (
                                <li key={dev.id}
                                    onClick={() => handleDeviceSelect(dev.id)}
                                    style={{
                                        padding: '15px', border: '1px solid #ddd', marginBottom: '10px',
                                        cursor: 'pointer', borderRadius: '5px',
                                        backgroundColor: selectedDeviceId === dev.id ? '#e3f2fd' : 'white',
                                        boxShadow: '0 2px 4px rgba(0,0,0,0.05)'
                                    }}>
                                    <div style={{fontWeight: 'bold', fontSize: '16px'}}>{dev.name}</div>
                                    <div style={{color: '#666', fontSize: '14px'}}>{dev.address}</div>
                                    <div style={{marginTop: '5px', fontSize: '12px', color: 'blue'}}>Max: {dev.maximumEnergyConsumption} kWh</div>
                                </li>
                            ))}
                        </ul>
                    )}
                </div>

                <div style={{ flex: 1, padding: '10px' }}>
                    <h3>Consum Energetic</h3>
                    <div style={{ marginBottom: '20px' }}>
                        <label>Data: </label>
                        <input type="date" value={selectedDate} onChange={handleDateChange} style={{padding: '5px'}}/>
                    </div>

                    {selectedDeviceId ? (
                        <div style={{ width: '100%', height: 400 }}>
                            <ResponsiveContainer>
                                <BarChart data={chartData}>
                                    <CartesianGrid strokeDasharray="3 3" />
                                    <XAxis dataKey="hour" />
                                    <YAxis label={{ value: 'kWh', angle: -90, position: 'insideLeft' }} />
                                    <Tooltip />
                                    <Legend />
                                    <Bar dataKey="value" fill="#82ca9d" name="Consum (kWh)" />
                                </BarChart>
                            </ResponsiveContainer>
                        </div>
                    ) : (
                        <div style={{padding: '50px', textAlign: 'center', color: '#888', border: '2px dashed #ccc', borderRadius: '10px'}}>
                            Selecteaza un dispozitiv din stanga pentru a vedea graficul.
                        </div>
                    )}
                </div>
            </div>

            {userId && (
                <ChatComponent currentUserRole="CLIENT" currentUserId={userId} />
            )}
        </div>
    );
};

export default ClientDashboard;