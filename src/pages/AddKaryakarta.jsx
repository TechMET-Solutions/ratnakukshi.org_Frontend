import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../api/axios';

const AddKaryakarta = () => {
    const navigate = useNavigate();
    const [loading, setLoading] = useState(false);
    const [formData, setFormData] = useState({
        name: '',
        area_assigned: '',
        date_joined: '',
        contact_number: '',
        email_id: '',
        gender: 'Male',
        address: '',
        dob: '',
        education: '',
        status: 'Active',
        remarks: ''
    });
    const [photo, setPhoto] = useState(null);
    const [documents, setDocuments] = useState([]);
    const [errors, setErrors] = useState({});

    const handleInputChange = (e) => {
        const { name, value } = e.target;
        setFormData({ ...formData, [name]: value });
        if (errors[name]) setErrors({ ...errors, [name]: null });
    };

    const handlePhotoChange = (e) => {
        setPhoto(e.target.files[0]);
    };

    const handleDocumentsChange = (e) => {
        setDocuments(Array.from(e.target.files));
    };

    const validateForm = () => {
        const newErrors = {};
        if (!formData.name.trim()) newErrors.name = "Name is required";
        if (!formData.area_assigned.trim()) newErrors.area_assigned = "Area is required";
        if (!formData.contact_number.trim()) newErrors.contact_number = "Contact number is required";
        if (!formData.email_id.trim()) newErrors.email_id = "Email is required";

        setErrors(newErrors);
        return Object.keys(newErrors).length === 0;
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!validateForm()) return;

        setLoading(true);
        const data = new FormData();
        Object.keys(formData).forEach(key => data.append(key, formData[key]));
        if (photo) data.append('photo', photo);
        documents.forEach(doc => data.append('documents', doc));

        try {
            await api.post('/karyakarta', data, {
                headers: { 'Content-Type': 'multipart/form-data' }
            });
            alert("Karyakarta added successfully!");
            navigate('/karyakarta');
        } catch (error) {
            console.error("Failed to add karyakarta", error);
            if (error.response?.data?.message) {
                alert(error.response.data.message);
            } else {
                alert("Operation failed");
            }
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="container-fluid p-0">
            <div className="d-flex align-items-center mb-4">
                <button className="btn btn-link text-decoration-none text-secondary p-0 me-3" onClick={() => navigate('/karyakarta')}>
                    <i className="bi bi-arrow-left fs-4"></i>
                </button>
                <h4 className="fw-bold m-0 text-secondary">Add New Karyakarta</h4>
            </div>

            <div className="card shadow-sm border-0">
                <div className="card-body p-4">
                    <form onSubmit={handleSubmit}>
                        <div className="row g-4">
                            <div className="col-md-6">
                                <label className="form-label fw-semibold">Karyakarta Name</label>
                                <input
                                    type="text"
                                    name="name"
                                    className={`form-control ${errors.name ? 'is-invalid' : ''}`}
                                    placeholder="Enter full name"
                                    value={formData.name}
                                    onChange={handleInputChange}
                                />
                                {errors.name && <div className="invalid-feedback">{errors.name}</div>}
                            </div>
                            <div className="col-md-6">
                                <label className="form-label fw-semibold">Area Assigned</label>
                                <input
                                    type="text"
                                    name="area_assigned"
                                    className={`form-control ${errors.area_assigned ? 'is-invalid' : ''}`}
                                    placeholder="e.g. Malad, Kalyan"
                                    value={formData.area_assigned}
                                    onChange={handleInputChange}
                                />
                                {errors.area_assigned && <div className="invalid-feedback">{errors.area_assigned}</div>}
                            </div>
                            <div className="col-md-4">
                                <label className="form-label fw-semibold">Contact Number</label>
                                <input
                                    type="text"
                                    name="contact_number"
                                    className={`form-control ${errors.contact_number ? 'is-invalid' : ''}`}
                                    placeholder="Enter 10-digit number"
                                    value={formData.contact_number}
                                    onChange={handleInputChange}
                                />
                                {errors.contact_number && <div className="invalid-feedback">{errors.contact_number}</div>}
                            </div>
                            <div className="col-md-4">
                                <label className="form-label fw-semibold">Email ID</label>
                                <input
                                    type="email"
                                    name="email_id"
                                    className={`form-control ${errors.email_id ? 'is-invalid' : ''}`}
                                    placeholder="example@ratnakukshi.org"
                                    value={formData.email_id}
                                    onChange={handleInputChange}
                                />
                                {errors.email_id && <div className="invalid-feedback">{errors.email_id}</div>}
                            </div>
                            <div className="col-md-4">
                                <label className="form-label fw-semibold">Gender</label>
                                <select name="gender" className="form-select" value={formData.gender} onChange={handleInputChange}>
                                    <option value="Male">Male</option>
                                    <option value="Female">Female</option>
                                    <option value="Other">Other</option>
                                </select>
                            </div>
                            <div className="col-md-4">
                                <label className="form-label fw-semibold">Date of Birth</label>
                                <input
                                    type="date"
                                    name="dob"
                                    className="form-control"
                                    value={formData.dob}
                                    onChange={handleInputChange}
                                />
                                <div className="form-text small">Age will be calculated automatically</div>
                            </div>
                            <div className="col-md-4">
                                <label className="form-label fw-semibold">Date Joined</label>
                                <input
                                    type="date"
                                    name="date_joined"
                                    className="form-control"
                                    value={formData.date_joined}
                                    onChange={handleInputChange}
                                />
                            </div>
                            <div className="col-md-4">
                                <label className="form-label fw-semibold">Account Status</label>
                                <select
                                    name="status"
                                    className="form-select"
                                    value={formData.status}
                                    onChange={handleInputChange}
                                >
                                    <option value="Active">Active</option>
                                    <option value="Blocked">Blocked</option>
                                </select>
                            </div>
                            <div className="col-md-6">
                                <label className="form-label fw-semibold">Address</label>
                                <textarea
                                    name="address"
                                    className="form-control"
                                    rows="3"
                                    placeholder="Enter full address"
                                    value={formData.address}
                                    onChange={handleInputChange}
                                ></textarea>
                            </div>
                            <div className="col-md-6">
                                <label className="form-label fw-semibold">Education</label>
                                <input
                                    type="text"
                                    name="education"
                                    className="form-control"
                                    placeholder="e.g. Graduation"
                                    value={formData.education}
                                    onChange={handleInputChange}
                                />
                            </div>
                            <div className="col-md-12">
                                <label className="form-label fw-semibold">Remarks</label>
                                <textarea
                                    name="remarks"
                                    className="form-control"
                                    rows="2"
                                    placeholder="Add any internal remarks here"
                                    value={formData.remarks}
                                    onChange={handleInputChange}
                                ></textarea>
                            </div>
                            <div className="col-md-6">
                                <label className="form-label fw-semibold">Karyakarta Photo</label>
                                <input
                                    type="file"
                                    className="form-control"
                                    accept="image/*"
                                    onChange={handlePhotoChange}
                                />
                            </div>
                            <div className="col-md-6">
                                <label className="form-label fw-semibold">Documents (Multiple)</label>
                                <input
                                    type="file"
                                    className="form-control"
                                    multiple
                                    onChange={handleDocumentsChange}
                                />
                            </div>
                        </div>

                        <div className="mt-5 d-flex justify-content-end gap-2">
                            <button type="button" className="btn btn-light px-4 border" onClick={() => navigate('/karyakarta')}>Cancel</button>
                            <button type="submit" className="btn btn-primary px-4 shadow-sm" disabled={loading}>
                                {loading ? 'Saving...' : 'Add Karyakarta'}
                            </button>
                        </div>
                    </form>
                </div>
            </div>

            <style>{`
                .form-control, .form-select {
                    background-color: #f8f9fa;
                    padding: 0.75rem;
                }
                .form-control:focus, .form-select:focus {
                    background-color: #fff;
                    border-color: var(--primary-color);
                    box-shadow: 0 0 0 0.25rem rgba(66, 133, 244, 0.1);
                }
            `}</style>
        </div>
    );
};

export default AddKaryakarta;
