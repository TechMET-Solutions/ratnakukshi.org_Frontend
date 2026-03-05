import React from 'react';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';

const Home = () => {
    const { user } = useAuth();
    const { theme, setTheme } = useTheme();

    const stats = [

        { label: "Total Families Assigned", value: 85 },
        { label: "Visits Completed", value: 42 },
        { label: "Visits Pending", value: 18 },
        { label: "Forms Submitted", value: 32 },
        { label: "Forms Draft", value: 6 },
        { label: "Pending Documents", value: 8 },
    ];

    const todayVisits = [
        { family: "Shah Family", head: "Rameshbhai Shah", area: "Kalyan", date: "8 Nov 2025" },
        { family: "Mehta Family", head: "Anil Mehta", area: "Malad", date: "20 Nov 2025" },
        { family: "Jain Family", head: "Pravin Jain", area: "Bandra", date: "22 Dec 2025" },
    ];

    return (
        <div className="container-fluid p-0">
            {/* Theme Selector & Welcome Header */}
            <div className="d-flex justify-content-between align-items-center mb-4">
                <h4 className="fw-bold m-0 text-secondary">Dashboard Overview</h4>
                <div className="btn-group shadow-sm">
                    <button
                        className={`btn btn-sm ${theme === 'primary' ? 'btn-primary' : 'btn-light border'}`}
                        onClick={() => setTheme('primary')}
                    >Blue Theme</button>
                    <button
                        className={`btn btn-sm ${theme === 'navy' ? 'btn-primary' : 'btn-light border'}`}
                        onClick={() => setTheme('navy')}
                    >Navy</button>
                    <button
                        className={`btn btn-sm ${theme === 'dark' ? 'btn-dark border-white' : 'btn-light border'}`}
                        onClick={() => setTheme('dark')}
                    >Dark</button>
                </div>
            </div>

            {/* Top Stat Cards */}

            <div className="row g-3 mb-4">
                {stats.map((stat, idx) => (
                    <div className="col-lg-2 col-md-4 col-sm-6" key={idx}>
                        <div className="card h-100 p-3">
                            <div className="stat-card-value mb-2">{stat.value}</div>
                            <div className="stat-card-title">{stat.label}</div>
                        </div>
                    </div>
                ))}
            </div>

            {/* Progress Bars Section */}
            <div className="row g-4 mb-4">
                <div className="col-md-6">
                    <div className="card p-3">
                        <div className="d-flex justify-content-between mb-2">
                            <span className="fw-bold">Visits Progress</span>
                            <span className="text-muted">42 / 85 Completed (50%)</span>
                        </div>
                        <div className="progress" style={{ height: '8px' }}>
                            <div className="progress-bar bg-success" style={{ width: '50%' }}></div>
                        </div>
                    </div>
                </div>
                <div className="col-md-6">
                    <div className="card p-3">
                        <div className="d-flex justify-content-between mb-2">
                            <span className="fw-bold">Form Progress</span>
                            <span className="text-muted">32 Submitted / 12 Pending (72%)</span>
                        </div>
                        <div className="progress" style={{ height: '8px' }}>
                            <div className="progress-bar bg-success" style={{ width: '72%' }}></div>
                        </div>
                    </div>
                </div>
            </div>

            {/* Today's Visits Table */}
            <div className="card mb-4">
                <div className="card-header bg-white d-flex justify-content-between align-items-center py-3">
                    <h5 className="mb-0 text-theme fw-bold">Today's Visits</h5>
                    <div className="input-group" style={{ maxWidth: '250px' }}>
                        <input type="text" className="form-control form-control-sm" placeholder="Search..." />
                        <span className="input-group-text bg-transparent border-start-0"><i className="bi bi-search"></i></span>
                    </div>
                </div>
                <div className="card-body p-0">
                    <div className="table-responsive">
                        <table className="table table-hover mb-0 align-middle">
                            <thead className="table-light">
                                <tr>
                                    <th>Family Name</th>
                                    <th>Head of the Family</th>
                                    <th>Area</th>
                                    <th>Last Visit Date</th>
                                    <th className="text-center">Actions</th>
                                </tr>
                            </thead>
                            <tbody>
                                {todayVisits.map((visit, idx) => (
                                    <tr key={idx}>
                                        <td className="fw-medium">{visit.family}</td>
                                        <td>{visit.head}</td>
                                        <td>{visit.area}</td>
                                        <td>{visit.date}</td>
                                        <td className="text-center">
                                            <button className="btn btn-sm btn-outline-theme me-2"><i className="bi bi-telephone-fill"></i> Call</button>
                                            <button className="btn btn-sm btn-outline-theme"><i className="bi bi-geo-alt-fill"></i> Navigate</button>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </div>
            </div>

            {/* Pending Visits Table */}
            <div className="card">
                <div className="card-header bg-white d-flex justify-content-between align-items-center py-3">
                    <h5 className="mb-0 text-theme fw-bold">Pending Visits</h5>
                    <div className="d-flex gap-2">
                        <select className="form-select form-select-sm" style={{ width: '100px' }}>
                            <option>Filter</option>
                        </select>
                        <div className="input-group shadow-none" style={{ maxWidth: '250px' }}>
                            <input type="text" className="form-control form-control-sm" placeholder="Search..." />
                            <span className="input-group-text bg-transparent border-start-0"><i className="bi bi-search"></i></span>
                        </div>
                    </div>
                </div>
                <div className="card-body p-0">
                    <div className="table-responsive">
                        <table className="table table-hover mb-0 align-middle">
                            <thead className="table-light">
                                <tr>
                                    <th>Family Name</th>
                                    <th>Head of the Family</th>
                                    <th>Area</th>
                                    <th>Last Visit Date</th>
                                    <th>Next Follow up</th>
                                    <th className="text-center">Actions</th>
                                </tr>
                            </thead>
                            <tbody>
                                {todayVisits.map((visit, idx) => (
                                    <tr key={idx}>
                                        <td className="fw-medium">{visit.family}</td>
                                        <td>{visit.head}</td>
                                        <td>{visit.area}</td>
                                        <td>{visit.date}</td>
                                        <td>20 Jan 2026</td>
                                        <td className="text-center">
                                            <button className="btn btn-sm btn-outline-theme me-2"><i className="bi bi-telephone-fill"></i> Call</button>
                                            <button className="btn btn-sm btn-outline-theme"><i className="bi bi-geo-alt-fill"></i> Navigate</button>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </div>
                <div className="card-footer bg-white text-center py-2">
                    <button className="btn btn-link btn-sm text-decoration-none text-muted">View More <i className="bi bi-chevron-down"></i></button>
                </div>
            </div>
        </div>
    );
};

export default Home;
