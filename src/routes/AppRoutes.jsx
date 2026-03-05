import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import Layout from '../components/Layout';
import Login from '../pages/Login';
import Register from '../pages/Register';
import Home from '../pages/Home';
import DiksharthiDetails from '../pages/DiksharthiDetails';
import AddDiksharthi from '../pages/AddDiksharthi';
import EditDiksharthi from '../pages/EditDiksharthi';
import KaryakartaList from '../pages/KaryakartaList';
import AddKaryakarta from '../pages/AddKaryakarta';
import KaryakartaView from '../pages/KaryakartaView';
import EditKaryakarta from '../pages/EditKaryakarta';
import MandatoryPasswordChange from '../pages/MandatoryPasswordChange';
import FamilyDetails from '../pages/FamilyDetails';
import Assistance from '../pages/Assistance';

// Protected Route Component with Layout
const PrivateRoute = ({ children, roles }) => {
    const { user } = useAuth();
    if (!user) return <Navigate to="/login" />;

    if (roles && !roles.includes(user.role)) {
        return <Navigate to="/" />;
    }

    return (
        <Layout>
            {children}
        </Layout>
    );
};

const AppRoutes = () => {
    return (
        <Routes>
            {/* Public Routes - No Layout */}
            <Route path="/login" element={<Login />} />
            <Route path="/update-password" element={<MandatoryPasswordChange />} />
            <Route path="/register" element={<Register />} />

            {/* Private Routes - Wrapped in PrivateRoute with Sidebar Layout */}
            <Route
                path="/"
                element={
                    <PrivateRoute>
                        <Home />
                    </PrivateRoute>
                }
            />

            {/* Additional routes can be added here inside PrivateRoute as needed */}
            <Route path="/diksharthi" element={<PrivateRoute><DiksharthiDetails /></PrivateRoute>} />
            <Route path="/diksharthi/add" element={<PrivateRoute><AddDiksharthi /></PrivateRoute>} />
            <Route path="/diksharthi/edit/:id" element={<PrivateRoute><EditDiksharthi /></PrivateRoute>} />
            <Route path="/karyakarta" element={<PrivateRoute roles={['admin']}><KaryakartaList /></PrivateRoute>} />
            <Route path="/karyakarta/add" element={<PrivateRoute roles={['admin']}><AddKaryakarta /></PrivateRoute>} />
            <Route path="/karyakarta/view/:id" element={<PrivateRoute roles={['admin']}><KaryakartaView /></PrivateRoute>} />
            <Route path="/karyakarta/edit/:id" element={<PrivateRoute roles={['admin']}><EditKaryakarta /></PrivateRoute>} />
            <Route path="/families" element={<PrivateRoute><FamilyDetails /></PrivateRoute>} />
            <Route path="/assistance" element={<PrivateRoute><Assistance /></PrivateRoute>} />
            <Route path="/religious" element={<PrivateRoute><div className="p-4">Religious Practices Page (Coming Soon)</div></PrivateRoute>} />
            <Route path="/review" element={<PrivateRoute><div className="p-4">Review & Submit Page (Coming Soon)</div></PrivateRoute>} />
            <Route path="/settings" element={<PrivateRoute><div className="p-4">Settings Page (Coming Soon)</div></PrivateRoute>} />

            {/* Catch All - Redirect to Home */}
            <Route path="*" element={<Navigate to="/" />} />
        </Routes>
    );
};

export default AppRoutes;
