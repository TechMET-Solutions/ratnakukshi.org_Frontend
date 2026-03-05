import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import api from '../api/axios';

const KaryakartaView = () => {
    const { id } = useParams();
    const navigate = useNavigate();
    const [karyakarta, setKaryakarta] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchDetails = async () => {
            try {
                const response = await api.get(`/karyakarta/${id}`);
                setKaryakarta(response.data);
            } catch (error) {
                console.error("Error fetching details", error);
                alert("Could not load Karyakarta details");
                navigate('/karyakarta');
            } finally {
                setLoading(false);
            }
        };
        fetchDetails();
    }, [id]);

    if (loading) return <div className="text-center py-5"><div className="spinner-border text-danger"></div></div>;
    if (!karyakarta) return null;

    return (
        <div className="container-fluid p-0">
            <div className="d-flex align-items-center mb-4">
                <button className="btn btn-link text-decoration-none text-secondary p-0 me-3" onClick={() => navigate('/karyakarta')}>
                    <i className="bi bi-arrow-left fs-4"></i>
                </button>
                <h4 className="fw-bold m-0 text-secondary">Karyakarta Profile</h4>
            </div>

            <div className="row g-4">
                {/* Profile Header Card */}
                <div className="col-lg-4">
                    <div className="card shadow-sm border-0 text-center p-4 h-100">
                        <div className="mb-4">
                            <img
                                src={karyakarta.photo ? `http://localhost:3000/uploads/${karyakarta.photo}` : 'https://via.placeholder.com/200'}
                                alt={karyakarta.name}
                                className="rounded shadow p-1 bg-white"
                                style={{ width: '200px', height: '200px', objectFit: 'cover' }}
                            />
                        </div>
                        <h4 className="fw-bold mb-1">{karyakarta.name}</h4>
                        <p className="text-muted mb-3">ID: KR{String(karyakarta.id).padStart(4, '0')}</p>
                        <span className={`badge rounded-pill px-4 py-2 fs-6 ${karyakarta.status === 'Active' ? 'bg-success' :
                                karyakarta.status === 'Blocked' ? 'bg-danger' : 'bg-secondary'
                            }`}>
                            {karyakarta.status}
                        </span>

                        <div className="mt-4 pt-4 border-top">
                            <button className="btn btn-outline-danger w-100 mb-2" onClick={() => navigate(`/karyakarta/edit/${karyakarta.id}`)}>
                                <i className="bi bi-pencil-square me-2"></i> Edit Profile
                            </button>
                        </div>
                    </div>
                </div>

                {/* Details Section */}
                <div className="col-lg-8">
                    <div className="card shadow-sm border-0 mb-4 text-start">
                        <div className="card-header bg-white py-3 border-0">
                            <h5 className="fw-bold m-0 text-danger"><i className="bi bi-person-lines-fill me-2"></i> Karyakarta Details</h5>
                        </div>
                        <div className="card-body">
                            <div className="row g-4">
                                <div className="col-md-6">
                                    <label className="text-muted small fw-bold">AREA ASSIGNED</label>
                                    <p className="fs-6 m-0">{karyakarta.area_assigned || 'N/A'}</p>
                                </div>
                                <div className="col-md-6">
                                    <label className="text-muted small fw-bold">GENDER</label>
                                    <p className="fs-6 m-0">{karyakarta.gender || 'N/A'}</p>
                                </div>
                                <div className="col-md-6">
                                    <label className="text-muted small fw-bold">CONTACT NUMBER</label>
                                    <p className="fs-6 m-0">{karyakarta.contact_number}</p>
                                </div>
                                <div className="col-md-6">
                                    <label className="text-muted small fw-bold">EMAIL ID</label>
                                    <p className="fs-6 m-0">{karyakarta.email_id}</p>
                                </div>
                                <div className="col-md-6">
                                    <label className="text-muted small fw-bold">DATE OF BIRTH</label>
                                    <p className="fs-6 m-0">{new Date(karyakarta.dob).toLocaleDateString()}</p>
                                </div>
                                <div className="col-md-6">
                                    <label className="text-muted small fw-bold">AGE</label>
                                    <p className="fs-6 m-0">{karyakarta.age} Years</p>
                                </div>
                                <div className="col-md-6">
                                    <label className="text-muted small fw-bold">DATE JOINED</label>
                                    <p className="fs-6 m-0">{new Date(karyakarta.date_joined).toLocaleDateString()}</p>
                                </div>
                                <div className="col-md-6">
                                    <label className="text-muted small fw-bold">EDUCATION</label>
                                    <p className="fs-6 m-0">{karyakarta.education || 'N/A'}</p>
                                </div>
                                <div className="col-12">
                                    <label className="text-muted small fw-bold">ADDRESS</label>
                                    <p className="fs-6 m-0">{karyakarta.address || 'N/A'}</p>
                                </div>
                                <div className="col-12">
                                    <label className="text-muted small fw-bold">REMARKS</label>
                                    <p className="fs-6 m-0 text-muted fst-italic">{karyakarta.remarks || 'No remarks added.'}</p>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Uploaded Documents */}
                    <div className="card shadow-sm border-0 text-start">
                        <div className="card-header bg-white py-3 border-0">
                            <h5 className="fw-bold m-0 text-danger"><i className="bi bi-file-earmark-pdf-fill me-2"></i> Uploaded Documents</h5>
                        </div>
                        <div className="card-body">
                            {karyakarta.documents && karyakarta.documents.length > 0 ? (
                                <div className="row g-3">
                                    {karyakarta.documents.map((doc, idx) => (
                                        <div className="col-md-6" key={idx}>
                                            <div className="d-flex align-items-center p-2 border rounded bg-light">
                                                <i className="bi bi-file-earmark-text fs-4 text-secondary me-2"></i>
                                                <div className="flex-grow-1 overflow-hidden">
                                                    <div className="text-truncate small fw-bold">{doc}</div>
                                                </div>
                                                <a href={`http://localhost:3000/uploads/${doc}`} target="_blank" rel="noopener noreferrer" className="btn btn-sm btn-outline-danger ms-2">View</a>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            ) : (
                                <p className="text-muted m-0">No documents uploaded.</p>
                            )}
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default KaryakartaView;
