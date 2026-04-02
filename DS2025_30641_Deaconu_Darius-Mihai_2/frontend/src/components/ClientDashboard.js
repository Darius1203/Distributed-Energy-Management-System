import React, { useState, useEffect } from 'react';
import authService from '../services/authService';
import apiService from '../services/apiService';
import {
    LineChart, Line, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer
} from 'recharts';

const ClientDashboard = () => {
    const [devices, setDevices] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [username, setUsername] = useState('');

    const [selectedDeviceId, setSelectedDeviceId] = useState(null);
    const [chartData, setChartData] = useState([]);
    const [selectedDate, setSelectedDate] = useState(new Date().toISOString().split('T')[0]);

    useEffect(() => {
        const fetchClientData = async () => {
            try {
                const currentUsername = authService.getUsername();
                if (!currentUsername) throw new Error("Nu am putut gasi username-ul.");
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

    const processHourlyData = (rawData) => {
        const hourlyMap = new Array(24).fill(0);

        rawData.forEach(m => {
            const date = new Date(m.timestamp);
            const hour = date.getHours();

            hourlyMap[hour] += m.measurementValue;
        });

        return hourlyMap.map((value, index) => ({
            hour: `${index}:00`,
            value: parseFloat(value.toFixed(2))
        }));
    };

    const fetchMeasurements = async (deviceId, date) => {
        try {
            const response = await apiService.get(`/api/monitoring/${deviceId}?date=${date}`);

            const aggregatedData = processHourlyData(response.data);

            setChartData(aggregatedData);
        } catch (err) {
            console.error("Eroare la incarcarea graficului:", err);
            alert("Nu s-au putut incarca datele de monitorizare.");
        }
    };

    const handleViewChart = (deviceId) => {
        setSelectedDeviceId(deviceId);
        fetchMeasurements(deviceId, selectedDate);
    };

    const handleDateChange = (e) => {
        const newDate = e.target.value;
        setSelectedDate(newDate);
        if (selectedDeviceId) {
            fetchMeasurements(selectedDeviceId, newDate);
        }
    };

    const handleLogout = () => {
        authService.logout();
        window.location.reload();
    };

    return (
        <div style={{ padding: '20px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <h1>Panoul Clientului - {username}</h1>
                <button onClick={handleLogout}>Logout</button>
            </div>
            <hr />

            <div style={{ display: 'flex', gap: '20px' }}>
                <div style={{ flex: 1 }}>
                    <h2>Dispozitivele Mele</h2>
                    {loading && <p>Se incarca...</p>}
                    {error && <p style={{ color: 'red' }}>{error}</p>}

                    {devices.length > 0 ? (
                        <table border="1" cellPadding="5" style={{ width: '100%', borderCollapse: 'collapse' }}>
                            <thead>
                            <tr>
                                <th>Nume</th>
                                <th>Adresa</th>
                                <th>Actiuni</th>
                            </tr>
                            </thead>
                            <tbody>
                            {devices.map(device => (
                                <tr key={device.id} style={{ background: selectedDeviceId === device.id ? '#e6f7ff' : 'white' }}>
                                    <td>{device.name}</td>
                                    <td>{device.address}</td>
                                    <td>
                                        <button onClick={() => handleViewChart(device.id)}>
                                            Vezi Consum
                                        </button>
                                    </td>
                                </tr>
                            ))}
                            </tbody>
                        </table>
                    ) : (
                        !loading && <p>Nu ai dispozitive asociate.</p>
                    )}
                </div>

                <div style={{ flex: 2, border: '1px solid #ccc', padding: '20px', borderRadius: '8px' }}>
                    <h2>Grafic Consum Orar</h2>

                    <div style={{ marginBottom: '20px' }}>
                        <label>Selecteaza Data: </label>
                        <input
                            type="date"
                            value={selectedDate}
                            onChange={handleDateChange}
                        />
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
                                    <Bar dataKey="value" fill="#8884d8" name="Consum (kWh)" />
                                </BarChart>
                            </ResponsiveContainer>
                        </div>
                    ) : (
                        <p>Selecteaza un dispozitiv din stanga pentru a vedea graficul.</p>
                    )}
                </div>
            </div>
        </div>
    );
};

export default ClientDashboard;