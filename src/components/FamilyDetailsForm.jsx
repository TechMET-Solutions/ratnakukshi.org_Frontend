import React, { useState, useEffect } from 'react';
import api from '../api/axios';

const FamilyDetailsForm = ({ diksharthiId, onSaveSuccess, initialData = null }) => {
    const [loading, setLoading] = useState(false);
    const [formBasic, setFormBasic] = useState({
        permanent_address: '',
        current_address: '',
        village: '',
        taluka: '',
        district: '',
        pin_code: '',
        house_details: 'Own',
        type_of_house: '',
        maintenance_cost: '',
        rent_cost: '',
        light_bill_cost: '',
        has_mediclaim: false,
        is_ngo_assistance_received: false
    });

    const [relations, setRelations] = useState({
        Father: false,
        Mother: false,
        Husband: false,
        Wife: false,
        Son: false,
        Daughter: false,
        Brother: false,
        Sister: false,
        Other: false
    });

    const [memberDetails, setMemberDetails] = useState({
        Father: [createEmptyMember()],
        Mother: [createEmptyMember()],
        Husband: [createEmptyMember()],
        Wife: [createEmptyMember()],
        Son: [createEmptyMember()],
        Daughter: [createEmptyMember()],
        Brother: [createEmptyMember()],
        Sister: [createEmptyMember()],
        Other: [createEmptyMember()]
    });

    useEffect(() => {
        if (diksharthiId) {
            fetchFamilyDetails();
        }
    }, [diksharthiId]);

    const fetchFamilyDetails = async () => {
        try {
            const response = await api.get(`/family/diksharthi/${diksharthiId}`);
            if (response.data) {
                const familyData = response.data;
                const members = familyData.members || [];

                setFormBasic({
                    permanent_address: familyData.permanent_address || '',
                    current_address: familyData.current_address || '',
                    village: familyData.village || '',
                    taluka: familyData.taluka || '',
                    district: familyData.district || '',
                    pin_code: familyData.pin_code || '',
                    house_details: familyData.house_details || 'Own',
                    type_of_house: familyData.type_of_house || '',
                    maintenance_cost: familyData.maintenance_cost || '',
                    rent_cost: familyData.rent_cost || '',
                    light_bill_cost: familyData.light_bill_cost || '',
                    has_mediclaim: familyData.has_mediclaim === 1 || familyData.has_mediclaim === true,
                    is_ngo_assistance_received: familyData.is_ngo_assistance_received === 1 || familyData.is_ngo_assistance_received === true
                });

                if (members.length > 0) {
                    const newRelations = { ...relations };
                    const newMemberDetails = { ...memberDetails };

                    // Reset all categories to empty before filling from server
                    Object.keys(newMemberDetails).forEach(rel => {
                        newMemberDetails[rel] = [];
                    });

                    members.forEach(m => {
                        const cat = m.relation_type;
                        if (newMemberDetails[cat]) {
                            newRelations[cat] = true;
                            newMemberDetails[cat].push({
                                first_name: m.first_name || '',
                                middle_name: m.middle_name || '',
                                surname: m.surname || '',
                                aadhar_number: m.aadhar_number || '',
                                contact_number: m.contact_number || '',
                                photo: m.photo || null,
                                has_ayushman_bharat: m.has_ayushman_bharat === 1 || m.has_ayushman_bharat === true,
                                has_mediclaim: m.has_mediclaim === 1 || m.has_mediclaim === true,
                                needs_assistance: m.needs_assistance === 1 || m.needs_assistance === true,
                                is_head_of_family: m.is_head_of_family === 1 || m.is_head_of_family === true
                            });
                        }
                    });

                    // Ensure every category has at least one empty member entry for potential toggles
                    Object.keys(newMemberDetails).forEach(rel => {
                        if (newMemberDetails[rel].length === 0) {
                            newMemberDetails[rel] = [createEmptyMember()];
                        }
                    });

                    setRelations(newRelations);
                    setMemberDetails(newMemberDetails);
                }
            }
        } catch (error) {
            console.error("Failed to fetch family details", error);
        }
    };

    function createEmptyMember() {
        return {
            first_name: '',
            middle_name: '',
            surname: '',
            aadhar_number: '',
            contact_number: '',
            photo: null,
            has_ayushman_bharat: false,
            has_mediclaim: false,
            needs_assistance: false,
            is_head_of_family: false
        };
    }

    const handleBasicChange = (e) => {
        const { name, value, type, checked } = e.target;
        setFormBasic(prev => ({
            ...prev,
            [name]: type === 'checkbox' ? checked : value
        }));
    };

    const handleRelationToggle = (rel) => {
        setRelations(prev => ({ ...prev, [rel]: !prev[rel] }));
    };

    const handleMemberChange = (rel, index, field, value) => {
        const updatedMembers = [...memberDetails[rel]];
        updatedMembers[index] = { ...updatedMembers[index], [field]: value };

        if (field === 'is_head_of_family' && value === true) {
            const newMemberDetails = { ...memberDetails };
            Object.keys(newMemberDetails).forEach(r => {
                newMemberDetails[r] = newMemberDetails[r].map(m => ({ ...m, is_head_of_family: false }));
            });
            newMemberDetails[rel][index].is_head_of_family = true;
            setMemberDetails(newMemberDetails);
            return;
        }

        setMemberDetails(prev => ({
            ...prev,
            [rel]: updatedMembers
        }));
    };

    const handleAddMember = (rel) => {
        setMemberDetails(prev => ({
            ...prev,
            [rel]: [...prev[rel], createEmptyMember()]
        }));
    };

    const handleRemoveMember = (rel, index) => {
        if (memberDetails[rel].length <= 1) return;
        setMemberDetails(prev => ({
            ...prev,
            [rel]: prev[rel].filter((_, i) => i !== index)
        }));
    };

    const handleFileChange = (rel, index, e) => {
        if (e.target.files && e.target.files[0]) {
            handleMemberChange(rel, index, 'photo', e.target.files[0]);
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!diksharthiId) {
            alert("Diksharthi ID is missing");
            return;
        }

        setLoading(true);
        const formDataPayload = new FormData();

        formDataPayload.append('diksharthi_id', diksharthiId);
        Object.keys(formBasic).forEach(key => {
            formDataPayload.append(key, formBasic[key]);
        });

        const membersToSubmit = [];
        let photoCounter = 0;

        Object.keys(relations).forEach((rel) => {
            if (relations[rel]) {
                memberDetails[rel].forEach((member) => {
                    if (member.first_name.trim()) {
                        const { photo, ...details } = member;
                        membersToSubmit.push({
                            relation_type: rel,
                            ...details
                        });

                        if (photo) {
                            formDataPayload.append(`photo_${photoCounter}`, photo);
                        }
                        photoCounter++;
                    }
                });
            }
        });

        if (membersToSubmit.length === 0) {
            alert("Please add at least one family member detail");
            setLoading(false);
            return;
        }

        formDataPayload.append('members', JSON.stringify(membersToSubmit));

        try {
            await api.post('/family', formDataPayload, {
                headers: { 'Content-Type': 'multipart/form-data' }
            });
            if (onSaveSuccess) onSaveSuccess();
        } catch (error) {
            alert(error.response?.data?.message || "Failed to save details");
        } finally {
            setLoading(false);
        }
    };

    const renderMemberForm = (rel) => {
        const canHaveMultiple = ['Son', 'Daughter', 'Brother', 'Sister', 'Other'].includes(rel);

        return (
            <div key={rel} className="relation-section mb-4">
                <div className="bg-light p-3 p-md-4 rounded-4 border-start border-4 mb-3" style={{ borderStartColor: 'var(--primary-color)' }}>
                    <div className="d-flex justify-content-between align-items-center mb-3">
                        <h5 className="fw-bold m-0 text-secondary">{rel} Details</h5>
                        {canHaveMultiple && (
                            <button type="button" className="btn btn-sm text-white px-3" style={{ backgroundColor: 'var(--primary-color)' }} onClick={() => handleAddMember(rel)}>
                                <i className="bi bi-plus-lg me-1"></i> Add Another {rel}
                            </button>
                        )}
                    </div>

                    {memberDetails[rel].map((member, index) => (
                        <div key={index} className={`member-entry ${index !== 0 ? 'mt-4 pt-4 border-top border-secondary-subtle' : ''}`}>
                            <div className="d-flex justify-content-between align-items-center mb-3">
                                {canHaveMultiple && memberDetails[rel].length > 1 && (
                                    <span className="badge bg-secondary">Member #{index + 1}</span>
                                )}
                                <div className="form-check ms-auto">
                                    <input
                                        className="form-check-input"
                                        type="checkbox"
                                        id={`${rel}-head-${index}`}
                                        checked={member.is_head_of_family}
                                        onChange={(e) => handleMemberChange(rel, index, 'is_head_of_family', e.target.checked)}
                                    />
                                    <label className="form-check-label fw-semibold small" htmlFor={`${rel}-head-${index}`}>Head of family</label>
                                </div>
                                {canHaveMultiple && memberDetails[rel].length > 1 && (
                                    <button type="button" className="btn btn-link text-danger p-0 ms-3" onClick={() => handleRemoveMember(rel, index)}>
                                        <i className="bi bi-trash fs-5"></i>
                                    </button>
                                )}
                            </div>

                            <div className="row g-3">
                                <div className="col-md-4 text-start">
                                    <label className="form-label fw-semibold">First Name<span className="text-danger">*</span></label>
                                    <input type="text" className="form-control" placeholder="Enter first name" value={member.first_name} onChange={(e) => handleMemberChange(rel, index, 'first_name', e.target.value)} required />
                                </div>
                                <div className="col-md-4 text-start">
                                    <label className="form-label fw-semibold">Middle Name<span className="text-danger">*</span></label>
                                    <input type="text" className="form-control" placeholder="Enter middle name" value={member.middle_name} onChange={(e) => handleMemberChange(rel, index, 'middle_name', e.target.value)} required />
                                </div>
                                <div className="col-md-4 text-start">
                                    <label className="form-label fw-semibold">Surname<span className="text-danger">*</span></label>
                                    <input type="text" className="form-control" placeholder="Enter surname" value={member.surname} onChange={(e) => handleMemberChange(rel, index, 'surname', e.target.value)} required />
                                </div>
                                <div className="col-md-4 text-start">
                                    <label className="form-label fw-semibold">Aadhar Number<span className="text-danger">*</span></label>
                                    <input type="text" className="form-control" placeholder="Enter Aadhar" value={member.aadhar_number} onChange={(e) => handleMemberChange(rel, index, 'aadhar_number', e.target.value)} maxLength={12} required />
                                </div>
                                <div className="col-md-4 text-start">
                                    <label className="form-label fw-semibold">Contact Number</label>
                                    <input type="text" className="form-control" placeholder="Enter contact number" value={member.contact_number} onChange={(e) => handleMemberChange(rel, index, 'contact_number', e.target.value)} maxLength={15} />
                                </div>
                                <div className="col-md-4 text-start">
                                    <label className="form-label fw-semibold">Upload Photo</label>
                                    <input type="file" className="form-control" onChange={(e) => handleFileChange(rel, index, e)} />
                                </div>
                                <div className="col-md-4 text-start">
                                    <label className="form-label fw-semibold d-block mb-2">Aayushman Bharat Yojana</label>
                                    <div className="d-flex gap-4">
                                        <div className="form-check">
                                            <input className="form-check-input" type="radio" name={`${rel}-ayushman-${index}`} id={`${rel}-ayu-yes-${index}`} checked={member.has_ayushman_bharat === true} onChange={() => handleMemberChange(rel, index, 'has_ayushman_bharat', true)} />
                                            <label className="form-check-label fw-semibold" htmlFor={`${rel}-ayu-yes-${index}`}>Yes</label>
                                        </div>
                                        <div className="form-check">
                                            <input className="form-check-input" type="radio" name={`${rel}-ayushman-${index}`} id={`${rel}-ayu-no-${index}`} checked={member.has_ayushman_bharat === false} onChange={() => handleMemberChange(rel, index, 'has_ayushman_bharat', false)} />
                                            <label className="form-check-label fw-semibold" htmlFor={`${rel}-ayu-no-${index}`}>No</label>
                                        </div>
                                    </div>
                                </div>

                                <div className="col-md-6 text-start">
                                    <label className="form-label fw-semibold d-block mb-2">Do they have any Mediclaim policy?<span className="text-danger">*</span></label>
                                    <div className="d-flex gap-4">
                                        <div className="form-check">
                                            <input className="form-check-input" type="radio" name={`${rel}-mediclaim-${index}`} id={`${rel}-med-yes-${index}`} checked={member.has_mediclaim === true} onChange={() => handleMemberChange(rel, index, 'has_mediclaim', true)} />
                                            <label className="form-check-label fw-semibold" htmlFor={`${rel}-med-yes-${index}`}>Yes</label>
                                        </div>
                                        <div className="form-check">
                                            <input className="form-check-input" type="radio" name={`${rel}-mediclaim-${index}`} id={`${rel}-med-no-${index}`} checked={member.has_mediclaim === false} onChange={() => handleMemberChange(rel, index, 'has_mediclaim', false)} />
                                            <label className="form-check-label fw-semibold" htmlFor={`${rel}-med-no-${index}`}>No</label>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    ))}
                </div>
            </div>
        );
    };

    return (
        <form onSubmit={handleSubmit}>
            <div className="row g-4 mb-5">
                <div className="col-md-12 text-start">
                    <h5 className="fw-bold mb-3 d-flex align-items-center" style={{ color: 'var(--primary-color)' }}>
                        <i className="bi bi-house-door-fill me-2"></i> Address & House Details
                    </h5>
                </div>
                <div className="col-md-6 text-start">
                    <label className="form-label fw-semibold">Address (Permanent)<span className="text-danger">*</span></label>
                    <input type="text" name="permanent_address" className="form-control" value={formBasic.permanent_address} onChange={handleBasicChange} required />
                </div>
                <div className="col-md-6 text-start">
                    <label className="form-label fw-semibold">Address (Current)<span className="text-danger">*</span></label>
                    <input type="text" name="current_address" className="form-control" value={formBasic.current_address} onChange={handleBasicChange} required />
                </div>

                <div className="col-md-3 text-start">
                    <label className="form-label fw-semibold">Village <span className="text-danger">*</span></label>
                    <input type="text" name="village" className="form-control" value={formBasic.village} onChange={handleBasicChange} required />
                </div>
                <div className="col-md-3 text-start">
                    <label className="form-label fw-semibold">Taluka <span className="text-danger">*</span></label>
                    <input type="text" name="taluka" className="form-control" value={formBasic.taluka} onChange={handleBasicChange} required />
                </div>
                <div className="col-md-3 text-start">
                    <label className="form-label fw-semibold">District<span className="text-danger">*</span></label>
                    <input type="text" name="district" className="form-control" value={formBasic.district} onChange={handleBasicChange} required />
                </div>
                <div className="col-md-3 text-start">
                    <label className="form-label fw-semibold">Pin Code<span className="text-danger">*</span></label>
                    <input type="text" name="pin_code" className="form-control" value={formBasic.pin_code} onChange={handleBasicChange} required />
                </div>

                <div className="col-md-4 text-start">
                    <label className="form-label fw-semibold d-block">House Details<span className="text-danger">*</span></label>
                    <div className="d-flex gap-4 mt-2">
                        <div className="form-check">
                            <input className="form-check-input" type="radio" name="house_details" id="own" value="Own" checked={formBasic.house_details === 'Own'} onChange={handleBasicChange} />
                            <label className="form-check-label fw-semibold" htmlFor="own">Own</label>
                        </div>
                        <div className="form-check">
                            <input className="form-check-input" type="radio" name="house_details" id="rented" value="Rented" checked={formBasic.house_details === 'Rented'} onChange={handleBasicChange} />
                            <label className="form-check-label fw-semibold" htmlFor="rented">Rented</label>
                        </div>
                    </div>
                </div>

                <div className="col-md-4 text-start">
                    <label className="form-label fw-semibold">Type Of House<span className="text-danger">*</span></label>
                    <input type="text" name="type_of_house" className="form-control" value={formBasic.type_of_house} onChange={handleBasicChange} required />
                </div>
                <div className="col-md-4 text-start">
                    <label className="form-label fw-semibold">Maintenance Cost<span className="text-danger">*</span></label>
                    <input type="number" name="maintenance_cost" className="form-control" value={formBasic.maintenance_cost} onChange={handleBasicChange} required />
                </div>

                <div className="col-md-4 text-start">
                    <label className="form-label fw-semibold">Light Bill cost<span className="text-danger">*</span></label>
                    <input type="number" name="light_bill_cost" className="form-control" value={formBasic.light_bill_cost} onChange={handleBasicChange} required />
                </div>

                {formBasic.house_details === 'Rented' && (
                    <div className="col-md-4 text-start">
                        <label className="form-label fw-semibold">Rent cost<span className="text-danger">*</span></label>
                        <input type="number" name="rent_cost" className="form-control" value={formBasic.rent_cost} onChange={handleBasicChange} required />
                    </div>
                )}
            </div>

            <div className="row g-4 mb-5 text-start">
                <div className="col-md-12">
                    <h5 className="fw-bold mb-3 d-flex align-items-center" style={{ color: 'var(--primary-color)' }}>
                        <i className="bi bi-people-fill me-2"></i> Relations & Family Members
                    </h5>
                    <p className="text-secondary small mb-3">Select the relatives available and provide their individual details below.</p>
                </div>
                <div className="col-md-12">
                    <div className="bg-light p-4 rounded-4 border">
                        <label className="form-label fw-bold text-dark d-block mb-3">Which relations are available?<span className="text-danger">*</span></label>
                        <div className="row row-cols-2 row-cols-md-3 row-cols-lg-5 g-3">
                            {Object.keys(relations).map(rel => (
                                <div className="col" key={rel}>
                                    <div className={`form-check p-3 rounded-3 border h-100 d-flex align-items-center ${relations[rel] ? 'bg-white' : 'bg-transparent'}`} style={{ borderColor: relations[rel] ? 'var(--primary-color)' : '#dee2e6' }}>
                                        <input
                                            className="form-check-input ms-0 me-3 mt-0"
                                            type="checkbox"
                                            id={`rel-${rel}`}
                                            checked={relations[rel]}
                                            onChange={() => handleRelationToggle(rel)}
                                        />
                                        <label className="form-check-label fw-semibold mb-0 small" htmlFor={`rel-${rel}`}>{rel}</label>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>
            </div>

            <div className="row g-4 mb-5 text-start">
                <div className="col-md-6">
                    <div className="p-3 bg-light rounded-4 border">
                        <label className="form-label fw-semibold d-block mb-3">Does the family have any Mediclaim policy?<span className="text-danger">*</span></label>
                        <div className="d-flex gap-5">
                            <div className="form-check">
                                <input className="form-check-input" type="radio" name="has_mediclaim" id="med-yes" checked={formBasic.has_mediclaim === true} onChange={() => setFormBasic(p => ({ ...p, has_mediclaim: true }))} />
                                <label className="form-check-label fw-semibold" htmlFor="med-yes">Yes</label>
                            </div>
                            <div className="form-check">
                                <input className="form-check-input" type="radio" name="has_mediclaim" id="med-no" checked={formBasic.has_mediclaim === false} onChange={() => setFormBasic(p => ({ ...p, has_mediclaim: false }))} />
                                <label className="form-check-label fw-semibold" htmlFor="med-no">No</label>
                            </div>
                        </div>
                    </div>
                </div>
                <div className="col-md-6">
                    <div className="p-3 bg-light rounded-4 border">
                        <label className="form-label fw-semibold d-block mb-3">Is any NGO assistance received?<span className="text-danger">*</span></label>
                        <div className="d-flex gap-5">
                            <div className="form-check">
                                <input className="form-check-input" type="radio" name="is_ngo_assistance_received" id="ngo-yes" checked={formBasic.is_ngo_assistance_received === true} onChange={() => setFormBasic(p => ({ ...p, is_ngo_assistance_received: true }))} />
                                <label className="form-check-label fw-semibold" htmlFor="ngo-yes">Yes</label>
                            </div>
                            <div className="form-check">
                                <input className="form-check-input" type="radio" name="is_ngo_assistance_received" id="ngo-no" checked={formBasic.is_ngo_assistance_received === false} onChange={() => setFormBasic(p => ({ ...p, is_ngo_assistance_received: false }))} />
                                <label className="form-check-label fw-semibold" htmlFor="ngo-no">No</label>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            <div className="mt-4">
                {Object.keys(relations).filter(rel => relations[rel]).map(rel => renderMemberForm(rel))}
            </div>

            <div className="d-flex justify-content-end gap-3 mt-5 pt-4 border-top">
                <button type="submit" className="btn px-5 py-2 fw-bold text-white shadow-sm" style={{ backgroundColor: 'var(--primary-color)' }} disabled={loading}>
                    {loading ? (
                        <><span className="spinner-border spinner-border-sm me-2"></span> Saving...</>
                    ) : (
                        'Save Family Details'
                    )}
                </button>
            </div>
        </form>
    );
};

export default FamilyDetailsForm;
