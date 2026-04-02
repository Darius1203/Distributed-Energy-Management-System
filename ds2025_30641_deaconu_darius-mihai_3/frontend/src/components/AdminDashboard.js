import React, { useState, useEffect } from 'react';
import authService from '../services/authService';
import apiService from '../services/apiService';
import ChatComponent from './ChatComponent';

const AdminDashboard = () => {
    const [users, setUsers] = useState([]);
    const [devices, setDevices] = useState([]);
    const [adminId, setAdminId] = useState(null);

    const [userForm, setUserForm] = useState({ name: '', address: '', age: 0, username: '', password: '', role: 'CLIENT' });
    const [deviceForm, setDeviceForm] = useState({ name: '', description: '', address: '', maximumEnergyConsumption: 0, personId: '' });

    const [editingUserId, setEditingUserId] = useState(null);
    const [editingDeviceId, setEditingDeviceId] = useState(null);

    useEffect(() => {
        fetchData();
        fetchAdminId();
    }, []);

    const fetchAdminId = async () => {
        try {
            const username = authService.getUsername();
            if (username) {
                const res = await apiService.get(`/api/users/username/${username}`);
                if (res.data && res.data.id) {
                    setAdminId(res.data.id);
                }
            }
        } catch (e) {
            console.warn("Nu am putut prelua ID-ul adminului (posibil userul lipseste din UserDB)", e);
        }
    };

    const fetchData = async () => {
        try {
            const uRes = await apiService.get('/api/users');
            if (Array.isArray(uRes.data)) {
                setUsers(uRes.data);
            } else {
                console.log("User data nu este array:", uRes.data);
                setUsers([]);
            }
        } catch (err) {
            console.error("Eroare fetch users:", err);
            setUsers([]);
        }

        try {
            const dRes = await apiService.get('/api/devices');
            if (Array.isArray(dRes.data)) {
                setDevices(dRes.data);
            } else {
                console.log("Device data nu este array:", dRes.data);
                setDevices([]);
            }
        } catch (err) {
            console.error("Eroare fetch devices:", err);
            setDevices([]);
        }
    };

    const handleUserSubmit = async (e) => {
        e.preventDefault();
        try {
            if (editingUserId) {
                await apiService.put(`/api/users/${editingUserId}`, userForm);
            } else {
                await apiService.post('/api/users', userForm);
            }
            setUserForm({ name: '', address: '', age: 0, username: '', password: '', role: 'CLIENT' });
            setEditingUserId(null);
            fetchData();
        } catch (err) {
            alert("Eroare operatie user: " + (err.response?.data?.message || err.message));
        }
    };

    const deleteUser = async (id) => {
        if (!window.confirm("Sigur stergi userul?")) return;
        try {
            await apiService.delete(`/api/users/${id}`);
            fetchData();
        } catch (e) { alert("Eroare la stergere user"); }
    };

    const editUser = (user) => {
        setUserForm({ ...user, password: '' });
        setEditingUserId(user.id);
    };

    const handleDeviceSubmit = async (e) => {
        e.preventDefault();
        try {
            if (editingDeviceId) {
                await apiService.put(`/api/devices/${editingDeviceId}`, deviceForm);
            } else {
                await apiService.post('/api/devices', deviceForm);
            }
            setDeviceForm({ name: '', description: '', address: '', maximumEnergyConsumption: 0, personId: '' });
            setEditingDeviceId(null);
            fetchData();
        } catch (err) {
            alert("Eroare operatie device: " + (err.response?.data?.message || err.message));
        }
    };

    const deleteDevice = async (id) => {
        if (!window.confirm("Sigur stergi device-ul?")) return;
        try {
            await apiService.delete(`/api/devices/${id}`);
            fetchData();
        } catch (e) { alert("Eroare la stergere device"); }
    };

    const editDevice = (device) => {
        setDeviceForm(device);
        setEditingDeviceId(device.id);
    };

    const handleLogout = () => {
        authService.logout();
        window.location.reload();
    };

    return (
        <div style={{ padding: '20px', fontFamily: 'Arial, sans-serif' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '1px solid #eee', paddingBottom: '15px', marginBottom: '20px' }}>
                <div>
                    <h1>Admin Dashboard</h1>
                    {adminId ? (
                        <p style={{fontFamily: 'monospace', fontSize: '12px', color: '#555', background: '#f8f9fa', padding: '5px', borderRadius: '4px'}}>
                            Admin UUID: <strong>{adminId}</strong>
                        </p>
                    ) : (
                        <p style={{color: 'orange', fontSize: '12px'}}>
                            Admin ID nedetectat. Userul logat nu exista in baza de date 'person'.
                            <br/>Recomandare: Fa Logout si creeaza un admin nou prin REGISTER.
                        </p>
                    )}
                </div>
                <button onClick={handleLogout} style={{ height: '40px', background: '#dc3545', color: 'white', border: 'none', padding: '0 20px', cursor:'pointer', borderRadius: '4px' }}>Logout</button>
            </div>

            <div style={{ display: 'flex', gap: '20px', flexWrap: 'wrap' }}>
                <div style={{ flex: 1, minWidth: '350px', border: '1px solid #ccc', padding: '15px', borderRadius: '5px' }}>
                    <h2>Gestiune Utilizatori</h2>
                    <form onSubmit={handleUserSubmit} style={{ display:'flex', flexDirection:'column', gap:'10px', marginBottom: '15px', background: '#f9f9f9', padding: '10px', borderRadius: '5px' }}>
                        <input placeholder="Nume" value={userForm.name} onChange={e => setUserForm({...userForm, name: e.target.value})} required style={{padding: '8px'}} />
                        <input placeholder="Adresa" value={userForm.address} onChange={e => setUserForm({...userForm, address: e.target.value})} required style={{padding: '8px'}} />
                        <input type="number" placeholder="Varsta" value={userForm.age} onChange={e => setUserForm({...userForm, age: parseInt(e.target.value) || 0})} required style={{padding: '8px'}} />
                        <input placeholder="Username" value={userForm.username} onChange={e => setUserForm({...userForm, username: e.target.value})} required style={{padding: '8px'}} />
                        <input type="password" placeholder="Parola" value={userForm.password} onChange={e => setUserForm({...userForm, password: e.target.value})} required={!editingUserId} style={{padding: '8px'}} />
                        <select value={userForm.role} onChange={e => setUserForm({...userForm, role: e.target.value})} style={{padding: '8px'}}>
                            <option value="CLIENT">CLIENT</option>
                            <option value="ADMIN">ADMIN</option>
                        </select>
                        <button type="submit" style={{background: editingUserId ? '#ffc107' : '#28a745', color: 'white', border:'none', padding:'10px', cursor:'pointer', fontWeight: 'bold'}}>
                            {editingUserId ? "Update User" : "Add User"}
                        </button>
                    </form>

                    <ul style={{ maxHeight: '400px', overflowY: 'auto', listStyle: 'none', padding: 0 }}>
                        {Array.isArray(users) && users.length > 0 ? users.map(u => (
                            <li key={u.id} style={{ borderBottom: '1px solid #eee', padding: '10px', fontSize: '14px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                <div>
                                    <b>{u.name}</b> <span style={{color: u.role === 'ADMIN' ? 'red' : 'blue', fontWeight: 'bold'}}>({u.role})</span> <br/>
                                    <span style={{fontSize: '11px', color: '#666'}}>@{u.username}</span>
                                </div>
                                <div>
                                    <button onClick={() => editUser(u)} style={{marginRight:'5px', cursor:'pointer', padding: '2px 5px'}}>Edit</button>
                                    <button onClick={() => deleteUser(u.id)} style={{color:'white', background: '#dc3545', border: 'none', cursor:'pointer', padding: '2px 5px'}}>Del</button>
                                </div>
                            </li>
                        )) : <p style={{textAlign: 'center', color: '#999'}}>Nu exista utilizatori sau eroare la incarcare.</p>}
                    </ul>
                </div>

                <div style={{ flex: 1, minWidth: '350px', border: '1px solid #ccc', padding: '15px', borderRadius: '5px' }}>
                    <h2>Gestiune Dispozitive</h2>
                    <form onSubmit={handleDeviceSubmit} style={{ display:'flex', flexDirection:'column', gap:'10px', marginBottom: '15px', background: '#f9f9f9', padding: '10px', borderRadius: '5px' }}>
                        <input placeholder="Nume Device" value={deviceForm.name} onChange={e => setDeviceForm({...deviceForm, name: e.target.value})} required style={{padding: '8px'}} />
                        <input placeholder="Descriere" value={deviceForm.description} onChange={e => setDeviceForm({...deviceForm, description: e.target.value})} style={{padding: '8px'}} />
                        <input placeholder="Adresa" value={deviceForm.address} onChange={e => setDeviceForm({...deviceForm, address: e.target.value})} required style={{padding: '8px'}} />
                        <input type="number" placeholder="Consum Max" value={deviceForm.maximumEnergyConsumption} onChange={e => setDeviceForm({...deviceForm, maximumEnergyConsumption: parseFloat(e.target.value) || 0})} required style={{padding: '8px'}} />
                        <select value={deviceForm.personId || ''} onChange={e => setDeviceForm({...deviceForm, personId: e.target.value})} style={{padding: '8px'}}>
                            <option value="">-- Asociaza User --</option>
                            {Array.isArray(users) && users.map(u => <option key={u.id} value={u.id}>{u.username}</option>)}
                        </select>
                        <button type="submit" style={{background: editingDeviceId ? '#ffc107' : '#28a745', color: 'white', border:'none', padding:'10px', cursor:'pointer', fontWeight: 'bold'}}>
                            {editingDeviceId ? "Update Device" : "Add Device"}
                        </button>
                    </form>

                    <ul style={{ maxHeight: '400px', overflowY: 'auto', listStyle: 'none', padding: 0 }}>
                        {Array.isArray(devices) && devices.length > 0 ? devices.map(d => (
                            <li key={d.id} style={{ borderBottom: '1px solid #eee', padding: '10px', fontSize: '14px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                <div>
                                    <b>{d.name}</b> - Max: {d.maximumEnergyConsumption} <br/>
                                    <span style={{fontSize: '11px', background: '#e9ecef', padding: '2px 4px', borderRadius: '3px'}}>
                                        User: {d.personId ? (Array.isArray(users) && users.find(u => u.id === d.personId)?.username || d.personId) : "Neasociat"}
                                    </span>
                                </div>
                                <div>
                                    <button onClick={() => editDevice(d)} style={{marginRight:'5px', cursor:'pointer', padding: '2px 5px'}}>Edit</button>
                                    <button onClick={() => deleteDevice(d.id)} style={{color:'white', background: '#dc3545', border: 'none', cursor:'pointer', padding: '2px 5px'}}>Del</button>
                                </div>
                            </li>
                        )) : <p style={{textAlign: 'center', color: '#999'}}>Nu exista dispozitive.</p>}
                    </ul>
                </div>
            </div>

            {adminId && (
                <div style={{ marginTop: '30px', borderTop: '2px solid #eee', paddingTop: '20px' }}>
                    <ChatComponent currentUserRole="ADMIN" currentUserId={adminId} />
                </div>
            )}
        </div>
    );
};

export default AdminDashboard;