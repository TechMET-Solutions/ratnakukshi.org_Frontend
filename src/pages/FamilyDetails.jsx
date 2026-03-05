import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../api/axios';
import FamilyDetailsForm from '../components/FamilyDetailsForm';

const FamilyDetails = () => {
    const navigate = useNavigate();
    const [diksharthies, setDiksharthies] = useState([]);
    const [searchQuery, setSearchQuery] = useState('');
    const [selectedDiksharthi, setSelectedDiksharthi] = useState(null);

    useEffect(() => {
        fetchDiksharthies();
    }, []);

    const fetchDiksharthies = async () => {
        try {
            const response = await api.get('/diksharthi');
            setDiksharthies(response.data);
        } catch (error) {
            console.error("Failed to fetch diksharthies", error);
        }
    };

    const filteredDiksharthies = diksharthies.filter(d =>
    (d.sadhu_sadhvi_name?.toLowerCase().includes(searchQuery.toLowerCase()) ||
        d.diksharthi_id?.toLowerCase().includes(searchQuery.toLowerCase()))
    );

    return (
        <div className="container-fluid p-0">
            <div className="d-flex flex-column flex-md-row justify-content-between align-items-md-center p-4 gap-3 bg-white border-bottom shadow-sm sticky-top" style={{ zIndex: 10 }}>
                <div className="d-flex align-items-center">
                    <button className="btn btn-link text-decoration-none text-secondary p-0 me-3" onClick={() => navigate('/diksharthi')}>
                        <i className="bi bi-arrow-left fs-4"></i>
                    </button>
                    <h4 className="fw-bold m-0 text-secondary">Family Basic Details</h4>
                </div>

                <div className="position-relative" style={{ minWidth: '320px' }}>
                    <i className="bi bi-search position-absolute top-50 start-0 translate-middle-y ms-3 text-muted"></i>
                    <input
                        type="text"
                        className="form-control rounded-8 ps-5 bg-light"
                        placeholder="Search Diksharthi Name or ID..."
                        value={searchQuery}
                        onChange={(e) => {
                            setSearchQuery(e.target.value);
                            if (selectedDiksharthi) setSelectedDiksharthi(null);
                        }}
                    />
                    {searchQuery && !selectedDiksharthi && filteredDiksharthies.length > 0 && (
                        <div className="position-absolute bg-white shadow-lg rounded-3 mt-2 w-100 p-2 overflow-auto" style={{ zIndex: 100, maxHeight: '250px' }}>
                            {filteredDiksharthies.map(d => (
                                <div
                                    key={d.id}
                                    className="p-3 cursor-pointer hover-bg-light rounded small border-bottom last-border-0"
                                    onClick={() => {
                                        setSelectedDiksharthi(d);
                                        setSearchQuery(d.sadhu_sadhvi_name);
                                    }}
                                >
                                    <div className="fw-bold">{d.sadhu_sadhvi_name}</div>
                                    <div className="text-muted small">ID: {d.diksharthi_id} | Guru: {d.guru_name}</div>
                                </div>
                            ))}
                        </div>
                    )}
                </div>
            </div>

            <div className="py-4 px-4">
                {selectedDiksharthi ? (
                    <>
                        <div className="alert border-0 text-white d-flex justify-content-between align-items-center mb-4 shadow-sm" style={{ backgroundColor: 'var(--primary-color)' }}>
                            <div>
                                <i className="bi bi-person-check-fill me-2 fs-5"></i>
                                Selected Diksharthi: <strong>{selectedDiksharthi.sadhu_sadhvi_name}</strong> <span className="ms-2 opacity-75">({selectedDiksharthi.diksharthi_id})</span>
                            </div>
                            <button className="btn btn-sm btn-light fw-bold" onClick={() => { setSelectedDiksharthi(null); setSearchQuery(''); }}>Change</button>
                        </div>
                        <div className="card shadow-sm border-0 rounded-4 overflow-hidden mb-5">
                            <div className="card-body p-4 p-md-5">
                                <FamilyDetailsForm
                                    diksharthiId={selectedDiksharthi.id}
                                    onSaveSuccess={() => navigate('/diksharthi')}
                                />
                            </div>
                        </div>
                    </>
                ) : (
                    <div className="text-center py-5">
                        <i className="bi bi-search fs-1 text-muted mb-3 d-block"></i>
                        <h5 className="text-secondary">Please search and select a Diksharthi to add family details</h5>
                    </div>
                )}
            </div>

            <style>{`
                .cursor-pointer { cursor: pointer; }
                .hover-bg-light:hover { background-color: #f8f9fa; }
                .rounded-8 { border-radius: 8px; }
            `}</style>
        </div>
    );
};

export default FamilyDetails;
