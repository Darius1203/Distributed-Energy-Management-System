import React, { useState, useEffect } from 'react';
import authService from '../services/authService';
import apiService from '../services/apiService';

const UserManagement = ({ users, fetchUsers }) => {
    const initialFormState = { name: '', address: '', age: 0, username: '', password: '', role: 'CLIENT' };
    const [formData, setFormData] = useState(initialFormState);
    const [isEditing, setIsEditing] = useState(false);
    const [currentUserId, setCurrentUserId] = useState(null);
    const [error, setError] = useState('');

    const handleInputChange = (e) => {
        const { name, value } = e.target;
        let finalValue = value;
        if (name === 'age') {
            finalValue = parseInt(value, 10);
            if (isNaN(finalValue)) finalValue = 0;
        }
        setFormData(prevState => ({ ...prevState, [name]: finalValue }));
    };

    const clearForm = () => {
        setFormData(initialFormState);
        setIsEditing(false);
        setCurrentUserId(null);
        setError('');
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');
        const payload = { ...formData, age: parseInt(formData.age, 10) || 0 };

        try {
            if (isEditing) {
                await apiService.put(`/api/users/${currentUserId}`, payload);
            } else {
                await apiService.post('/api/users', payload);
            }
            clearForm();
            fetchUsers();
        } catch (err) {
            if (err.response && err.response.status === 400) {
                setError('Date invalide (ex: Varsta trebuie sa fie 18+).');
            } else if (err.response && (err.response.status === 409 || err.response.status === 500)) {
                setError('Acest nume de utilizator este deja folosit.');
            } else {
                setError('Operatiunea a esuat. Va rugam incercati din nou.');
            }
        }
    };

    const handleEditClick = (user) => {
        setIsEditing(true);
        setCurrentUserId(user.id);
        setFormData({
            name: user.name,
            address: user.address || '',
            age: user.age,
            username: user.username,
            password: '',
            role: user.role
        });
    };

    const handleDelete = async (userId) => {
        if (window.confirm('Esti sigur ca vrei sa stergi acest utilizator?')) {
            try {
                await apiService.delete(`/api/users/${userId}`);
                fetchUsers();
            } catch (err) {
                setError('Stergerea a esuat.');
            }
        }
    };

    return (
        <div style={{ display: 'flex', width: '100%' }}>
            <div style={{ flex: 2, paddingRight: '20px' }}>
                <h2>Management Utilizatori</h2>
                {error && <p style={{ color: 'red' }}>{error}</p>}
                <table border="1" cellPadding="5" style={{ borderCollapse: 'collapse', width: '100%' }}>
                    <thead>
                    <tr>
                        <th>Nume</th>
                        <th>Username</th>
                        <th>Rol</th>
                        <th>Actiuni</th>
                    </tr>
                    </thead>
                    <tbody>
                    {users.map(user => (
                        <tr key={user.id}>
                            <td>{user.name}</td>
                            <td>{user.username}</td>
                            <td>{user.role}</td>
                            <td>
                                <button onClick={() => handleEditClick(user)} style={{ marginRight: '5px' }}>Edit</button>
                                <button onClick={() => handleDelete(user.id)}>Delete</button>
                            </td>
                        </tr>
                    ))}
                    </tbody>
                </table>
            </div>

            <div style={{ flex: 1, borderLeft: '1px solid #ccc', paddingLeft: '20px' }}>
                <h3>{isEditing ? 'Editeaza Utilizator' : 'Adauga Utilizator Nou'}</h3>
                <form onSubmit={handleSubmit}>
                    <div style={{ marginTop: '10px' }}>
                        <label>Nume:</label><br />
                        <input type="text" name="name" value={formData.name} onChange={handleInputChange} required />
                    </div>
                    <div style={{ marginTop: '10px' }}>
                        <label>Adresa:</label><br />
                        <input type="text" name="address" value={formData.address} onChange={handleInputChange} required />
                    </div>
                    <div style={{ marginTop: '10px' }}>
                        <label>Varsta:</label><br />
                        <input type="number" name="age" value={formData.age} onChange={handleInputChange} required />
                    </div>
                    <div style={{ marginTop: '10px' }}>
                        <label>Username (pentru profil):</label><br />
                        <input type="text" name="username" value={formData.username} onChange={handleInputChange} required />
                    </div>
                    <div style={{ marginTop: '10px' }}>
                        <label>Parola:</label><br />
                        <input type="password" name="password" value={formData.password} onChange={handleInputChange} placeholder={isEditing ? 'Lasa gol pentru a nu schimba' : ''} required={!isEditing} />
                    </div>
                    <div style={{ marginTop: '10px' }}>
                        <label>Rol:</label><br />
                        <select name="role" value={formData.role} onChange={handleInputChange}>
                            <option value="CLIENT">CLIENT</option>
                            <option value="ADMIN">ADMIN</option>
                        </select>
                    </div>
                    <button type="submit" style={{ marginTop: '20px', marginRight: '10px' }}>
                        {isEditing ? 'Actualizeaza' : 'Creeaza'}
                    </button>
                    {isEditing && (
                        <button type="button" onClick={clearForm}>Anuleaza Editarea</button>
                    )}
                </form>
            </div>
        </div>
    );
};


const DeviceManagement = ({ users }) => {
    const [devices, setDevices] = useState([]);
    const initialFormState = { name: '', description: '', address: '', maximumEnergyConsumption: 0, personId: '' };
    const [formData, setFormData] = useState(initialFormState);
    const [isEditing, setIsEditing] = useState(false);
    const [currentDeviceId, setCurrentDeviceId] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');

    const fetchDevices = async () => {
        try {
            setLoading(true);
            setError('');
            const response = await apiService.get('/api/devices');
            setDevices(response.data);
        } catch (err) {
            setError('Nu s-au putut incarca dispozitivele.');
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchDevices();
    }, []);

    const handleInputChange = (e) => {
        const { name, value } = e.target;
        let finalValue = value;
        if (name === 'maximumEnergyConsumption') {
            finalValue = parseFloat(value);
            if (isNaN(finalValue)) finalValue = 0;
        }
        setFormData(prevState => ({ ...prevState, [name]: finalValue }));
    };

    const clearForm = () => {
        setFormData(initialFormState);
        setIsEditing(false);
        setCurrentDeviceId(null);
        setError('');
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');

        const payload = {
            ...formData,
            maximumEnergyConsumption: parseFloat(formData.maximumEnergyConsumption) || 0,
            personId: formData.personId === '' ? null : formData.personId
        };

        try {
            if (isEditing) {
                await apiService.put(`/api/devices/${currentDeviceId}`, payload);
            } else {
                await apiService.post('/api/devices', payload);
            }
            clearForm();
            fetchDevices();
        } catch (err) {
            setError('Operatiunea a esuat. Verificati datele.');
        }
    };

    const handleEditClick = (device) => {
        setIsEditing(true);
        setCurrentDeviceId(device.id);
        setFormData({
            name: device.name,
            description: device.description || '',
            address: device.address,
            maximumEnergyConsumption: device.maximumEnergyConsumption,
            personId: device.personId || ''
        });
    };

    const handleDelete = async (deviceId) => {
        if (window.confirm('Esti sigur ca vrei sa stergi acest dispozitiv?')) {
            try {
                await apiService.delete(`/api/devices/${deviceId}`);
                fetchDevices();
            } catch (err) {
                setError('Stergerea a esuat.');
            }
        }
    };

    const getUsernameById = (id) => {
        if (!id) return 'N/A';
        const user = users.find(u => u.id === id);
        return user ? user.username : 'ID Necunoscut';
    };

    return (
        <div style={{ display: 'flex', width: '100%', marginTop: '40px' }}>
            <div style={{ flex: 2, paddingRight: '20px' }}>
                <h2>Management Dispozitive</h2>
                {error && <p style={{ color: 'red' }}>{error}</p>}
                {loading ? (
                    <p>Se incarca dispozitivele...</p>
                ) : (
                    <table border="1" cellPadding="5" style={{ borderCollapse: 'collapse', width: '100%' }}>
                        <thead>
                        <tr>
                            <th>Nume Dispozitiv</th>
                            <th>Consum Max (kW)</th>
                            <th>Alocat lui (Username)</th>
                            <th>Actiuni</th>
                        </tr>
                        </thead>
                        <tbody>
                        {devices.map(device => (
                            <tr key={device.id}>
                                <td>{device.name}</td>
                                <td>{device.maximumEnergyConsumption}</td>
                                <td>{getUsernameById(device.personId)}</td>
                                <td>
                                    <button onClick={() => handleEditClick(device)} style={{ marginRight: '5px' }}>Edit</button>
                                    <button onClick={() => handleDelete(device.id)}>Delete</button>
                                </td>
                            </tr>
                        ))}
                        </tbody>
                    </table>
                )}
            </div>

            <div style={{ flex: 1, borderLeft: '1px solid #ccc', paddingLeft: '20px' }}>
                <h3>{isEditing ? 'Editeaza Dispozitiv' : 'Adauga Dispozitiv Nou'}</h3>
                <form onSubmit={handleSubmit}>
                    <div style={{ marginTop: '10px' }}>
                        <label>Nume:</label><br />
                        <input type="text" name="name" value={formData.name} onChange={handleInputChange} required />
                    </div>
                    <div style={{ marginTop: '10px' }}>
                        <label>Adresa:</label><br />
                        <input type="text" name="address" value={formData.address} onChange={handleInputChange} required />
                    </div>
                    <div style={{ marginTop: '10px' }}>
                        <label>Descriere:</label><br />
                        <input type="text" name="description" value={formData.description} onChange={handleInputChange} />
                    </div>
                    <div style={{ marginTop: '10px' }}>
                        <label>Consum Maxim (kW):</label><br />
                        <input type="number" step="0.1" name="maximumEnergyConsumption" value={formData.maximumEnergyConsumption} onChange={handleInputChange} required />
                    </div>

                    <div style={{ marginTop: '10px' }}>
                        <label>Aloca utilizatorului:</label><br />
                        <select name="personId" value={formData.personId} onChange={handleInputChange}>
                            <option value="">-- Niciunul --</option>
                            {users.map(user => (
                                <option key={user.id} value={user.id}>
                                    {user.username} (Nume: {user.name})
                                </option>
                            ))}
                        </select>
                    </div>

                    <button type="submit" style={{ marginTop: '20px', marginRight: '10px' }}>
                        {isEditing ? 'Actualizeaza' : 'Creeaza'}
                    </button>
                    {isEditing && (
                        <button type="button" onClick={clearForm}>Anuleaza Editarea</button>
                    )}
                </form>
            </div>
        </div>
    );
};

const AdminDashboard = () => {
    const [users, setUsers] = useState([]);
    const [loadingUsers, setLoadingUsers] = useState(true);
    const [error, setError] = useState('');

    const fetchUsers = async () => {
        try {
            setLoadingUsers(true);
            const response = await apiService.get('/api/users');
            setUsers(response.data);
        } catch (err) {
            setError('Eroare critica: Nu s-au putut incarca utilizatorii. Asigura-te ca esti logat ca ADMIN.');
        } finally {
            setLoadingUsers(false);
        }
    };

    useEffect(() => {
        fetchUsers();
    }, []);

    const handleLogout = () => {
        authService.logout();
        window.location.reload();
    };

    return (
        <div style={{ padding: '20px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <h1>Panou Administrator</h1>
                <button onClick={handleLogout}>Logout</button>
            </div>
            <hr style={{ margin: '20px 0' }} />

            {loadingUsers ? (
                <p>Se incarca datele...</p>
            ) : error ? (
                <p style={{ color: 'red' }}>{error}</p>
            ) : (
                <>
                    <UserManagement users={users} fetchUsers={fetchUsers} />
                    <DeviceManagement users={users} />
                </>
            )}
        </div>
    );
};

export default AdminDashboard;