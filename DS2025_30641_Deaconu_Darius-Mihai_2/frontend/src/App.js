import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import './App.css';

import authService from './services/authService';

import Login from './components/Login';
import Register from './components/Register';
import AdminDashboard from './components/AdminDashboard';
import ClientDashboard from './components/ClientDashboard';

const ProtectedRoute = ({ allowedRoles, children }) => {
    const isLoggedIn = authService.isLoggedIn();
    const userRole = authService.getUserRole();

    if (!isLoggedIn) {
        return <Navigate to="/login" replace />;
    }

    if (allowedRoles.includes(userRole)) {
        return children;
    } else {
        return <Navigate to="/login" replace />;
    }
};

function App() {
    const isLoggedIn = authService.isLoggedIn();

    const getHomeRedirect = () => {
        if (!isLoggedIn) {
            return <Navigate to="/login" />;
        }
        const role = authService.getUserRole();
        return role === 'ADMIN' ? <Navigate to="/admin" /> : <Navigate to="/client" />;
    };

    return (
        <BrowserRouter>
            <div className="App">
                <Routes>
                    <Route
                        path="/login"
                        element={isLoggedIn ? getHomeRedirect() : <Login />}
                    />
                    <Route
                        path="/register"
                        element={isLoggedIn ? getHomeRedirect() : <Register />}
                    />

                    <Route
                        path="/admin"
                        element={
                            <ProtectedRoute allowedRoles={['ADMIN']}>
                                <AdminDashboard />
                            </ProtectedRoute>
                        }
                    />

                    <Route
                        path="/client"
                        element={
                            <ProtectedRoute allowedRoles={['CLIENT']}>
                                <ClientDashboard />
                            </ProtectedRoute>
                        }
                    />

                    <Route
                        path="/"
                        element={getHomeRedirect()}
                    />

                    <Route
                        path="*"
                        element={getHomeRedirect()}
                    />
                </Routes>
            </div>
        </BrowserRouter>
    );
}

export default App;