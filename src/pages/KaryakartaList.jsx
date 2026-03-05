import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../api/axios';

const KaryakartaList = () => {
    const navigate = useNavigate();
    const [karyakartas, setKaryakartas] = useState([]);
    const [loading, setLoading] = useState(true);
    const [filters, setFilters] = useState({
        search: '',
        area: ''
    });

    const fetchKaryakartas = async () => {
        setLoading(true);
        try {
            const params = new URLSearchParams();
            if (filters.search) params.append('search', filters.search);
            if (filters.area) params.append('area', filters.area);

            const response = await api.get(`/karyakarta?${params.toString()}`);
            setKaryakartas(response.data);
        } catch (error) {
            console.error("Error fetching karyakartas:", error);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        const timeoutId = setTimeout(() => {
            fetchKaryakartas();
        }, 500);
        return () => clearTimeout(timeoutId);
    }, [filters]);

    const handleFilterChange = (e) => {
        const { name, value } = e.target;
        setFilters(prev => ({ ...prev, [name]: value }));
    };

    const handleDelete = async (id, name) => {
        if (window.confirm(`Are you sure you want to delete Karyakarta "${name}"? This will block their login access.`)) {
            try {
                await api.delete(`/karyakarta/${id}`);
                alert("Karyakarta deleted and access blocked.");
                fetchKaryakartas();
            } catch (error) {
                alert("Failed to delete karyakarta");
            }
        }
    };

    return (
        <div className="container-fluid p-0">
            <div className="d-flex justify-content-between align-items-center mb-4">
                <h4 className="fw-bold m-0 text-secondary">Manage Karyakarta</h4>
                <button
                    className="btn btn-danger shadow-sm px-4 py-2"
                    onClick={() => navigate('/karyakarta/add')}
                >
                    <i className="bi bi-plus-lg me-2"></i> Add New
                </button>
            </div>

            {/* Filters */}
            <div className="card shadow-sm border-0 mb-4 bg-light">
                <div className="card-body p-3">
                    <div className="row g-3">
                        <div className="col-md-6">
                            <div className="input-group shadow-sm border rounded">
                                <span className="input-group-text bg-white border-0"><i className="bi bi-search"></i></span>
                                <input
                                    type="text"
                                    name="search"
                                    className="form-control border-0"
                                    placeholder="Search by name..."
                                    value={filters.search}
                                    onChange={handleFilterChange}
                                />
                            </div>
                        </div>
                        <div className="col-md-4">
                            <input
                                type="text"
                                name="area"
                                className="form-control shadow-sm"
                                placeholder="Filter by Area..."
                                value={filters.area}
                                onChange={handleFilterChange}
                            />
                        </div>
                        <div className="col-md-2">
                            <button className="btn btn-outline-secondary w-100 h-100" onClick={() => setFilters({ search: '', area: '' })}>
                                Reset
                            </button>
                        </div>
                    </div>
                </div>
            </div>

            <div className="card shadow-sm border-0">
                <div className="card-body p-0">
                    <div className="table-responsive">
                        <table className="table table-hover align-middle mb-0">
                            <thead className="table-light">
                                <tr>
                                    <th className="px-4">ID</th>
                                    <th>Name</th>
                                    <th>Area Assigned</th>
                                    <th>Contact</th>
                                    <th>Status</th>
                                    <th className="text-center">Actions</th>
                                </tr>
                            </thead>
                            <tbody>
                                {loading ? (
                                    <tr>
                                        <td colSpan="6" className="text-center py-5">
                                            <div className="spinner-border text-theme" role="status">
                                                <span className="visually-hidden">Loading...</span>
                                            </div>
                                        </td>
                                    </tr>
                                ) : karyakartas.length === 0 ? (
                                    <tr>
                                        <td colSpan="6" className="text-center py-5 text-muted">No Karyakartas found.</td>
                                    </tr>
                                ) : karyakartas.map((k) => (
                                    <tr key={k.id}>
                                        <td className="px-4 fw-bold text-muted">KR{String(k.id).padStart(4, '0')}</td>
                                        <td>
                                            <div className="d-flex align-items-center">
                                                <img
                                                    src={k.photo ? `http://localhost:3000/uploads/${k.photo}` : 'https://via.placeholder.com/40'}
                                                    alt=""
                                                    className="rounded-circle me-3"
                                                    style={{ width: '40px', height: '40px', objectFit: 'cover' }}
                                                />
                                                <div>
                                                    <div className="fw-bold text-dark">{k.name}</div>
                                                    <div className="small text-muted">{k.email_id}</div>
                                                </div>
                                            </div>
                                        </td>
                                        <td>{k.area_assigned}</td>
                                        <td>{k.contact_number}</td>
                                        <td>
                                            <span className={`badge rounded-pill px-3 ${k.status === 'Active' ? 'bg-success-subtle text-success' :
                                                    k.status === 'Blocked' ? 'bg-danger-subtle text-danger' : 'bg-secondary-subtle text-secondary'
                                                }`}>
                                                {k.status}
                                            </span>
                                        </td>
                                        <td className="text-center">
                                            <button className="btn btn-sm btn-light border me-2" onClick={() => navigate(`/karyakarta/view/${k.id}`)} title="View">
                                                <i className="bi bi-eye text-info"></i>
                                            </button>
                                            <button className="btn btn-sm btn-light border me-2" onClick={() => navigate(`/karyakarta/edit/${k.id}`)} title="Edit">
                                                <i className="bi bi-pencil text-primary"></i>
                                            </button>
                                            <button className="btn btn-sm btn-light border" onClick={() => handleDelete(k.id, k.name)} title="Delete">
                                                <i className="bi bi-trash text-danger"></i>
                                            </button>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default KaryakartaList;
