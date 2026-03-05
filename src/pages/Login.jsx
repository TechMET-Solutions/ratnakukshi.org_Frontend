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

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');

        if (!identifier.trim() || !password) {
            setError('Please enter both Email/ID and Password');
            return;
        }

        setLoading(true);
        try {
            const response = await api.post('/auth/login', {
                identifier: identifier.trim(),
                password
            });

            if (response.data.firstLogin) {
                // Navigate to dedicated password change screen
                navigate('/update-password', {
                    state: {
                        userId: response.data.userId,
                        table: response.data.table
                    }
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
        <div className="login-container d-flex align-items-center justify-content-center min-vh-100" style={{ background: 'radial-gradient(circle, #f0f7ff 0%, #eef4ff 100%)' }}>
            <div className="login-box card border-0 shadow-lg" style={{ width: '420px', borderRadius: '20px', overflow: 'hidden' }}>
                {/* Branding Header Stripe */}
                <div className="login-header" style={{ backgroundColor: 'var(--primary-color)', height: '12px' }}></div>

                <div className="card-body p-5 text-center">
                    {/* Logo Placeholder */}
                    <div className="logo-placeholder bg-light rounded-circle shadow-sm mx-auto mb-4 d-flex align-items-center justify-content-center" style={{ width: '90px', height: '90px', border: '2px solid #fff' }}>
                        <i className="bi bi-person-lock text-primary fs-1"></i>
                    </div>

                    <h3 className="fw-bold mb-1 text-dark">Portal Login</h3>
                    <p className="text-secondary small mb-4">Enter your credentials to access the Ratnakukshi system.</p>

                    {isExpired && !error && (
                        <div className="alert alert-warning py-2 small border-0 shadow-sm rounded-3 mb-4">
                            <i className="bi bi-clock-history me-2"></i>
                            Session expired. Please log in again.
                        </div>
                    )}

                    {error && (
                        <div className="alert alert-danger py-2 small border-0 shadow-sm rounded-3 mb-4">
                            <i className="bi bi-exclamation-circle-fill me-2"></i>
                            {error}
                        </div>
                    )}

                    <form onSubmit={handleSubmit}>
                        <div className="mb-3 text-start">
                            <label className="small fw-bold text-muted ms-1 mb-1">EMAIL OR STAFF ID</label>
                            <div className="position-relative">
                                <i className="bi bi-person-fill position-absolute mt-2 ms-3 text-muted fs-5"></i>
                                <input
                                    type="text"
                                    className="form-control ps-5 py-2 border-secondary-subtle shadow-sm"
                                    placeholder="Enter your email or ID"
                                    value={identifier}
                                    onChange={(e) => setIdentifier(e.target.value)}
                                    style={{ borderRadius: '10px' }}
                                    required
                                />
                            </div>
                        </div>

                        <div className="mb-4 text-start">
                            <label className="small fw-bold text-muted ms-1 mb-1">PASSWORD</label>
                            <div className="position-relative">
                                <i className="bi bi-shield-lock-fill position-absolute mt-2 ms-3 text-muted fs-5"></i>
                                <input
                                    type={showPassword ? "text" : "password"}
                                    className="form-control ps-5 pe-5 py-2 border-secondary-subtle shadow-sm"
                                    placeholder="Enter your password"
                                    value={password}
                                    onChange={(e) => setPassword(e.target.value)}
                                    style={{ borderRadius: '10px' }}
                                    required
                                />
                                <i
                                    className={`bi bi-eye${showPassword ? '-slash' : ''} position-absolute end-0 top-0 mt-2 me-3 text-muted cursor-pointer fs-5`}
                                    onClick={() => setShowPassword(!showPassword)}
                                ></i>
                            </div>
                        </div>

                        <button
                            type="submit"
                            className="btn w-100 py-3 fw-bold text-white shadow"
                            disabled={loading}
                            style={{ backgroundColor: 'var(--primary-color)', borderRadius: '10px', border: 'none', transition: 'all 0.3s' }}
                        >
                            {loading ? (
                                <><span className="spinner-border spinner-border-sm me-2"></span> Authenticating...</>
                            ) : (
                                'Sign In'
                            )}
                        </button>
                    </form>

                    <div className="text-center mt-4 pt-2">
                        <p className="small text-muted mb-0">
                            Don't have an account? <Link to="/register" className="text-primary fw-bold text-decoration-none">Register here</Link>
                        </p>
                    </div>
                </div>

                {/* Footer Info */}
                <div className="bg-light py-3 border-top text-center">
                    <span className="text-muted" style={{ fontSize: '0.75rem' }}>© 2026 Ratnakukshi Management System</span>
                </div>
            </div>

            <style>{`
                .cursor-pointer { cursor: pointer; }
                .form-control:focus {
                    box-shadow: none;
                    border-color: var(--primary-color);
                    background-color: #fff;
                }
                .btn:hover:not(:disabled) {
                    background-color: var(--primary-hover) !important;
                    transform: translateY(-1px);
                }
                .btn:active:not(:disabled) {
                    transform: translateY(0);
                }
            `}</style>
        </div>
    );
};

export default Login;
