import React, { useState } from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import api from '../api/axios';
import { MdHomeFilled } from 'react-icons/md';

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
            // Fallback: still logout locally if API fails
            logout();
            navigate('/login');
        }
    };

    // Helper for active link styling
    const navItemClasses = ({ isActive }) =>
        `flex items-center gap-3 px-6 py-3.5 transition-all duration-200 group ${isActive
            ? 'bg-[#ECB000] text-white shadow-md'
            : 'text-white hover:bg-[#ECB000]/50 hover:text-white'
        }`;

    return (
        <>
            <div className="w-72 h-screen flex flex-col bg-[#4285F4] text-white shadow-xl fixed left-0 top-0">
                {/* Sidebar Header */}
                <div className="p-6">
                    <div className="h-10 w-32 bg-gray-200 rounded-md mb-8 opacity-80"></div>

                    <div className="flex items-center gap-3 p-3 bg-white rounded-2xl border-4 border-[#ECB000]">
                        <i className="bi bi-person-circle text-4xl"></i>
                        <div className="overflow-hidden text-[#4285F4]">
                            <h6 className="font-bold truncate text-[#4285F4] text-lg leading-tight">
                                {user?.username || 'Mr. Karyakarta'}
                            </h6>
                            <span className="text-[11px] uppercase tracking-wider text-gray-400 font-semibold">
                                {user?.role === 'admin' ? 'Administrator' : 'Karyakarta'}
                            </span>
                        </div>
                    </div>
                </div>

                {/* Navigation */}
                <nav className="flex-grow mt-4 overflow-y-auto">
                    <NavLink to="/" className={navItemClasses}>
                        <MdHomeFilled  className='w-6 h-6'/>
                        <span className="font-medium">Dashboard</span>
                    </NavLink>

                    <NavLink to="/diksharthi" className={navItemClasses}>
                        <i className="bi bi-person-vcard text-lg"></i>
                        <span className="font-medium">Diksharthi Details</span>
                    </NavLink>

                    {user?.role === 'admin' && (
                        <NavLink to="/karyakarta" className={navItemClasses}>
                            <i className="bi bi-person-badge-fill text-lg"></i>
                            <span className="font-medium">Manage Karyakarta</span>
                        </NavLink>
                    )}

                    <NavLink to="/assistance" className={navItemClasses}>
                        <i className="bi bi-hand-thumbs-up text-lg"></i>
                        <span className="font-medium">Assistance</span>
                    </NavLink>

                    <NavLink to="/religious" className={navItemClasses}>
                        <i className="bi bi-house-heart text-lg"></i>
                        <span className="font-medium">Religious Practices</span>
                    </NavLink>

                    <NavLink to="/settings" className={navItemClasses}>
                        <i className="bi bi-gear-fill text-lg"></i>
                        <span className="font-medium">Settings</span>
                    </NavLink>
                </nav>

                {/* Bottom Logout Section */}
                <div className="mt-auto border-t border-white/10 p-4">
                    <button
                        onClick={() => setShowLogoutModal(true)}
                        className="flex items-center gap-3 w-full px-6 py-4 text-gray-400 hover:text-red-400 transition-colors group"
                    >
                        <i className="bi bi-box-arrow-right text-xl group-hover:translate-x-1 transition-transform"></i>
                        <span className="font-bold">Log Out</span>
                    </button>
                </div>
            </div>

            {/* Logout Confirmation Modal */}
            {showLogoutModal && (
                <div className="fixed inset-0 z-[1050] flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
                    <div className="bg-white w-full max-w-sm rounded-[24px] p-8 text-center shadow-2xl animate-in fade-in zoom-in duration-200">
                        <div className="mb-4">
                            <div className="w-20 h-20 bg-yellow-50 rounded-full flex items-center justify-center mx-auto">
                                <i className="bi bi-exclamation-circle-fill text-5xl text-yellow-500"></i>
                            </div>
                        </div>
                        <h3 className="text-2xl font-black text-gray-800 mb-2">Log Out</h3>
                        <p className="text-gray-500 mb-8">Are you sure you want to end your session?</p>

                        <div className="flex gap-3">
                            <button
                                className="flex-1 py-3 px-4 bg-gray-100 hover:bg-gray-200 text-gray-600 font-bold rounded-xl transition-colors"
                                onClick={() => setShowLogoutModal(false)}
                            >
                                Cancel
                            </button>
                            <button
                                className="flex-1 py-3 px-4 bg-yellow-500 hover:bg-yellow-600 text-white font-bold rounded-xl shadow-lg shadow-yellow-200 transition-all active:scale-95"
                                onClick={handleLogout}
                            >
                                Log out
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </>
    );
};

export default Sidebar;