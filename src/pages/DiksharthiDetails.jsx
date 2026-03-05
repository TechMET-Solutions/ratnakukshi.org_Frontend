import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../api/axios';

const DiksharthiDetails = () => {
    const navigate = useNavigate();
    const [diksharthies, setDiksharthies] = useState([]);
    const [loading, setLoading] = useState(true);
    const [filters, setFilters] = useState({
        search: '',
        sect: '',
        pad: ''
    });

    const fetchDiksharthies = async () => {
        setLoading(true);
        try {
            const params = new URLSearchParams();
            if (filters.search) params.append('search', filters.search);
            if (filters.sect) params.append('sect', filters.sect);
            if (filters.pad) params.append('pad', filters.pad);

            const queryString = params.toString();
            const url = queryString ? `/diksharthi?${queryString}` : '/diksharthi';

            const response = await api.get(url);
            setDiksharthies(Array.isArray(response.data) ? response.data : []);
        } catch (error) {
            console.error("Error fetching diksharthies:", error);
            // Optionally alert the user or show an error state
            alert("Failed to fetch Diksharthi list. Please ensure the server is running and you are logged in.");
        } finally {
            setLoading(false);
        }
    };


    useEffect(() => {
        const timeoutId = setTimeout(() => {
            fetchDiksharthies();
        }, 500); // Debounce search
        return () => clearTimeout(timeoutId);
    }, [filters]);

    const handleFilterChange = (e) => {
        const { name, value } = e.target;
        setFilters(prev => ({ ...prev, [name]: value }));
    };

    return (
        <div className="container-fluid p-0">
            <div className="d-flex justify-content-between align-items-center mb-4">
                <h4 className="fw-bold m-0 text-secondary">Diksharthi Details</h4>
                <button
                    className="btn btn-danger shadow-sm px-4 py-2"
                    onClick={() => navigate('/diksharthi/add')}
                >
                    <i className="bi bi-plus-lg me-2"></i> Add New Diksharthi
                </button>
            </div>

            {/* Filters Section */}
            <div className="card shadow-sm border-0 mb-4">
                <div className="card-body p-3">
                    <div className="row g-3">
                        <div className="col-md-5">
                            <div className="input-group">
                                <span className="input-group-text bg-white border-end-0">
                                    <i className="bi bi-search text-muted"></i>
                                </span>
                                <input
                                    type="text"
                                    name="search"
                                    className="form-control border-start-0 ps-0"
                                    placeholder="Search by Name or ID..."
                                    value={filters.search}
                                    onChange={handleFilterChange}
                                />
                            </div>
                        </div>
                        <div className="col-md-3">
                            <select
                                name="sect"
                                className="form-select"
                                value={filters.sect}
                                onChange={handleFilterChange}
                            >
                                <option value="">All Sects</option>
                                <option value="Shwetambar Murtipujak">Shwetambar Murtipujak</option>
                                <option value="Stanakvasi">Stanakvasi</option>
                                <option value="Terapanthi">Terapanthi</option>
                                <option value="Digambar">Digambar</option>
                            </select>
                        </div>
                        <div className="col-md-3">
                            <select
                                name="pad"
                                className="form-select"
                                value={filters.pad}
                                onChange={handleFilterChange}
                            >
                                <option value="">All Pads</option>
                                <option value="Acharya">Acharya</option>
                                <option value="Upadhyay">Upadhyay</option>
                                <option value="Gani">Gani</option>
                                <option value="Muni">Muni</option>
                                <option value="Sadhvi">Sadhvi</option>
                            </select>
                        </div>
                        <div className="col-md-1 d-flex gap-2">
                            <button className="btn btn-outline-secondary w-100" title="Reset Filters" onClick={() => setFilters({ search: '', sect: '', pad: '' })}>
                                <i className="bi bi-arrow-counterclockwise"></i>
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
                                    <th className="px-4 py-3 text-center">Photo</th>
                                    <th className="px-4 py-3">Diksharthi ID</th>
                                    <th className="py-3">Sadhu/Sadhvi Name</th>
                                    <th className="py-3">Pad</th>
                                    <th className="py-3">Sect</th>
                                    <th className="py-3">Alive Status</th>
                                    <th className="text-center py-3">Actions</th>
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
                                ) : diksharthies.length === 0 ? (
                                    <tr>
                                        <td colSpan="6" className="text-center py-5 text-muted">
                                            {Object.values(filters).some(v => v !== '')
                                                ? "No records match your filters."
                                                : "No records found. Click 'Add New' to begin."
                                            }
                                        </td>
                                    </tr>
                                ) : diksharthies.map((person) => (
                                    <tr key={person.id}>
                                        <td className="px-4 text-center">
                                            <div className="bg-light rounded-circle shadow-sm mx-auto overflow-hidden d-flex align-items-center justify-content-center" style={{ width: '40px', height: '40px', border: '1px solid #eee' }}>
                                                {person.photo ? (
                                                    <img
                                                        src={`${import.meta.env.VITE_API_BASE_URL || 'http://localhost:3000'}/uploads/${person.photo}`}
                                                        alt="Diksharthi"
                                                        style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                                                        onError={(e) => {
                                                            e.target.onerror = null;
                                                            if (e.target.parentNode) {
                                                                e.target.parentNode.innerHTML = '<i class="bi bi-person-circle fs-4 text-muted"></i>';
                                                            }
                                                        }}
                                                    />
                                                ) : (
                                                    <i className="bi bi-person-circle fs-4 text-muted"></i>
                                                )}
                                            </div>
                                        </td>
                                        <td className="px-4 text-theme fw-bold">{person.diksharthi_id}</td>
                                        <td>
                                            <div className="fw-medium">{person.sadhu_sadhvi_name}</div>
                                        </td>
                                        <td>{person.pad}</td>
                                        <td>{person.sect}</td>
                                        <td>
                                            <span className={`badge rounded-pill ${person.is_alive ? 'bg-success-subtle text-success' : 'bg-secondary-subtle text-secondary'} px-3`}>
                                                {person.is_alive ? 'Alive' : 'Not Alive'}
                                            </span>
                                        </td>
                                        <td className="text-center">
                                            <button
                                                className="btn btn-sm text-primary me-2"
                                                onClick={() => navigate(`/diksharthi/edit/${person.id}`)}
                                            >
                                                <i className="bi bi-pencil-square"></i>
                                            </button>
                                            <button className="btn btn-sm text-danger"><i className="bi bi-trash"></i></button>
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


export default DiksharthiDetails;

