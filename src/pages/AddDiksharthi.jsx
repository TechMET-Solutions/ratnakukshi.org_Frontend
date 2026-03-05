import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../api/axios';
import FamilyDetailsForm from '../components/FamilyDetailsForm';
import FinancialDetailsForm from '../components/FinancialDetailsForm';
import LoanDetailsForm from '../components/LoanDetailsForm';

const AddDiksharthi = () => {
    const [activeTab, setActiveTab] = useState('details');
    const [isSaved, setIsSaved] = useState(false);
    const [showModal, setShowModal] = useState(false);
    const [generatedId, setGeneratedId] = useState('');
    const [dbId, setDbId] = useState(null);
    const [loading, setLoading] = useState(false);
    const navigate = useNavigate();

    const [formData, setFormData] = useState({
        sadhu_sadhvi_name: '',
        monastic_gender: 'Sadhu',
        dob: '',
        pad: 'Muni',
        samudaay: '',
        guru_name: '',
        under_acharya_ji: '',
        gachadhipati_name: '',
        gachh_name: '',
        is_alive: true,
        sect: 'Shwetambar Murtipujak'
    });
    const [photo, setPhoto] = useState(null);
    const [photoPreview, setPhotoPreview] = useState(null);
    const [errors, setErrors] = useState({});

    const handleInputChange = (e) => {
        const { name, value, type, checked } = e.target;
        setFormData({
            ...formData,
            [name]: type === 'checkbox' ? checked : value
        });
        // Clear error when user types
        if (errors[name]) {
            setErrors({ ...errors, [name]: null });
        }
    };

    const handleFileChange = (e) => {
        const file = e.target.files[0];
        if (file) {
            setPhoto(file);
            setPhotoPreview(URL.createObjectURL(file));
        }
    };

    const validateForm = () => {
        const newErrors = {};
        if (!formData.sadhu_sadhvi_name.trim()) newErrors.sadhu_sadhvi_name = "Name is required";
        if (!formData.dob) newErrors.dob = "Date of Birth is required";
        if (!formData.samudaay.trim()) newErrors.samudaay = "Samudaay is required";
        if (!formData.guru_name.trim()) newErrors.guru_name = "Guru name is required";
        if (!formData.under_acharya_ji.trim()) newErrors.under_acharya_ji = "Acharya name is required";
        if (!formData.gachadhipati_name.trim()) newErrors.gachadhipati_name = "Gachadhipati name is required";
        if (!formData.gachh_name.trim()) newErrors.gachh_name = "Gachh name is required";

        setErrors(newErrors);
        return Object.keys(newErrors).length === 0;
    };

    const handleSave = async () => {
        if (!validateForm()) return;

        setLoading(true);
        const data = new FormData();
        Object.keys(formData).forEach(key => {
            if (key === 'is_alive') {
                data.append(key, formData[key] ? 1 : 0);
            } else {
                data.append(key, formData[key]);
            }
        });
        if (photo) {
            data.append('photo', photo);
        }

        try {
            const response = await api.post('/diksharthi', data, {
                headers: { 'Content-Type': 'multipart/form-data' }
            });
            setGeneratedId(response.data.diksharthi_id);
            setDbId(response.data.id);
            setIsSaved(true);
            setShowModal(true);
        } catch (error) {
            alert(error.response?.data?.message || "Failed to save details");
        } finally {
            setLoading(false);
        }
    };


    const tabs = [
        { id: 'details', label: 'Diksharthi Details' },
        { id: 'assistance', label: 'Assistance Family Details' },
        { id: 'financial', label: 'Current Financial Details' },
        { id: 'loans', label: 'Loan Details' }
    ];

    const renderTabContent = () => {
        switch (activeTab) {
            case 'details':
                return (
                    <div className="row g-4 text-start">
                        <div className="col-md-9">
                            <label className="form-label fw-semibold">Names of P. Pujya. Sadhu / Sadhvi ji:</label>
                            <input type="text" name="sadhu_sadhvi_name" value={formData.sadhu_sadhvi_name} onChange={handleInputChange} className={`form-control ${errors.sadhu_sadhvi_name ? 'is-invalid' : ''}`} placeholder="Enter name" required disabled={isSaved} />
                            {errors.sadhu_sadhvi_name && <div className="invalid-feedback">{errors.sadhu_sadhvi_name}</div>}
                        </div>
                        <div className="col-md-3">
                            <label className="form-label fw-semibold d-block mb-3">Upload Photo:</label>
                            <div className="d-flex align-items-center gap-3">
                                <div className="bg-light rounded-circle shadow-sm d-flex align-items-center justify-content-center overflow-hidden" style={{ width: '64px', height: '64px', border: '1px solid #ddd' }}>
                                    {photoPreview ? (
                                        <img src={photoPreview} alt="Preview" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                                    ) : (
                                        <i className="bi bi-camera fs-3 text-muted"></i>
                                    )}
                                </div>
                                <label className="btn btn-sm btn-outline-primary mb-0" style={{ cursor: 'pointer' }}>
                                    Choose
                                    <input type="file" className="d-none" onChange={handleFileChange} accept="image/*" disabled={isSaved} />
                                </label>
                            </div>
                        </div>

                        <div className="col-md-6">
                            <label className="form-label fw-semibold">Date of Birth of Maharaj saheb:</label>
                            <input type="date" name="dob" value={formData.dob} onChange={handleInputChange} className={`form-control ${errors.dob ? 'is-invalid' : ''}`} disabled={isSaved} />
                            {errors.dob && <div className="invalid-feedback">{errors.dob}</div>}
                        </div>
                        <div className="col-md-6">
                            <label className="form-label fw-semibold">Pad (Acharya, Upadhyay, Gani, Muni, Sadhvi):</label>
                            <select name="pad" value={formData.pad} onChange={handleInputChange} className="form-select" disabled={isSaved}>
                                <option value="Acharya">Acharya</option>
                                <option value="Upadhyay">Upadhyay</option>
                                <option value="Gani">Gani</option>
                                <option value="Muni">Muni</option>
                                <option value="Sadhvi">Sadhvi</option>
                            </select>
                        </div>
                        <div className="col-md-6">
                            <label className="form-label fw-semibold">Samudaay:</label>
                            <input type="text" name="samudaay" value={formData.samudaay} onChange={handleInputChange} className={`form-control ${errors.samudaay ? 'is-invalid' : ''}`} placeholder="Enter Samudaay" disabled={isSaved} />
                            {errors.samudaay && <div className="invalid-feedback">{errors.samudaay}</div>}
                        </div>
                        <div className="col-md-6">
                            <label className="form-label fw-semibold">Name of respected Guru/Guruni:</label>
                            <input type="text" name="guru_name" value={formData.guru_name} onChange={handleInputChange} className={`form-control ${errors.guru_name ? 'is-invalid' : ''}`} placeholder="Enter Guru name" disabled={isSaved} />
                            {errors.guru_name && <div className="invalid-feedback">{errors.guru_name}</div>}
                        </div>
                        <div className="col-md-6">
                            <label className="form-label fw-semibold">Under which Acharya ji You are:</label>
                            <input type="text" name="under_acharya_ji" value={formData.under_acharya_ji} onChange={handleInputChange} className={`form-control ${errors.under_acharya_ji ? 'is-invalid' : ''}`} placeholder="Enter Acharya name" disabled={isSaved} />
                            {errors.under_acharya_ji && <div className="invalid-feedback">{errors.under_acharya_ji}</div>}
                        </div>
                        <div className="col-md-6">
                            <label className="form-label fw-semibold d-block mb-2">Monastic Gender <span className="text-danger">*</span></label>
                            <div className="d-flex gap-4 pt-2">
                                <div className="form-check custom-radio">
                                    <input className="form-check-input" type="radio" name="monastic_gender" id="genderSadhu" value="Sadhu" checked={formData.monastic_gender === 'Sadhu'} onChange={handleInputChange} disabled={isSaved} />
                                    <label className="form-check-label fw-bold" htmlFor="genderSadhu">Sadhu</label>
                                </div>
                                <div className="form-check custom-radio">
                                    <input className="form-check-input" type="radio" name="monastic_gender" id="genderSadhvi" value="Sadhvi" checked={formData.monastic_gender === 'Sadhvi'} onChange={handleInputChange} disabled={isSaved} />
                                    <label className="form-check-label fw-bold" htmlFor="genderSadhvi">Sadhvi</label>
                                </div>
                            </div>
                        </div>
                        <div className="col-md-6">
                            <label className="form-label fw-semibold">Name of Gachadhipati / Gadipati:</label>
                            <input type="text" name="gachadhipati_name" value={formData.gachadhipati_name} onChange={handleInputChange} className={`form-control ${errors.gachadhipati_name ? 'is-invalid' : ''}`} placeholder="Enter name" disabled={isSaved} />
                            {errors.gachadhipati_name && <div className="invalid-feedback">{errors.gachadhipati_name}</div>}
                        </div>
                        <div className="col-md-12">
                            <label className="form-label fw-semibold">Name of Gachh:</label>
                            <input type="text" name="gachh_name" value={formData.gachh_name} onChange={handleInputChange} className={`form-control ${errors.gachh_name ? 'is-invalid' : ''}`} placeholder="Enter Gachh name" disabled={isSaved} />
                            {errors.gachh_name && <div className="invalid-feedback">{errors.gachh_name}</div>}
                        </div>

                        <div className="col-md-12 d-flex align-items-center gap-3">
                            <label className="form-label fw-semibold mb-0">Is he/she currently alive?</label>
                            <div className="form-check form-check-inline">
                                <input className="form-check-input" type="radio" name="is_alive" checked={formData.is_alive === true} onChange={() => setFormData({ ...formData, is_alive: true })} disabled={isSaved} />
                                <label className="form-check-label">Yes</label>
                            </div>
                            <div className="form-check form-check-inline">
                                <input className="form-check-input" type="radio" name="is_alive" checked={formData.is_alive === false} onChange={() => setFormData({ ...formData, is_alive: false })} disabled={isSaved} />
                                <label className="form-check-label">No</label>
                            </div>
                        </div>
                        <div className="col-md-12 border-top pt-3">
                            <div className="d-flex flex-wrap gap-4">
                                {['Shwetambar Murtipujak', 'Stanakvasi', 'Terapanthi', 'Digambar'].map(sect => (
                                    <div className="form-check" key={sect}>
                                        <input className="form-check-input" type="radio" name="sect" value={sect} checked={formData.sect === sect} onChange={handleInputChange} disabled={isSaved} />
                                        <label className="form-check-label fw-semibold">{sect}</label>
                                    </div>
                                ))}
                            </div>
                        </div>
                    </div>
                );
            case 'assistance':
                return (
                    <div className="animate-slide-up">
                        <FamilyDetailsForm
                            diksharthiId={dbId}
                            onSaveSuccess={() => setActiveTab('financial')}
                        />
                    </div>
                );
            case 'financial':
                return (
                    <div className="animate-slide-up">
                        <FinancialDetailsForm
                            diksharthiId={dbId}
                            onSaveSuccess={() => setActiveTab('loans')}
                        />
                    </div>
                );
            case 'loans':
                return (
                    <div className="animate-slide-up">
                        <LoanDetailsForm
                            diksharthiId={dbId}
                            onSaveSuccess={() => navigate('/diksharthi')}
                        />
                    </div>
                );
            default:
                return null;
        }
    };

    return (
        <div className="container-fluid p-0 position-relative">
            <div className="d-flex align-items-center mb-4">
                <button className="btn btn-link text-decoration-none text-secondary p-0 me-3" onClick={() => navigate('/diksharthi')}>
                    <i className="bi bi-arrow-left fs-4"></i>
                </button>
                <h4 className="fw-bold m-0 text-secondary">Add New Diksharthi</h4>
            </div>

            <div className={`card shadow-sm border-0 ${showModal ? 'opacity-25' : ''}`}>
                <div className="card-header bg-white border-bottom-0 pt-3">
                    <ul className="nav nav-tabs card-header-tabs custom-tabs">
                        {tabs.map(tab => (
                            <li className="nav-item" key={tab.id}>
                                <button
                                    className={`nav-link border-0 fw-semibold px-4 pb-3 ${activeTab === tab.id ? 'active' : 'text-muted'}`}
                                    onClick={() => (tab.id === 'details' || isSaved) && setActiveTab(tab.id)}
                                    style={{
                                        background: 'none',
                                        opacity: (tab.id !== 'details' && !isSaved) ? 0.5 : 1,
                                        cursor: (tab.id !== 'details' && !isSaved) ? 'not-allowed' : 'pointer'
                                    }}
                                >
                                    {tab.label}
                                </button>
                            </li>
                        ))}
                    </ul>
                </div>
                <div className="card-body p-4 min-vh-50">
                    <div className="tab-content">
                        {renderTabContent()}
                    </div>
                </div>
                <div className="card-footer bg-white border-top-0 p-4 d-flex justify-content-end gap-2">
                    <button className="btn btn-light px-4 border" onClick={() => navigate('/diksharthi')}>Cancel</button>
                    {activeTab === 'details' && (
                        !isSaved ? (
                            <button className="btn btn-primary px-4 shadow-sm" onClick={handleSave} disabled={loading}>
                                {loading ? 'Saving...' : 'Save & Continue'}
                            </button>
                        ) : (
                            <button className="btn btn-success px-4" onClick={() => setActiveTab('assistance')}>Next Section</button>
                        )
                    )}
                </div>
            </div>

            {/* Success Modal - Positioned Fixed */}
            {showModal && (
                <div className="position-fixed top-50 start-50 translate-middle shadow-lg bg-white rounded-4 p-5 text-center border overflow-hidden" style={{ minWidth: '450px', zIndex: 1050 }}>
                    <h3 className="fw-bold mb-3 mt-2">Diksharthi Details Saved Successfully</h3>
                    <p className="text-secondary mb-4 px-4">Diksharthi details have been saved successfully.</p>

                    <div className="mb-1 text-secondary">Diksharthi ID : <span className="fw-bold text-dark fs-4 ms-1">{generatedId}</span></div>
                    <p className="text-muted small mb-4">(Please note this ID for future reference.)</p>

                    <button
                        className="btn w-50 py-2 fw-bold"
                        style={{ backgroundColor: 'var(--primary-color)', color: 'white', borderRadius: '8px' }}
                        onClick={() => setShowModal(false)}
                    >
                        Close
                    </button>
                </div>
            )}

            <style>{`
                .custom-tabs .nav-link.active {
                    color: var(--primary-color) !important;
                    border-bottom: 3px solid var(--primary-color) !important;
                    border-radius: 0;
                }
                .custom-tabs .nav-link {
                    border-radius: 0;
                    margin-bottom: -1px;
                }
                .form-control, .form-select {
                    background-color: #f8f9fa;
                    border: 1px solid #dee2e6;
                    padding: 0.75rem;
                }
                .form-control:focus, .form-select:focus {
                    background-color: #fff;
                    box-shadow: 0 0 0 0.25rem rgba(66, 133, 244, 0.1);
                    border-color: var(--primary-color);
                }
            `}</style>
        </div>
    );
};

export default AddDiksharthi;

