import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import api from '../api/axios';
import FamilyDetailsForm from '../components/FamilyDetailsForm';
import FinancialDetailsForm from '../components/FinancialDetailsForm';
import LoanDetailsForm from '../components/LoanDetailsForm';

const EditDiksharthi = () => {
    const { id } = useParams();
    const navigate = useNavigate();
    const [activeTab, setActiveTab] = useState('details');
    const [loading, setLoading] = useState(true);
    const [dbId, setDbId] = useState(null);
    const [diksharthiIdString, setDiksharthiIdString] = useState('');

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

    useEffect(() => {
        const fetchData = async () => {
            try {
                const response = await api.get(`/diksharthi/${id}`);
                const data = response.data;
                // Format date for the input field (YYYY-MM-DD)
                if (data.dob) {
                    data.dob = new Date(data.dob).toISOString().split('T')[0];
                }
                setFormData({
                    sadhu_sadhvi_name: data.sadhu_sadhvi_name || '',
                    monastic_gender: data.monastic_gender || 'Sadhu',
                    dob: data.dob || '',
                    pad: data.pad || 'Muni',
                    samudaay: data.samudaay || '',
                    guru_name: data.guru_name || '',
                    under_acharya_ji: data.under_acharya_ji || '',
                    gachadhipati_name: data.gachadhipati_name || '',
                    gachh_name: data.gachh_name || '',
                    is_alive: data.is_alive === 1 || data.is_alive === true,
                    sect: data.sect || 'Shwetambar Murtipujak'
                });
                if (data.photo) {
                    setPhotoPreview(`${import.meta.env.VITE_API_BASE_URL || 'http://localhost:3000'}/uploads/${data.photo}`);
                }
                setDbId(data.id);
                setDiksharthiIdString(data.diksharthi_id);
            } catch (error) {
                console.error("Error fetching diksharthi:", error);
                alert("Failed to load Diksharthi details");
                navigate('/diksharthi');
            } finally {
                setLoading(false);
            }
        };
        fetchData();
    }, [id, navigate]);

    const handleInputChange = (e) => {
        const { name, value, type, checked } = e.target;
        setFormData({
            ...formData,
            [name]: type === 'checkbox' ? checked : value
        });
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

    const handleUpdate = async () => {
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
            await api.put(`/diksharthi/${id}`, data, {
                headers: { 'Content-Type': 'multipart/form-data' }
            });
            alert("Diksharthi details updated successfully");
        } catch (error) {
            alert(error.response?.data?.message || "Failed to update details");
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
        if (loading) return <div className="text-center py-5"><div className="spinner-border text-primary"></div></div>;

        switch (activeTab) {
            case 'details':
                return (
                    <div className="row g-4 text-start">
                        <div className="col-md-12">
                            <label className="form-label fw-semibold text-muted">Diksharthi ID:</label>
                            <input type="text" className="form-control-plaintext fs-4 fw-bold text-primary ps-0" value={diksharthiIdString} readOnly />
                        </div>
                        <div className="col-md-9">
                            <label className="form-label fw-semibold">Names of P. Pujya. Sadhu / Sadhvi ji:</label>
                            <input type="text" name="sadhu_sadhvi_name" value={formData.sadhu_sadhvi_name} onChange={handleInputChange} className={`form-control ${errors.sadhu_sadhvi_name ? 'is-invalid' : ''}`} placeholder="Enter name" required />
                            {errors.sadhu_sadhvi_name && <div className="invalid-feedback">{errors.sadhu_sadhvi_name}</div>}
                        </div>
                        <div className="col-md-3">
                            <label className="form-label fw-semibold d-block mb-3">Photo:</label>
                            <div className="d-flex align-items-center gap-3">
                                <div className="bg-light rounded-circle shadow-sm d-flex align-items-center justify-content-center overflow-hidden" style={{ width: '64px', height: '64px', border: '1px solid #ddd' }}>
                                    {photoPreview ? (
                                        <img src={photoPreview} alt="Preview" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                                    ) : (
                                        <i className="bi bi-camera fs-3 text-muted"></i>
                                    )}
                                </div>
                                <label className="btn btn-sm btn-outline-primary mb-0" style={{ cursor: 'pointer' }}>
                                    Change
                                    <input type="file" className="d-none" onChange={handleFileChange} accept="image/*" />
                                </label>
                            </div>
                        </div>

                        <div className="col-md-6 mt-2">
                            <label className="form-label fw-semibold">Sect:</label>
                            <select name="sect" value={formData.sect} onChange={handleInputChange} className="form-select">
                                <option value="Shwetambar Murtipujak">Shwetambar Murtipujak</option>
                                <option value="Stanakvasi">Stanakvasi</option>
                                <option value="Terapanthi">Terapanthi</option>
                                <option value="Digambar">Digambar</option>
                            </select>
                        </div>

                        <div className="col-md-6">
                            <label className="form-label fw-semibold">Date of Birth of Maharaj saheb:</label>
                            <input type="date" name="dob" value={formData.dob} onChange={handleInputChange} className={`form-control ${errors.dob ? 'is-invalid' : ''}`} />
                            {errors.dob && <div className="invalid-feedback">{errors.dob}</div>}
                        </div>
                        <div className="col-md-6">
                            <label className="form-label fw-semibold">Pad (Acharya, Upadhyay, Gani, Muni, Sadhvi):</label>
                            <select name="pad" value={formData.pad} onChange={handleInputChange} className="form-select">
                                <option value="Acharya">Acharya</option>
                                <option value="Upadhyay">Upadhyay</option>
                                <option value="Gani">Gani</option>
                                <option value="Muni">Muni</option>
                                <option value="Sadhvi">Sadhvi</option>
                            </select>
                        </div>
                        <div className="col-md-6">
                            <label className="form-label fw-semibold">Samudaay:</label>
                            <input type="text" name="samudaay" value={formData.samudaay} onChange={handleInputChange} className={`form-control ${errors.samudaay ? 'is-invalid' : ''}`} placeholder="Enter Samudaay" />
                            {errors.samudaay && <div className="invalid-feedback">{errors.samudaay}</div>}
                        </div>
                        <div className="col-md-6">
                            <label className="form-label fw-semibold">Diksha Guru's Name (P.P. Guru Bhagwan):</label>
                            <input type="text" name="guru_name" value={formData.guru_name} onChange={handleInputChange} className={`form-control ${errors.guru_name ? 'is-invalid' : ''}`} placeholder="Enter Guru's name" />
                            {errors.guru_name && <div className="invalid-feedback">{errors.guru_name}</div>}
                        </div>
                        <div className="col-md-6">
                            <label className="form-label fw-semibold">Currently under (Acharya) ji name:</label>
                            <input type="text" name="under_acharya_ji" value={formData.under_acharya_ji} onChange={handleInputChange} className={`form-control ${errors.under_acharya_ji ? 'is-invalid' : ''}`} placeholder="Enter Acharya's name" />
                            {errors.under_acharya_ji && <div className="invalid-feedback">{errors.under_acharya_ji}</div>}
                        </div>
                        <div className="col-md-6">
                            <label className="form-label fw-semibold d-block mb-2">Monastic Gender <span className="text-danger">*</span></label>
                            <div className="d-flex gap-4 pt-2">
                                <div className="form-check custom-radio">
                                    <input className="form-check-input" type="radio" name="monastic_gender" id="genderSadhu" value="Sadhu" checked={formData.monastic_gender === 'Sadhu'} onChange={handleInputChange} />
                                    <label className="form-check-label fw-bold" htmlFor="genderSadhu">Sadhu</label>
                                </div>
                                <div className="form-check custom-radio">
                                    <input className="form-check-input" type="radio" name="monastic_gender" id="genderSadhvi" value="Sadhvi" checked={formData.monastic_gender === 'Sadhvi'} onChange={handleInputChange} />
                                    <label className="form-check-label fw-bold" htmlFor="genderSadhvi">Sadhvi</label>
                                </div>
                            </div>
                        </div>
                        <div className="col-md-6">
                            <label className="form-label fw-semibold">Gachadhipati Name:</label>
                            <input type="text" name="gachadhipati_name" value={formData.gachadhipati_name} onChange={handleInputChange} className={`form-control ${errors.gachadhipati_name ? 'is-invalid' : ''}`} placeholder="Enter Gachadhipati Name" />
                            {errors.gachadhipati_name && <div className="invalid-feedback">{errors.gachadhipati_name}</div>}
                        </div>
                        <div className="col-md-6">
                            <label className="form-label fw-semibold">Gachh Name:</label>
                            <input type="text" name="gachh_name" value={formData.gachh_name} onChange={handleInputChange} className={`form-control ${errors.gachh_name ? 'is-invalid' : ''}`} placeholder="Enter Gachh Name" />
                            {errors.gachh_name && <div className="invalid-feedback">{errors.gachh_name}</div>}
                        </div>
                        <div className="col-md-6 mt-4">
                            <div className="form-check form-switch p-0 d-flex align-items-center gap-3">
                                <label className="form-check-label fw-bold m-0" htmlFor="isAlive">Is Alive?</label>
                                <input className="form-check-input ms-0" type="checkbox" id="isAlive" name="is_alive" checked={formData.is_alive} onChange={handleInputChange} style={{ width: '50px', height: '25px' }} />
                            </div>
                        </div>
                        <div className="col-12 mt-5 pt-3 border-top text-end">
                            <button type="button" className="btn btn-primary px-5 py-2 shadow-sm fw-bold" onClick={handleUpdate} disabled={loading}>
                                {loading ? 'Updating...' : 'Update Basic details'}
                            </button>
                        </div>
                    </div>
                );
            case 'assistance':
                return <FamilyDetailsForm diksharthiId={dbId} onSaveSuccess={() => alert("Family details saved/updated successfully")} />;
            case 'financial':
                return <FinancialDetailsForm diksharthiId={dbId} onSaveSuccess={() => alert("Financial details saved/updated successfully")} />;
            case 'loans':
                return <LoanDetailsForm diksharthiId={dbId} onSaveSuccess={() => navigate('/diksharthi')} />;
            default:
                return null;
        }
    };

    return (
        <div className="container-fluid p-0">
            <div className="d-flex align-items-center mb-4 p-2">
                <button className="btn btn-link text-decoration-none text-secondary p-0 me-3" onClick={() => navigate('/diksharthi')}>
                    <i className="bi bi-arrow-left fs-4"></i>
                </button>
                <h4 className="fw-bold m-0 text-secondary">Edit Diksharthi Profile</h4>
            </div>

            <div className="card shadow-sm border-0 rounded-4 overflow-hidden">
                <div className="card-header bg-white border-0 p-0">
                    <ul className="nav nav-tabs nav-fill border-0">
                        {tabs.map(tab => (
                            <li className="nav-item" key={tab.id}>
                                <button
                                    className={`nav-link border-0 text-dark fw-bold py-3 ${activeTab === tab.id ? 'active-tab' : 'inactive-tab'}`}
                                    onClick={() => setActiveTab(tab.id)}
                                    style={{
                                        borderBottom: activeTab === tab.id ? '4px solid var(--primary-color)' : '4px solid transparent',
                                        transition: 'all 0.3s ease'
                                    }}
                                >
                                    {tab.label}
                                </button>
                            </li>
                        ))}
                    </ul>
                </div>
                <div className="card-body p-4 p-md-5 bg-white">
                    <div className="tab-pane fade show active">
                        {renderTabContent()}
                    </div>
                </div>
            </div>

            <style>{`
                .active-tab {
                    color: var(--primary-color) !important;
                    background-color: #fff;
                }
                .inactive-tab {
                    background-color: #f8f9fa;
                    color: #6c757d !important;
                }
                .inactive-tab:hover {
                    background-color: #eeeeee;
                }
                .form-control, .form-select {
                    padding: 0.75rem;
                    background-color: #f8f9fa;
                }
                .form-control:focus, .form-select:focus {
                    background-color: #fff;
                    border-color: var(--primary-color);
                    box-shadow: 0 0 0 0.25rem rgba(66, 133, 244, 0.1);
                }
                .nav-link.active-tab {
                    border-radius: 0;
                }
            `}</style>
        </div>
    );
};

export default EditDiksharthi;
