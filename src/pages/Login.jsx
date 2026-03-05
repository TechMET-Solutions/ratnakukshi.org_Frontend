import React, { useState } from 'react';
import { useNavigate, Link, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import api from '../api/axios';

const Login = () => {
    const location = useLocation();
    const queryParams = new URLSearchParams(location.search);
    const isExpired = queryParams.get('expired') === 'true';
    const [identifier, setIdentifier] = useState('');
    const [password, setPassword] = useState('');
    const [showPassword, setShowPassword] = useState(false);
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);

    const { login } = useAuth();
    const navigate = useNavigate();

    // 1. Define Dummy Data
    const DUMMY_USERS = [
        {
            identifier: 'admin@gmail.com',
            password: '123',
            user: { id: 1, name: 'Admin User', role: 'admin', email: 'admin@gmail.com' },
            token: 'dummy-token-admin'
        },
        {
            identifier: 'tms@gmail.com',
            password: '123',
            user: { id: 2, name: 'Staff Member', role: 'staff', email: 'tms@gmail.com' },
            token: 'dummy-token-staff'
        }
    ];


    // const handleSubmit = async (e) => {
    //     e.preventDefault();
    //     setError('');

    //     if (!identifier.trim() || !password) {
    //         setError('Please enter both Email/ID and Password');
    //         return;
    //     }

    //     setLoading(true);
    //     try {
    //         const response = await api.post('/auth/login', {
    //             identifier: identifier.trim(),
    //             password
    //         });

    //         if (response.data.firstLogin) {
    //             navigate('/update-password', {
    //                 state: {
    //                     userId: response.data.userId,
    //                     table: response.data.table
    //                 }
    //             });
    //         } else {
    //             login({
    //                 ...response.data.user,
    //                 token: response.data.token
    //             });
    //             navigate('/');
    //         }
    //     } catch (err) {
    //         setError(err.response?.data?.message || 'Invalid email/ID or password');
    //     } finally {
    //         setLoading(false);
    //     }
    // };


    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');
        const cleanIdentifier = identifier.trim();

        if (!cleanIdentifier || !password) {
            setError('Please enter both Email/ID and Password');
            return;
        }

        setLoading(true);

        // 2. Logic: Check Dummy Data First
        const dummyMatch = DUMMY_USERS.find(
            u => u.identifier === cleanIdentifier && u.password === password
        );

        if (dummyMatch) {
            // Simulate a short delay for realism
            setTimeout(() => {
                login({ ...dummyMatch.user, token: dummyMatch.token });
                setLoading(false);
                navigate('/');
            }, 800);
            return;
        }

        // 3. Logic: Fallback to Live API
        try {
            const response = await api.post('/auth/login', {
                identifier: cleanIdentifier,
                password
            });

            if (response.data.firstLogin) {
                navigate('/update-password', {
                    state: { userId: response.data.userId, table: response.data.table }
                });
            } else {
                login({
                    ...response.data.user,
                    token: response.data.token
                });
                navigate('/');
            }
        } catch (err) {
            setError(err.response?.data?.message || 'Invalid email/ID or password');
        } finally {
            setLoading(false);
        }
    };


    return (
        <div className="flex items-center justify-center min-h-screen bg-[radial-gradient(circle,_#f0f7ff_0%,_#eef4ff_100%)] p-4">
            <div className="w-full max-w-[420px] bg-white rounded-[20px] shadow-2xl overflow-hidden">
                {/* Branding Header Stripe */}
                <div className="h-3 bg-blue-600"></div>

                <div className="p-8 md:p-12 text-center">
                    {/* Logo Placeholder */}
                    <div className="w-[90px] h-[90px] bg-gray-50 rounded-full shadow-sm mx-auto mb-6 flex items-center justify-center border-2 border-white">
                        <i className="bi bi-person-lock text-blue-600 text-4xl"></i>
                    </div>

                    <h3 className="text-2xl font-bold mb-1 text-gray-800">Portal Login</h3>
                    <p className="text-gray-500 text-sm mb-8">Enter your credentials to access the Ratnakukshi system.</p>

                    {isExpired && !error && (
                        <div className="flex items-center bg-yellow-50 text-yellow-700 p-3 text-sm rounded-xl mb-6 shadow-sm border border-yellow-100">
                            <i className="bi bi-clock-history mr-2"></i>
                            Session expired. Please log in again.
                        </div>
                    )}

                    {error && (
                        <div className="flex items-center bg-red-50 text-red-600 p-3 text-sm rounded-xl mb-6 shadow-sm border border-red-100">
                            <i className="bi bi-exclamation-circle-fill mr-2"></i>
                            {error}
                        </div>
                    )}

                    <form onSubmit={handleSubmit} className="space-y-5">
                        <div className="text-left">
                            <label className="text-[11px] font-bold text-gray-400 ml-1 mb-1 block uppercase tracking-wider">
                                Email or Staff ID
                            </label>
                            <div className="relative">
                                <i className="bi bi-person-fill absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 text-lg"></i>
                                <input
                                    type="text"
                                    className="w-full pl-12 pr-4 py-3 border border-gray-200 rounded-xl shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-600 transition-all"
                                    placeholder="Enter your email or ID"
                                    value={identifier}
                                    onChange={(e) => setIdentifier(e.target.value)}
                                    required
                                />
                            </div>
                        </div>

                        <div className="text-left">
                            <label className="text-[11px] font-bold text-gray-400 ml-1 mb-1 block uppercase tracking-wider">
                                Password
                            </label>
                            <div className="relative">
                                <i className="bi bi-shield-lock-fill absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 text-lg"></i>
                                <input
                                    type={showPassword ? "text" : "password"}
                                    className="w-full pl-12 pr-12 py-3 border border-gray-200 rounded-xl shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-600 transition-all"
                                    placeholder="Enter your password"
                                    value={password}
                                    onChange={(e) => setPassword(e.target.value)}
                                    required
                                />
                                <button
                                    type="button"
                                    onClick={() => setShowPassword(!showPassword)}
                                    className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 focus:outline-none"
                                >
                                    <i className={`bi bi-eye${showPassword ? '-slash' : ''} text-lg`}></i>
                                </button>
                            </div>
                        </div>

                        <button
                            type="submit"
                            disabled={loading}
                            className="w-full py-3.5 bg-blue-600 hover:bg-blue-700 active:scale-[0.98] text-white font-bold rounded-xl shadow-lg shadow-blue-200 transition-all disabled:opacity-70 disabled:cursor-not-allowed flex items-center justify-center"
                        >
                            {loading ? (
                                <>
                                    <svg className="animate-spin h-5 w-5 mr-3 text-white" viewBox="0 0 24 24">
                                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none"></circle>
                                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                                    </svg>
                                    Authenticating...
                                </>
                            ) : (
                                'Sign In'
                            )}
                        </button>
                    </form>

                    <div className="mt-8">
                        <p className="text-sm text-gray-500">
                            Don't have an account? <Link to="/register" className="text-blue-600 font-bold hover:underline">Register here</Link>
                        </p>
                    </div>
                </div>

                {/* Footer Info */}
                <div className="bg-gray-50 py-4 border-t border-gray-100 text-center">
                    <span className="text-gray-400 text-[11px] uppercase tracking-widest font-medium">
                        © 2026 Ratnakukshi Management System
                    </span>
                </div>
            </div>
        </div>
    );
};

export default Login;