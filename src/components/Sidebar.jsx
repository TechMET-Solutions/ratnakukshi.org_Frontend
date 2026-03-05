import React, { useState } from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import api from '../api/axios';

const Sidebar = () => {
    const { user, logout } = useAuth();
    const navigate = useNavigate();
    const [showLogoutModal, setShowLogoutModal] = useState(false);

    const handleLogout = async () => {
        try {
            await api.post('/auth/logout');
            logout();
            navigate('/login');
        } catch (error) {
            console.error("Logout failed", error);
        }
    };

    return (
        <>
            <div className="sidebar d-flex flex-column">
                <div className="sidebar-header">
                    <div className="sidebar-logo"></div>
                    <div className="user-profile-section mt-3 text-start">
                        <i className="bi bi-person-circle user-avatar"></i>
                        <div className="user-info">
                            <h6>{user?.username || 'Mr. Karyakarta'}</h6>
                            <span>{user?.role === 'admin' ? 'Administrator' : 'Karyakarta'}</span>
                        </div>
                    </div>
                </div>

                <nav className="nav flex-column flex-grow-1">
                    <NavLink to="/" className="nav-link-custom">
                        <i className="bi bi-grid-fill"></i> Dashboard
                    </NavLink>
                    <NavLink to="/diksharthi" className="nav-link-custom">
                        <i className="bi bi-person-vcard"></i> Diksharthi Details
                    </NavLink>
                    {user?.role === 'admin' && (
                        <NavLink to="/karyakarta" className="nav-link-custom">
                            <i className="bi bi-person-badge-fill"></i> Manage Karyakarta
                        </NavLink>
                    )}
                    {/* <NavLink to="/families" className="nav-link-custom">
                        <i className="bi bi-people-fill"></i> Family details
                    </NavLink> */}
                    <NavLink to="/assistance" className="nav-link-custom">
                        <i className="bi bi-hand-thumbs-up"></i> Assistance
                    </NavLink>
                    <NavLink to="/religious" className="nav-link-custom">
                        <i className="bi bi-house-heart"></i> Family religious Practices
                    </NavLink>
                    {/* <NavLink to="/review" className="nav-link-custom">
                        <i className="bi bi-journal-check"></i> Review & Submit
                    </NavLink> */}
                    <NavLink to="/settings" className="nav-link-custom">
                        <i className="bi bi-gear-fill"></i> Settings
                    </NavLink>
                </nav>

                <div className="mt-auto border-top border-secondary opacity-50">
                    <button
                        onClick={() => setShowLogoutModal(true)}
                        className="nav-link-custom w-100 border-0 bg-transparent text-start"
                    >
                        <i className="bi bi-box-arrow-right"></i> Log Out
                    </button>
                </div>
            </div>

            {/* Logout Confirmation Modal */}
            {showLogoutModal && (
                <div className="modal-overlay d-flex align-items-center justify-content-center">
                    <div className="modal-content bg-white p-4 text-center shadow-lg" style={{ width: '350px', borderRadius: '20px' }}>
                        <div className="mb-3">
                            <i className="bi bi-exclamation-circle-fill" style={{ fontSize: '3rem', color: '#eab308' }}></i>
                        </div>
                        <h3 className="fw-bold mb-2">Log Out</h3>
                        <p className="text-secondary mb-4">Are you sure you want to log out?</p>
                        <div className="d-flex gap-3">
                            <button
                                className="btn flex-grow-1 py-2 fw-bold"
                                style={{ backgroundColor: '#fee2e2', color: '#4b5563', borderRadius: '10px', border: 'none' }}
                                onClick={() => setShowLogoutModal(false)}
                            >
                                Cancel
                            </button>
                            <button
                                className="btn flex-grow-1 py-2 fw-bold text-white"
                                style={{ backgroundColor: '#eab308', borderRadius: '10px', border: 'none' }}
                                onClick={handleLogout}
                            >
                                Log out
                            </button>
                        </div>
                    </div>
                </div>
            )}

            <style>{`
                .modal-overlay {
                    position: fixed;
                    top: 0;
                    left: 0;
                    width: 100%;
                    height: 100%;
                    background: rgba(0,0,0,0.5);
                    z-index: 1050;
                }
            `}</style>
        </>
    );
};

export default Sidebar;
