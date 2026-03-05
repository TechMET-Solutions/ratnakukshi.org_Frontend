import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import api from '../api/axios';

const EditKaryakarta = () => {
    const { id } = useParams();
    const navigate = useNavigate();
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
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
    const [existingPhoto, setExistingPhoto] = useState(null);
    const [existingDocuments, setExistingDocuments] = useState([]);
    const [photo, setPhoto] = useState(null);
    const [newDocuments, setNewDocuments] = useState([]);
    const [errors, setErrors] = useState({});

    useEffect(() => {
        const fetchDetails = async () => {
            try {
                const response = await api.get(`/karyakarta/${id}`);
                const data = response.data;

                const formatDate = (dateStr) => {
                    if (!dateStr) return '';
                    return new Date(dateStr).toISOString().split('T')[0];
                };

                setFormData({
                    name: data.name || '',
                    area_assigned: data.area_assigned || '',
                    date_joined: formatDate(data.date_joined),
                    contact_number: data.contact_number || '',
                    email_id: data.email_id || '',
                    gender: data.gender || 'Male',
                    address: data.address || '',
                    dob: formatDate(data.dob),
                    education: data.education || '',
                    status: data.status || 'Active',
                    remarks: data.remarks || ''
                });
                setExistingPhoto(data.photo);
                setExistingDocuments(data.documents || []);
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

    const handleInputChange = (e) => {
        const { name, value } = e.target;
        setFormData({ ...formData, [name]: value });
        if (errors[name]) setErrors({ ...errors, [name]: null });
    };

    const handlePhotoChange = (e) => {
        setPhoto(e.target.files[0]);
    };

    const handleDocumentsChange = (e) => {
        setNewDocuments(Array.from(e.target.files));
    };

    const removeExistingDocument = (docName) => {
        setExistingDocuments(existingDocuments.filter(d => d !== docName));
    };

    const validateForm = () => {
        const newErrors = {};
        if (!formData.name.trim()) newErrors.name = "Name is required";
        if (!formData.contact_number.trim()) newErrors.contact_number = "Contact number is required";
        if (!formData.email_id.trim()) newErrors.email_id = "Email is required";

        setErrors(newErrors);
        return Object.keys(newErrors).length === 0;
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!validateForm()) return;

        setSaving(true);
        const data = new FormData();
        Object.keys(formData).forEach(key => data.append(key, formData[key]));
        if (photo) data.append('photo', photo);
        newDocuments.forEach(doc => data.append('documents', doc));
        data.append('existingDocuments', JSON.stringify(existingDocuments));

        try {
            await api.put(`/karyakarta/${id}`, data, {
                headers: { 'Content-Type': 'multipart/form-data' }
            });
            alert("Karyakarta updated successfully!");
            navigate(`/karyakarta/view/${id}`);
        } catch (error) {
            console.error("Failed to update karyakarta", error);
            alert(error.response?.data?.message || "Operation failed");
        } finally {
            setSaving(false);
        }
    };

    if (loading) return <div className="text-center py-5"><div className="spinner-border text-danger"></div></div>;

    return (
        <div className="container-fluid p-0">
            <div className="d-flex align-items-center mb-4">
                <button className="btn btn-link text-decoration-none text-secondary p-0 me-3" onClick={() => navigate('/karyakarta')}>
                    <i className="bi bi-arrow-left fs-4"></i>
                </button>
                <h4 className="fw-bold m-0 text-secondary">Edit Karyakarta Profile</h4>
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
                                    className="form-control"
                                    value={formData.area_assigned}
                                    onChange={handleInputChange}
                                />
                            </div>
                            <div className="col-md-4">
                                <label className="form-label fw-semibold">Contact Number</label>
                                <input type="text" name="contact_number" className="form-control" value={formData.contact_number} onChange={handleInputChange} />
                            </div>
                            <div className="col-md-4">
                                <label className="form-label fw-semibold">Email ID</label>
                                <input type="email" name="email_id" className="form-control" value={formData.email_id} onChange={handleInputChange} />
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
                                <input type="date" name="dob" className="form-control" value={formData.dob} onChange={handleInputChange} />
                            </div>
                            <div className="col-md-4">
                                <label className="form-label fw-semibold">Date Joined</label>
                                <input type="date" name="date_joined" className="form-control" value={formData.date_joined} onChange={handleInputChange} />
                            </div>
                            <div className="col-md-4">
                                <label className="form-label fw-semibold">Account Status</label>
                                <select name="status" className="form-select" value={formData.status} onChange={handleInputChange} >
                                    <option value="Active">Active</option>
                                    <option value="Blocked">Blocked</option>
                                </select>
                            </div>
                            <div className="col-md-6">
                                <label className="form-label fw-semibold">Address</label>
                                <textarea name="address" className="form-control" rows="3" value={formData.address} onChange={handleInputChange}></textarea>
                            </div>
                            <div className="col-md-6">
                                <label className="form-label fw-semibold">Education</label>
                                <input type="text" name="education" className="form-control" value={formData.education} onChange={handleInputChange} />
                            </div>
                            <div className="col-md-12">
                                <label className="form-label fw-semibold">Remarks</label>
                                <textarea name="remarks" className="form-control" rows="2" value={formData.remarks} onChange={handleInputChange}></textarea>
                            </div>

                            <div className="col-md-8">
                                <label className="form-label fw-semibold d-block">Profile Photo</label>
                                <div className="d-flex align-items-center gap-3">
                                    {existingPhoto && !photo && (
                                        <div className="position-relative">
                                            <img
                                                src={`http://localhost:3000/uploads/${existingPhoto}`}
                                                alt="Old"
                                                className="rounded border"
                                                style={{ width: '80px', height: '80px', objectFit: 'cover' }}
                                            />
                                        </div>
                                    )}
                                    <input type="file" className="form-control flex-grow-1" accept="image/*" onChange={handlePhotoChange} />
                                </div>
                            </div>

                            <div className="col-12 border-top pt-4 mt-4">
                                <label className="form-label fw-bold mb-3">Manage Documents</label>
                                {existingDocuments.length > 0 && (
                                    <div className="mb-4">
                                        <div className="d-flex flex-wrap gap-2">
                                            {existingDocuments.map((doc, idx) => (
                                                <div key={idx} className="badge bg-light text-dark border p-2 d-flex align-items-center gap-2">
                                                    <span className="text-truncate" style={{ maxWidth: '150px' }}>{doc}</span>
                                                    <i className="bi bi-x-circle text-danger cursor-pointer" onClick={() => removeExistingDocument(doc)}></i>
                                                </div>
                                            ))}
                                        </div>
                                    </div>
                                )}
                                <input type="file" className="form-control" multiple onChange={handleDocumentsChange} />
                            </div>
                        </div>

                        <div className="mt-5 d-flex justify-content-end gap-2">
                            <button type="button" className="btn btn-light px-4 border" onClick={() => navigate(`/karyakarta/view/${id}`)}>Cancel</button>
                            <button type="submit" className="btn btn-danger px-4 shadow-sm" disabled={saving}>
                                {saving ? 'Updating...' : 'Save Changes'}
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
                .cursor-pointer { cursor: pointer; }
            `}</style>
        </div>
    );
};

export default EditKaryakarta;
