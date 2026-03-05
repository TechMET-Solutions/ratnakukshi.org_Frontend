import React, { useState, useEffect } from 'react';
import { useLocation, useNavigate, Navigate } from 'react-router-dom';
import api from '../api/axios';

const MandatoryPasswordChange = () => {
    const location = useLocation();
    const navigate = useNavigate();
    const [newPassword, setNewPassword] = useState('');
    const [confirmPassword, setConfirmPassword] = useState('');
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');
    const [success, setSuccess] = useState(false);

    const userId = location.state?.userId;
    const table = location.state?.table; // 'users' or 'karyakartas'

    // Redirect if no userId or table info is in state
    if (!userId || !table) {
        return <Navigate to="/login" />;
    }

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');

        if (newPassword.length < 6) {
            setError('Password must be at least 6 characters long');
            return;
        }

        if (newPassword !== confirmPassword) {
            setError('Passwords do not match');
            return;
        }

        setLoading(true);
        try {
            await api.post('/auth/change-first-password', {
                userId,
                newPassword,
                table
            });
            setSuccess(true);
            setTimeout(() => {
                navigate('/login');
            }, 3000);
        } catch (err) {
            setError(err.response?.data?.message || 'Failed to update password. Please try again.');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="login-container d-flex align-items-center justify-content-center min-vh-100" style={{ background: 'radial-gradient(circle, #fdf8f0 0%, #f5e6d3 100%)' }}>
            <div className="login-box card border-0 shadow-lg" style={{ width: '450px', borderRadius: '20px', overflow: 'hidden' }}>
                <div className="login-header" style={{ backgroundColor: '#eab308', height: '15px' }}></div>

                <div className="card-body p-5">
                    <div className="text-center mb-4">
                        <div className="bg-warning-subtle text-warning d-inline-flex align-items-center justify-content-center rounded-circle mb-3" style={{ width: '80px', height: '80px' }}>
                            <i className="bi bi-shield-lock-fill fs-1"></i>
                        </div>
                        <h3 className="fw-bold text-dark mb-2">Secure Your Account</h3>
                        <p className="text-secondary small">For security reasons, you must change your default password on your first login.</p>
                    </div>

                    {success ? (
                        <div className="text-center py-4">
                            <div className="alert alert-success border-0 shadow-sm rounded-4 mb-4">
                                <i className="bi bi-check-circle-fill me-2"></i>
                                Password updated successfully!
                            </div>
                            <p className="text-muted">Redirecting you to the login screen...</p>
                            <div className="spinner-border text-warning spinner-border-sm mt-2"></div>
                        </div>
                    ) : (
                        <form onSubmit={handleSubmit}>
                            {error && <div className="alert alert-danger py-2 small rounded-3 mb-3 border-0"><i className="bi bi-exclamation-triangle-fill me-2"></i>{error}</div>}

                            <div className="mb-3 text-start">
                                <label className="form-label small fw-bold text-muted ms-1">NEW PASSWORD</label>
                                <div className="input-group">
                                    <span className="input-group-text bg-light border-secondary-subtle"><i className="bi bi-key-fill text-muted"></i></span>
                                    <input
                                        type="password"
                                        className="form-control py-2 border-secondary-subtle"
                                        placeholder="Enter strong password"
                                        value={newPassword}
                                        onChange={(e) => setNewPassword(e.target.value)}
                                        required
                                    />
                                </div>
                            </div>

                            <div className="mb-4 text-start">
                                <label className="form-label small fw-bold text-muted ms-1">CONFIRM NEW PASSWORD</label>
                                <div className="input-group">
                                    <span className="input-group-text bg-light border-secondary-subtle"><i className="bi bi-shield-check text-muted"></i></span>
                                    <input
                                        type="password"
                                        className="form-control py-2 border-secondary-subtle"
                                        placeholder="Repeat new password"
                                        value={confirmPassword}
                                        onChange={(e) => setConfirmPassword(e.target.value)}
                                        required
                                    />
                                </div>
                            </div>

                            <button
                                type="submit"
                                className="btn w-100 py-2 fw-bold text-white shadow"
                                disabled={loading}
                                style={{ backgroundColor: '#eab308', borderRadius: '10px', border: 'none' }}
                            >
                                {loading ? 'Updating...' : 'Update & Login'}
                            </button>
                        </form>
                    )}
                </div>
            </div>
        </div>
    );
};

export default MandatoryPasswordChange;
