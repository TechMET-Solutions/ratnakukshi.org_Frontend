import React, { useState, useEffect, useCallback, useRef } from 'react';
import api from '../api/axios';

const RichTextEditor = ({ value, onChange, placeholder }) => {
    const editorRef = useRef(null);
    const editorInstance = useRef(null);
    const [isLoaded, setIsLoaded] = useState(false);

    useEffect(() => {
        let mounted = true;
        let editor = null;

        const initEditor = async () => {
            // Wait for CKEditor script if not loaded yet
            if (!window.ClassicEditor && mounted) {
                setTimeout(initEditor, 100);
                return;
            }

            if (!mounted || editorInstance.current || !editorRef.current) return;

            try {
                // Defensive check: if the ref already has a CKEditor attached, skip
                if (editorRef.current.nextSibling && editorRef.current.nextSibling.classList && editorRef.current.nextSibling.classList.contains('ck-editor')) {
                    console.log('CKEditor already exists on this element, skipping');
                    return;
                }

                editor = await window.ClassicEditor.create(editorRef.current, {
                    placeholder: placeholder || 'Enter Description',
                    toolbar: ['heading', '|', 'bold', 'underline', 'italic', 'link', 'bulletedList', 'numberedList', 'blockQuote', 'insertTable', 'mediaEmbed', 'undo', 'redo']
                });

                if (!mounted) {
                    await editor.destroy();
                    return;
                }

                editorInstance.current = editor;
                editor.setData(value || '');
                setIsLoaded(true);

                editor.model.document.on('change:data', () => {
                    const data = editor.getData();
                    onChange(data);
                });
            } catch (error) {
                // If it fails because of parallel creation, just log it
                if (!error.message || !error.message.includes('editor-mount-problem')) {
                    console.error('CKEditor error:', error);
                }
            }
        };

        const timer = setTimeout(initEditor, 0);

        return () => {
            mounted = false;
            clearTimeout(timer);
            if (editorInstance.current) {
                const instance = editorInstance.current;
                editorInstance.current = null;
                setIsLoaded(false);
                instance.destroy().catch(e => console.error('Destroy error:', e));
            }
        };
    }, []);

    useEffect(() => {
        if (editorInstance.current && value !== editorInstance.current.getData()) {
            editorInstance.current.setData(value || '');
        }
    }, [value]);

    return (
        <div className="ck-editor-container position-relative">
            {!isLoaded && (
                <div className="p-4 text-center border rounded-3 bg-light mb-2">
                    <div className="spinner-border spinner-border-sm text-primary me-2"></div>
                    <span className="text-muted small">Loading Editor...</span>
                </div>
            )}
            <div ref={editorRef} style={{ display: isLoaded ? 'block' : 'none' }}></div>
            <style>{`
                .ck-editor__editable {
                    min-height: 250px;
                    max-height: 500px;
                }
                .ck-editor-container .ck-editor__main {
                    border-bottom-left-radius: 8px;
                    border-bottom-right-radius: 8px;
                    overflow: hidden;
                }
                .ck-editor-container .ck-toolbar {
                    border-top-left-radius: 8px;
                    border-top-right-radius: 8px;
                    background-color: #f8f9fa !important;
                    border-bottom: 1px solid #dee2e6 !important;
                }
                .ck-editor-container .ck.ck-editor__editable_themed.ck-focused {
                    border-color: #e67e22 !important;
                    box-shadow: 0 0 0 3px rgba(230, 126, 34, 0.1) !important;
                }
            `}</style>
        </div>
    );
};

const Assistance = () => {
    const [searchType, setSearchType] = useState('diksharthi'); // 'diksharthi' or 'family'
    const [query, setQuery] = useState('');
    const [results, setResults] = useState([]);
    const [loading, setLoading] = useState(false);

    const [selectedMember, setSelectedMember] = useState(null);
    const [assistanceTypes, setAssistanceTypes] = useState([]);
    const [assistanceDetails, setAssistanceDetails] = useState({});
    const [submitting, setSubmitting] = useState(false);
    const [editMode, setEditMode] = useState(false);
    const [currentApplicationId, setCurrentApplicationId] = useState(null);

    const assistanceOptions = [
        "Food support", "Emergency expenses",
        "Rent support", "Business support",
        "House purchase/repair", "Interest-free loans",
        "Job assistance", "Education support",
        "Medical support", "Skill development support",
        "Vaiyavacch Assistance"
    ];

    const handleSearch = useCallback(async (searchQuery, type) => {
        if (!searchQuery.trim()) {
            setResults([]);
            return;
        }

        setLoading(true);
        try {
            const response = await api.get('/assistance/search', {
                params: {
                    type: type,
                    q: searchQuery
                }
            });
            setResults(response.data);
        } catch (error) {
            console.error("Search failed:", error);
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        const delayDebounceFn = setTimeout(() => {
            handleSearch(query, searchType);
        }, 400); // 400ms debounce

        return () => clearTimeout(delayDebounceFn);
    }, [query, searchType, handleSearch]);

    const toggleAssistanceType = (type) => {
        setAssistanceTypes(prev => {
            const isSelected = prev.includes(type);
            if (isSelected) {
                const newDetails = { ...assistanceDetails };
                delete newDetails[type];
                setAssistanceDetails(newDetails);
                return prev.filter(t => t !== type);
            } else {
                setAssistanceDetails({
                    ...assistanceDetails,
                    [type]: {
                        count_val: '',
                        amount_val: '',
                        urgency: 'Medium',
                        category_1: '',
                        category_2: '',
                        date_val: '',
                        duration: 'Monthly',
                        status_flag: 'No',
                        description: '',
                        remarks: '',
                        extra_info: {}
                    }
                });
                return [...prev, type];
            }
        });
    };

    const handleDetailChange = (type, field, value) => {
        setAssistanceDetails(prev => ({
            ...prev,
            [type]: {
                ...prev[type],
                [field]: value
            }
        }));
    };

    const submitApplication = async () => {
        if (assistanceTypes.length === 0) {
            alert("Please select at least one assistance type");
            return;
        }

        setSubmitting(true);
        try {
            if (editMode) {
                await api.put(`/assistance/update/${currentApplicationId}`, {
                    assistance_types: assistanceTypes,
                    details: assistanceDetails
                });
                alert("Assistance application updated successfully");
            } else {
                await api.post('/assistance/apply', {
                    family_member_id: selectedMember.id,
                    assistance_types: assistanceTypes,
                    details: assistanceDetails
                });
                alert("Assistance application submitted successfully");
            }
            setSelectedMember(null);
            setEditMode(false);
            setCurrentApplicationId(null);
            setAssistanceTypes([]);
            setAssistanceDetails({});
            handleSearch(query, searchType);
        } catch (error) {
            alert("Failed to submit application");
        } finally {
            setSubmitting(false);
        }
    };

    const handleEditClick = async (member) => {
        setEditMode(true);
        setCurrentApplicationId(member.active_application.id);
        setSelectedMember(member);

        try {
            const response = await api.get(`/assistance/application/${member.active_application.id}`);
            setAssistanceTypes(response.data.assistance_types);
            setAssistanceDetails(response.data.details);
        } catch (error) {
            alert("Failed to fetch application details");
            setSelectedMember(null);
            setEditMode(false);
        }
    };

    const handleCloseClick = async (applicationId) => {
        if (window.confirm("Are you sure you want to close this assistance?")) {
            try {
                await api.post(`/assistance/close/${applicationId}`);
                alert("Assistance application closed successfully");
                handleSearch(query, searchType);
            } catch (error) {
                alert("Failed to close assistance");
            }
        }
    };

    if (selectedMember) {
        return (
            <div className="container p-4">
                <div className="d-flex justify-content-between align-items-start mb-5">
                    <div className="d-flex align-items-center">
                        <div className="bg-light rounded-circle shadow-sm d-flex align-items-center justify-content-center me-4 overflow-hidden" style={{ width: '100px', height: '100px', border: '2px solid #eee' }}>
                            {selectedMember.photo ? (
                                <img
                                    src={`${import.meta.env.VITE_API_BASE_URL || 'http://localhost:3000'}/uploads/family/${selectedMember.photo}`}
                                    alt="Member"
                                    style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                                />
                            ) : (
                                <i className="bi bi-person-circle fs-1 text-muted"></i>
                            )}
                        </div>
                        <div className="text-start">
                            <h2 className="fw-bold mb-1">{selectedMember.first_name} {selectedMember.middle_name} {selectedMember.surname}</h2>
                            <p className="mb-1 text-secondary">Birth Date: {selectedMember.dob ? new Date(selectedMember.dob).toLocaleDateString('en-GB') : 'N/A'}</p>
                            <p className="mb-1 text-secondary">Aadhar Number: {selectedMember.aadhar_number}</p>
                            <p className="mb-0 text-secondary">Relation: {selectedMember.relation_type}</p>
                        </div>
                    </div>
                    {/* <button className="btn btn-warning text-white fw-bold px-4 py-2" onClick={() => setSelectedMember(null)}>
                        Edit Profile
                    </button> */}
                </div>

                <div className="text-start border-top pt-4">
                    <h4 className="fw-bold mb-4">{editMode ? 'Edit Assistance' : 'Choose Assistance'}</h4>
                    <div className="row g-4">
                        {assistanceOptions.map((option, idx) => (
                            <div key={idx} className="col-md-6">
                                <div className="form-check d-flex align-items-center gap-3 p-0">
                                    <input
                                        className="form-check-input ms-0 mt-0"
                                        type="checkbox"
                                        id={`assist-${idx}`}
                                        checked={assistanceTypes.includes(option)}
                                        onChange={() => toggleAssistanceType(option)}
                                        style={{ width: '28px', height: '28px', cursor: 'pointer' }}
                                    />
                                    <label className="form-check-label fs-5 fw-medium" htmlFor={`assist-${idx}`} style={{ cursor: 'pointer' }}>
                                        {option}
                                    </label>
                                </div>
                            </div>
                        ))}
                    </div>

                    {assistanceTypes.length > 0 && (
                        <div className="mt-5">
                            <h4 className="fw-bold mb-4">Assistance Details</h4>
                            <div className="d-flex flex-column gap-5">
                                {[...new Set(assistanceTypes)].map((type, idx) => (
                                    <div key={type} className="card shadow-sm border rounded-4 p-4 p-md-5">
                                        <h5 className="fw-bold mb-4 pb-2 border-bottom">
                                            {type.toLowerCase().endsWith('assistance') ? type : `${type} Assistance`}
                                        </h5>

                                        {type === "Food support" ? (
                                            <div className="row g-4 text-start">
                                                <div className="col-md-4">
                                                    <label className="form-label fw-bold small text-uppercase text-secondary">No. members need support?*</label>
                                                    <input
                                                        type="number"
                                                        className="form-control form-control-lg border-2"
                                                        value={assistanceDetails[type]?.count_val || ''}
                                                        onChange={(e) => handleDetailChange(type, 'count_val', e.target.value)}
                                                    />
                                                </div>

                                                <div className="col-md-4">
                                                    <label className="form-label fw-bold small text-uppercase text-secondary">Urgency level?*</label>
                                                    <div className="d-flex gap-3 mt-2">
                                                        {['High', 'Medium', 'Low'].map(u => (
                                                            <div key={u} className="form-check">
                                                                <input
                                                                    className="form-check-input"
                                                                    type="radio"
                                                                    name={`urgency-${type}`}
                                                                    id={`urgency-${type}-${u}`}
                                                                    checked={assistanceDetails[type]?.urgency === u}
                                                                    onChange={() => handleDetailChange(type, 'urgency', u)}
                                                                />
                                                                <label className="form-check-label" htmlFor={`urgency-${type}-${u}`}>{u}</label>
                                                            </div>
                                                        ))}
                                                    </div>
                                                </div>

                                                <div className="col-md-4">
                                                    <label className="form-label fw-bold small text-uppercase text-secondary">Type of food support required?*</label>
                                                    <div className="d-flex gap-3 mt-2">
                                                        {['Dry ration', 'Cooked meals'].map(c => (
                                                            <div key={c} className="form-check">
                                                                <input
                                                                    className="form-check-input"
                                                                    type="checkbox"
                                                                    id={`cat1-${type}-${c}`}
                                                                    checked={assistanceDetails[type]?.category_1?.split(',')?.includes(c) || false}
                                                                    onChange={(e) => {
                                                                        const current = assistanceDetails[type]?.category_1 ? assistanceDetails[type].category_1.split(',') : [];
                                                                        const newVal = e.target.checked ? [...current, c] : current.filter(x => x !== c);
                                                                        handleDetailChange(type, 'category_1', newVal.join(','));
                                                                    }}
                                                                />
                                                                <label className="form-check-label" htmlFor={`cat1-${type}-${c}`}>{c}</label>
                                                            </div>
                                                        ))}
                                                    </div>
                                                </div>

                                                <div className="col-md-4">
                                                    <label className="form-label fw-bold small text-uppercase text-secondary">Duration of support required?*</label>
                                                    <select
                                                        className="form-select form-select-lg border-2"
                                                        value={assistanceDetails[type]?.duration || ''}
                                                        onChange={(e) => handleDetailChange(type, 'duration', e.target.value)}
                                                    >
                                                        <option value="">Select</option>
                                                        <option value="Daily">Daily</option>
                                                        <option value="Weekly">Weekly</option>
                                                        <option value="Monthly">Monthly</option>
                                                        <option value="Temporary">Temporary</option>
                                                    </select>
                                                </div>

                                                <div className="col-md-4">
                                                    <label className="form-label fw-bold small text-uppercase text-secondary">Any special dietary requirement?*</label>
                                                    <div className="d-flex gap-3 mt-2">
                                                        {['Yes', 'No'].map(s => (
                                                            <div key={s} className="form-check">
                                                                <input
                                                                    className="form-check-input"
                                                                    type="radio"
                                                                    name={`status-${type}`}
                                                                    id={`status-${type}-${s}`}
                                                                    checked={assistanceDetails[type]?.status_flag === s}
                                                                    onChange={() => handleDetailChange(type, 'status_flag', s)}
                                                                />
                                                                <label className="form-check-label" htmlFor={`status-${type}-${s}`}>{s}</label>
                                                            </div>
                                                        ))}
                                                    </div>
                                                </div>

                                                <div className="col-12 mt-4">
                                                    <label className="form-label fw-bold small text-uppercase text-secondary">Reason for food support?*</label>
                                                    <textarea
                                                        className="form-control border-2"
                                                        rows="3"
                                                        placeholder="Write here..."
                                                        value={assistanceDetails[type]?.description || ''}
                                                        onChange={(e) => handleDetailChange(type, 'description', e.target.value)}
                                                    ></textarea>
                                                </div>

                                                <div className="col-12">
                                                    <label className="form-label fw-bold small text-uppercase text-secondary">Remark*</label>
                                                    <textarea
                                                        className="form-control border-2"
                                                        rows="3"
                                                        placeholder="Write here..."
                                                        value={assistanceDetails[type]?.remarks || ''}
                                                        onChange={(e) => handleDetailChange(type, 'remarks', e.target.value)}
                                                    ></textarea>
                                                </div>
                                            </div>
                                        ) : type === "Medical support" ? (
                                            <div className="row g-4 text-start">
                                                <div className="col-md-4">
                                                    <label className="form-label fw-bold small text-uppercase text-secondary">Type of medical issue?*</label>
                                                    <select
                                                        className="form-select form-select-lg border-2"
                                                        value={assistanceDetails[type]?.category_1 || ''}
                                                        onChange={(e) => handleDetailChange(type, 'category_1', e.target.value)}
                                                    >
                                                        <option value="">Select</option>
                                                        {['Chronic illness', 'Surgery', 'Accident', 'Disability'].map(opt => (
                                                            <option key={opt} value={opt}>{opt}</option>
                                                        ))}
                                                    </select>
                                                </div>
                                                <div className="col-md-4">
                                                    <label className="form-label fw-bold small text-uppercase text-secondary">Disease / Condition name*</label>
                                                    <input
                                                        type="text"
                                                        className="form-control form-control-lg border-2"
                                                        value={assistanceDetails[type]?.description || ''}
                                                        onChange={(e) => handleDetailChange(type, 'description', e.target.value)}
                                                    />
                                                </div>
                                                <div className="col-md-4">
                                                    <label className="form-label fw-bold small text-uppercase text-secondary">Any Permanent Issue*</label>
                                                    <div className="d-flex gap-3 mt-2">
                                                        {['Yes', 'No'].map(s => (
                                                            <div key={s} className="form-check">
                                                                <input className="form-check-input" type="radio" name={`permanent-${type}`} checked={assistanceDetails[type]?.status_flag === s} onChange={() => handleDetailChange(type, 'status_flag', s)} />
                                                                <label className="form-check-label">{s}</label>
                                                            </div>
                                                        ))}
                                                    </div>
                                                </div>
                                                <div className="col-md-4">
                                                    <label className="form-label fw-bold small text-uppercase text-secondary">Estimated medical expense?*</label>
                                                    <input
                                                        type="number"
                                                        className="form-control form-control-lg border-2"
                                                        value={assistanceDetails[type]?.extra_info?.estimated_expense || ''}
                                                        onChange={(e) => handleDetailChange(type, 'extra_info', { ...assistanceDetails[type]?.extra_info, estimated_expense: e.target.value })}
                                                    />
                                                </div>
                                                <div className="col-md-4">
                                                    <label className="form-label fw-bold small text-uppercase text-secondary">Urgency level?*</label>
                                                    <div className="d-flex gap-3 mt-2">
                                                        {['High', 'Medium', 'Low'].map(u => (
                                                            <div key={u} className="form-check">
                                                                <input className="form-check-input" type="radio" name={`urgency-${type}`} checked={assistanceDetails[type]?.urgency === u} onChange={() => handleDetailChange(type, 'urgency', u)} />
                                                                <label className="form-check-label">{u}</label>
                                                            </div>
                                                        ))}
                                                    </div>
                                                </div>
                                                <div className="col-md-4">
                                                    <label className="form-label fw-bold small text-uppercase text-secondary">Treatment ongoing*</label>
                                                    <div className="d-flex gap-3 mt-2">
                                                        {['Yes', 'No'].map(s => (
                                                            <div key={s} className="form-check">
                                                                <input className="form-check-input" type="radio" name={`ongoing-${type}`} checked={assistanceDetails[type]?.extra_info?.ongoing === s} onChange={() => handleDetailChange(type, 'extra_info', { ...assistanceDetails[type]?.extra_info, ongoing: s })} />
                                                                <label className="form-check-label">{s}</label>
                                                            </div>
                                                        ))}
                                                    </div>
                                                </div>
                                                <div className="col-md-4">
                                                    <label className="form-label fw-bold small text-uppercase text-secondary">Major surgery expected*</label>
                                                    <div className="d-flex gap-3 mt-2">
                                                        {['Yes', 'No'].map(s => (
                                                            <div key={s} className="form-check">
                                                                <input className="form-check-input" type="radio" name={`surgery-${type}`} checked={assistanceDetails[type]?.extra_info?.surgery === s} onChange={() => handleDetailChange(type, 'extra_info', { ...assistanceDetails[type]?.extra_info, surgery: s })} />
                                                                <label className="form-check-label">{s}</label>
                                                            </div>
                                                        ))}
                                                    </div>
                                                </div>
                                                <div className="col-md-4">
                                                    <label className="form-label fw-bold small text-uppercase text-secondary">Any insurance / Ayushman card*</label>
                                                    <div className="d-flex gap-3 mt-2">
                                                        {['Yes', 'No'].map(s => (
                                                            <div key={s} className="form-check">
                                                                <input className="form-check-input" type="radio" name={`insurance-${type}`} checked={assistanceDetails[type]?.extra_info?.insurance === s} onChange={() => handleDetailChange(type, 'extra_info', { ...assistanceDetails[type]?.extra_info, insurance: s })} />
                                                                <label className="form-check-label">{s}</label>
                                                            </div>
                                                        ))}
                                                    </div>
                                                </div>
                                                <div className="col-md-4">
                                                    <label className="form-label fw-bold small text-uppercase text-secondary">Assistance required for*</label>
                                                    <input
                                                        type="text"
                                                        className="form-control form-control-lg border-2"
                                                        value={assistanceDetails[type]?.extra_info?.assistance_for || ''}
                                                        onChange={(e) => handleDetailChange(type, 'extra_info', { ...assistanceDetails[type]?.extra_info, assistance_for: e.target.value })}
                                                    />
                                                </div>
                                                <div className="col-md-4">
                                                    <label className="form-label fw-bold small text-uppercase text-secondary">Repeated medical assistance required?*</label>
                                                    <div className="d-flex gap-3 mt-2">
                                                        {['Yes', 'No'].map(s => (
                                                            <div key={s} className="form-check">
                                                                <input className="form-check-input" type="checkbox" checked={assistanceDetails[type]?.extra_info?.repeated === s} onChange={(e) => handleDetailChange(type, 'extra_info', { ...assistanceDetails[type]?.extra_info, repeated: e.target.checked ? s : null })} />
                                                                <label className="form-check-label">{s}</label>
                                                            </div>
                                                        ))}
                                                    </div>
                                                </div>
                                                <div className="col-md-4">
                                                    <label className="form-label fw-bold small text-uppercase text-secondary">Amount of assistance required?*</label>
                                                    <input
                                                        type="number"
                                                        className="form-control form-control-lg border-2"
                                                        value={assistanceDetails[type]?.amount_val || ''}
                                                        onChange={(e) => handleDetailChange(type, 'amount_val', e.target.value)}
                                                    />
                                                </div>

                                                <div className="col-12 mt-3">
                                                    <label className="form-label fw-bold small text-uppercase text-secondary">Upload Medical Documents</label>
                                                    <div className="d-flex align-items-center gap-3">
                                                        <input type="text" className="form-control border-2 w-auto" placeholder="Document Name" />
                                                        <button className="btn btn-outline-primary px-4">Upload Document</button>
                                                        <span className="text-muted small">No File Chosen</span>
                                                        <button className="btn btn-outline-secondary rounded-circle"><i className="bi bi-plus-lg"></i></button>
                                                    </div>
                                                </div>

                                                {assistanceDetails[type]?.extra_info?.repeated === 'Yes' && (
                                                    <>
                                                        <div className="col-md-4">
                                                            <label className="form-label fw-bold small text-uppercase text-secondary">Treatment frequency?*</label>
                                                            <select
                                                                className="form-select form-select-lg border-2"
                                                                value={assistanceDetails[type]?.extra_info?.frequency || ''}
                                                                onChange={(e) => handleDetailChange(type, 'extra_info', { ...assistanceDetails[type]?.extra_info, frequency: e.target.value })}
                                                            >
                                                                <option value="">Select</option>
                                                                {['Daily', 'Weekly', 'Bi-weekly', 'Monthly', 'Quarterly'].map(opt => (
                                                                    <option key={opt} value={opt}>{opt}</option>
                                                                ))}
                                                            </select>
                                                        </div>
                                                        <div className="col-md-4">
                                                            <label className="form-label fw-bold small text-uppercase text-secondary">Estimated cost per session*</label>
                                                            <input
                                                                type="number"
                                                                className="form-control form-control-lg border-2"
                                                                value={assistanceDetails[type]?.extra_info?.cost_per_session || ''}
                                                                onChange={(e) => handleDetailChange(type, 'extra_info', { ...assistanceDetails[type]?.extra_info, cost_per_session: e.target.value })}
                                                            />
                                                        </div>
                                                        <div className="col-md-4">
                                                            <label className="form-label fw-bold small text-uppercase text-secondary">Expected number of sessions*</label>
                                                            <input
                                                                type="number"
                                                                className="form-control form-control-lg border-2"
                                                                value={assistanceDetails[type]?.extra_info?.sessions_count || ''}
                                                                onChange={(e) => handleDetailChange(type, 'extra_info', { ...assistanceDetails[type]?.extra_info, sessions_count: e.target.value })}
                                                            />
                                                        </div>
                                                        <div className="col-md-4">
                                                            <label className="form-label fw-bold small text-uppercase text-secondary">Next treatment date*</label>
                                                            <input
                                                                type="date"
                                                                className="form-control form-control-lg border-2"
                                                                value={assistanceDetails[type]?.date_val || ''}
                                                                onChange={(e) => handleDetailChange(type, 'date_val', e.target.value)}
                                                            />
                                                        </div>
                                                    </>
                                                )}

                                                <div className="col-12 mt-4">
                                                    <label className="form-label fw-bold small text-uppercase text-secondary">Remark*</label>
                                                    <textarea
                                                        className="form-control border-2"
                                                        rows="2"
                                                        placeholder="Write here..."
                                                        value={assistanceDetails[type]?.remarks || ''}
                                                        onChange={(e) => handleDetailChange(type, 'remarks', e.target.value)}
                                                    ></textarea>
                                                </div>
                                            </div>
                                        ) : type === "Rent support" ? (
                                            <div className="row g-4 text-start">
                                                <div className="col-md-4">
                                                    <label className="form-label fw-bold small text-uppercase text-secondary">Monthly rent amount*</label>
                                                    <input
                                                        type="number"
                                                        className="form-control form-control-lg border-2"
                                                        value={assistanceDetails[type]?.amount_val || ''}
                                                        onChange={(e) => handleDetailChange(type, 'amount_val', e.target.value)}
                                                    />
                                                </div>
                                                <div className="col-md-4">
                                                    <label className="form-label fw-bold small text-uppercase text-secondary">Urgency level?*</label>
                                                    <div className="d-flex gap-3 mt-2">
                                                        {['High', 'Medium', 'Low'].map(u => (
                                                            <div key={u} className="form-check">
                                                                <input className="form-check-input" type="radio" name={`urgency-${type}`} checked={assistanceDetails[type]?.urgency === u} onChange={() => handleDetailChange(type, 'urgency', u)} />
                                                                <label className="form-check-label">{u}</label>
                                                            </div>
                                                        ))}
                                                    </div>
                                                </div>
                                                <div className="col-md-4">
                                                    <label className="form-label fw-bold small text-uppercase text-secondary">Rent pending*</label>
                                                    <div className="d-flex gap-3 mt-2">
                                                        {['Yes', 'No'].map(s => (
                                                            <div key={s} className="form-check">
                                                                <input className="form-check-input" type="radio" name={`pending-${type}`} checked={assistanceDetails[type]?.status_flag === s} onChange={() => handleDetailChange(type, 'status_flag', s)} />
                                                                <label className="form-check-label">{s}</label>
                                                            </div>
                                                        ))}
                                                    </div>
                                                </div>
                                                <div className="col-md-4">
                                                    <label className="form-label fw-bold small text-uppercase text-secondary">Pending rent months (if any)</label>
                                                    <input
                                                        type="number"
                                                        className="form-control form-control-lg border-2"
                                                        value={assistanceDetails[type]?.count_val || ''}
                                                        onChange={(e) => handleDetailChange(type, 'count_val', e.target.value)}
                                                    />
                                                </div>
                                                <div className="col-md-4">
                                                    <label className="form-label fw-bold small text-uppercase text-secondary">Rent proof available*</label>
                                                    <div className="d-flex gap-3 mt-2">
                                                        {['Yes', 'No'].map(s => (
                                                            <div key={s} className="form-check">
                                                                <input className="form-check-input" type="radio" name={`proof-${type}`} checked={assistanceDetails[type]?.category_1 === s} onChange={() => handleDetailChange(type, 'category_1', s)} />
                                                                <label className="form-check-label">{s}</label>
                                                            </div>
                                                        ))}
                                                    </div>
                                                </div>
                                                <div className="col-md-4">
                                                    <label className="form-label fw-bold small text-uppercase text-secondary">Is rent reimbursement required?*</label>
                                                    <div className="d-flex gap-3 mt-2">
                                                        {['Yes', 'No'].map(s => (
                                                            <div key={s} className="form-check">
                                                                <input className="form-check-input" type="radio" name={`reimb-${type}`} checked={assistanceDetails[type]?.category_2 === s} onChange={() => handleDetailChange(type, 'category_2', s)} />
                                                                <label className="form-check-label">{s}</label>
                                                            </div>
                                                        ))}
                                                    </div>
                                                </div>
                                                <div className="col-md-4">
                                                    <label className="form-label fw-bold small text-uppercase text-secondary">Upload Rent Proof (if yes)</label>
                                                    <input type="file" className="form-control border-2" />
                                                </div>
                                                <div className="col-12 mt-4">
                                                    <label className="form-label fw-bold small text-uppercase text-secondary">Remark*</label>
                                                    <textarea
                                                        className="form-control border-2"
                                                        rows="2"
                                                        placeholder="Write here..."
                                                        value={assistanceDetails[type]?.remarks || ''}
                                                        onChange={(e) => handleDetailChange(type, 'remarks', e.target.value)}
                                                    ></textarea>
                                                </div>
                                            </div>
                                        ) : type === "Emergency expenses" ? (
                                            <div className="row g-4 text-start">
                                                <div className="col-md-4">
                                                    <label className="form-label fw-bold small text-uppercase text-secondary">Emergency assistance required*</label>
                                                    <select
                                                        className="form-select form-select-lg border-2"
                                                        value={assistanceDetails[type]?.category_1 || ''}
                                                        onChange={(e) => handleDetailChange(type, 'category_1', e.target.value)}
                                                    >
                                                        <option value="">Select</option>
                                                        {['Medical', 'Food', 'Rent / Housing', 'Education', 'Employment', 'Financial', 'Other'].map(opt => (
                                                            <option key={opt} value={opt}>{opt}</option>
                                                        ))}
                                                    </select>
                                                </div>
                                                <div className="col-md-4">
                                                    <label className="form-label fw-bold small text-uppercase text-secondary">Estimated amount required*</label>
                                                    <input
                                                        type="number"
                                                        className="form-control form-control-lg border-2"
                                                        value={assistanceDetails[type]?.amount_val || ''}
                                                        onChange={(e) => handleDetailChange(type, 'amount_val', e.target.value)}
                                                    />
                                                </div>
                                                <div className="col-md-4">
                                                    <label className="form-label fw-bold small text-uppercase text-secondary">Mobile number.*</label>
                                                    <input
                                                        type="text"
                                                        className="form-control form-control-lg border-2"
                                                        value={assistanceDetails[type]?.extra_info?.phone || ''}
                                                        onChange={(e) => handleDetailChange(type, 'extra_info', { ...assistanceDetails[type]?.extra_info, phone: e.target.value })}
                                                    />
                                                </div>
                                                <div className="col-12">
                                                    <label className="form-label fw-bold small text-uppercase text-secondary">Briefly describe the emergency.</label>
                                                    <textarea
                                                        className="form-control border-2"
                                                        rows="3"
                                                        placeholder="Write here..."
                                                        value={assistanceDetails[type]?.description || ''}
                                                        onChange={(e) => handleDetailChange(type, 'description', e.target.value)}
                                                    ></textarea>
                                                </div>
                                                <div className="col-12 mt-3">
                                                    <label className="form-label fw-bold small text-uppercase text-secondary">Upload Medical Documents</label>
                                                    <div className="d-flex align-items-center gap-3">
                                                        <input type="text" className="form-control border-2 w-auto" placeholder="Document Name" />
                                                        <input type="file" className="form-control border-2" />
                                                        <button className="btn btn-outline-secondary rounded-circle"><i className="bi bi-plus-lg"></i></button>
                                                    </div>
                                                </div>
                                            </div>
                                        ) : type === "Business support" ? (
                                            <div className="row g-4 text-start">
                                                <div className="col-md-4">
                                                    <label className="form-label fw-bold small text-uppercase text-secondary">Type of business?*</label>
                                                    <select
                                                        className="form-select form-select-lg border-2"
                                                        value={assistanceDetails[type]?.category_1 || ''}
                                                        onChange={(e) => handleDetailChange(type, 'category_1', e.target.value)}
                                                    >
                                                        <option value="">Select</option>
                                                        {['Retail', 'Service', 'Manufacturing', 'Food Business', 'Agriculture', 'Online / Freelance', 'Other'].map(opt => (
                                                            <option key={opt} value={opt}>{opt}</option>
                                                        ))}
                                                    </select>
                                                </div>
                                                <div className="col-md-4">
                                                    <label className="form-label fw-bold small text-uppercase text-secondary">Business duration?*</label>
                                                    <input
                                                        type="text"
                                                        className="form-control form-control-lg border-2"
                                                        value={assistanceDetails[type]?.duration || ''}
                                                        onChange={(e) => handleDetailChange(type, 'duration', e.target.value)}
                                                    />
                                                </div>
                                                <div className="col-md-4">
                                                    <label className="form-label fw-bold small text-uppercase text-secondary">Urgency level?*</label>
                                                    <div className="d-flex gap-3 mt-2">
                                                        {['High', 'Medium', 'Low'].map(u => (
                                                            <div key={u} className="form-check">
                                                                <input className="form-check-input" type="radio" name={`urgency-${type}`} checked={assistanceDetails[type]?.urgency === u} onChange={() => handleDetailChange(type, 'urgency', u)} />
                                                                <label className="form-check-label">{u}</label>
                                                            </div>
                                                        ))}
                                                    </div>
                                                </div>
                                                <div className="col-md-4">
                                                    <label className="form-label fw-bold small text-uppercase text-secondary">Monthly business income*</label>
                                                    <input
                                                        type="number"
                                                        className="form-control form-control-lg border-2"
                                                        value={assistanceDetails[type]?.amount_val || ''}
                                                        onChange={(e) => handleDetailChange(type, 'amount_val', e.target.value)}
                                                    />
                                                </div>
                                                <div className="col-md-4">
                                                    <label className="form-label fw-bold small text-uppercase text-secondary">Monthly business expenses*</label>
                                                    <input
                                                        type="number"
                                                        className="form-control form-control-lg border-2"
                                                        value={assistanceDetails[type]?.extra_info?.expenses || ''}
                                                        onChange={(e) => handleDetailChange(type, 'extra_info', { ...assistanceDetails[type]?.extra_info, expenses: e.target.value })}
                                                    />
                                                </div>
                                                <div className="col-md-4">
                                                    <label className="form-label fw-bold small text-uppercase text-secondary">Business condition*</label>
                                                    <div className="d-flex gap-3 mt-2">
                                                        {['Profit', 'Loss', 'Closed'].map(c => (
                                                            <div key={c} className="form-check">
                                                                <input className="form-check-input" type="radio" name={`condition-${type}`} checked={assistanceDetails[type]?.status_flag === c} onChange={() => handleDetailChange(type, 'status_flag', c)} />
                                                                <label className="form-check-label">{c}</label>
                                                            </div>
                                                        ))}
                                                    </div>
                                                </div>
                                                <div className="col-md-4">
                                                    <label className="form-label fw-bold small text-uppercase text-secondary">Business dependents (Count)*</label>
                                                    <input
                                                        type="number"
                                                        className="form-control form-control-lg border-2"
                                                        value={assistanceDetails[type]?.count_val || ''}
                                                        onChange={(e) => handleDetailChange(type, 'count_val', e.target.value)}
                                                    />
                                                </div>
                                                <div className="col-md-4">
                                                    <label className="form-label fw-bold small text-uppercase text-secondary">Any business loan?*</label>
                                                    <div className="d-flex gap-3 mt-2">
                                                        {['Yes', 'No'].map(s => (
                                                            <div key={s} className="form-check">
                                                                <input className="form-check-input" type="radio" name={`loan-${type}`} checked={assistanceDetails[type]?.category_2 === s} onChange={() => handleDetailChange(type, 'category_2', s)} />
                                                                <label className="form-check-label">{s}</label>
                                                            </div>
                                                        ))}
                                                    </div>
                                                </div>
                                                <div className="col-md-4">
                                                    <label className="form-label fw-bold small text-uppercase text-secondary">Upload Business Documents (if any)</label>
                                                    <input type="file" className="form-control border-2" />
                                                </div>
                                                <div className="col-md-4">
                                                    <label className="form-label fw-bold small text-uppercase text-secondary">Any Government Scheme/Subsidy?*</label>
                                                    <div className="d-flex gap-3 mt-2">
                                                        {['Yes', 'No'].map(s => (
                                                            <div key={s} className="form-check">
                                                                <input className="form-check-input" type="radio" name={`scheme-${type}`} checked={assistanceDetails[type]?.extra_info?.gov_scheme === s} onChange={() => handleDetailChange(type, 'extra_info', { ...assistanceDetails[type]?.extra_info, gov_scheme: s })} />
                                                                <label className="form-check-label">{s}</label>
                                                            </div>
                                                        ))}
                                                    </div>
                                                </div>
                                                <div className="col-md-4">
                                                    <label className="form-label fw-bold small text-uppercase text-secondary">Upload quotation / estimate</label>
                                                    <input type="file" className="form-control border-2" />
                                                </div>
                                                <div className="col-12 mt-4">
                                                    <label className="form-label fw-bold small text-uppercase text-secondary">Remark*</label>
                                                    <textarea
                                                        className="form-control border-2"
                                                        rows="2"
                                                        placeholder="Write here..."
                                                        value={assistanceDetails[type]?.remarks || ''}
                                                        onChange={(e) => handleDetailChange(type, 'remarks', e.target.value)}
                                                    ></textarea>
                                                </div>
                                            </div>
                                        ) : type === "House purchase/repair" ? (
                                            <div className="row g-4 text-start">
                                                <div className="col-12">
                                                    <label className="form-label fw-bold small text-uppercase text-secondary">Type of housing assistance required*</label>
                                                    <div className="d-flex gap-4 mt-2">
                                                        {['House purchase', 'House repair'].map(t => (
                                                            <div key={t} className="form-check">
                                                                <input
                                                                    className="form-check-input"
                                                                    type="checkbox"
                                                                    id={`housing-${t}`}
                                                                    checked={assistanceDetails[type]?.category_1?.split(',')?.includes(t) || false}
                                                                    onChange={(e) => {
                                                                        const current = assistanceDetails[type]?.category_1 ? assistanceDetails[type].category_1.split(',') : [];
                                                                        const newVal = e.target.checked
                                                                            ? [...current, t]
                                                                            : current.filter(c => c !== t);
                                                                        handleDetailChange(type, 'category_1', newVal.join(','));
                                                                    }}
                                                                />
                                                                <label className="form-check-label" htmlFor={`housing-${t}`}>{t}</label>
                                                            </div>
                                                        ))}
                                                    </div>
                                                </div>
                                                <div className="col-md-4">
                                                    <label className="form-label fw-bold small text-uppercase text-secondary">Urgency level?*</label>
                                                    <div className="d-flex gap-3 mt-2">
                                                        {['High', 'Medium', 'Low'].map(u => (
                                                            <div key={u} className="form-check">
                                                                <input className="form-check-input" type="radio" name={`urgency-${type}`} checked={assistanceDetails[type]?.urgency === u} onChange={() => handleDetailChange(type, 'urgency', u)} />
                                                                <label className="form-check-label">{u}</label>
                                                            </div>
                                                        ))}
                                                    </div>
                                                </div>
                                                <div className="col-md-4">
                                                    <label className="form-label fw-bold small text-uppercase text-secondary">Estimated total cost of the house*</label>
                                                    <input
                                                        type="number"
                                                        className="form-control form-control-lg border-2"
                                                        value={assistanceDetails[type]?.extra_info?.total_cost || ''}
                                                        onChange={(e) => handleDetailChange(type, 'extra_info', { ...assistanceDetails[type]?.extra_info, total_cost: e.target.value })}
                                                    />
                                                </div>
                                                <div className="col-md-4">
                                                    <label className="form-label fw-bold small text-uppercase text-secondary">Partial assistance required?*</label>
                                                    <div className="d-flex gap-3 mt-2">
                                                        {['Yes', 'No'].map(s => (
                                                            <div key={s} className="form-check">
                                                                <input className="form-check-input" type="radio" name={`partial-${type}`} checked={assistanceDetails[type]?.status_flag === s} onChange={() => handleDetailChange(type, 'status_flag', s)} />
                                                                <label className="form-check-label">{s}</label>
                                                            </div>
                                                        ))}
                                                    </div>
                                                </div>
                                                <div className="col-md-4">
                                                    <label className="form-label fw-bold small text-uppercase text-secondary">Amount of assistance required.*</label>
                                                    <input
                                                        type="number"
                                                        className="form-control form-control-lg border-2"
                                                        value={assistanceDetails[type]?.amount_val || ''}
                                                        onChange={(e) => handleDetailChange(type, 'amount_val', e.target.value)}
                                                    />
                                                </div>
                                                <div className="col-md-4">
                                                    <label className="form-label fw-bold small text-uppercase text-secondary">Own contribution available?*</label>
                                                    <div className="d-flex gap-3 mt-2">
                                                        {['Yes', 'No'].map(s => (
                                                            <div key={s} className="form-check">
                                                                <input className="form-check-input" type="radio" name={`own-cont-${type}`} checked={assistanceDetails[type]?.category_2 === s} onChange={() => handleDetailChange(type, 'category_2', s)} />
                                                                <label className="form-check-label">{s}</label>
                                                            </div>
                                                        ))}
                                                    </div>
                                                </div>
                                                <div className="col-md-4">
                                                    <label className="form-label fw-bold small text-uppercase text-secondary">Any loan or other support?*</label>
                                                    <div className="d-flex gap-3 mt-2">
                                                        {['Yes', 'No'].map(s => (
                                                            <div key={s} className="form-check">
                                                                <input className="form-check-input" type="radio" name={`other-support-${type}`} checked={assistanceDetails[type]?.extra_info?.other_support === s} onChange={() => handleDetailChange(type, 'extra_info', { ...assistanceDetails[type]?.extra_info, other_support: s })} />
                                                                <label className="form-check-label">{s}</label>
                                                            </div>
                                                        ))}
                                                    </div>
                                                </div>
                                                <div className="col-12 mt-4">
                                                    <label className="form-label fw-bold small text-uppercase text-secondary">Remark</label>
                                                    <textarea
                                                        className="form-control border-2"
                                                        rows="2"
                                                        placeholder="Write here..."
                                                        value={assistanceDetails[type]?.remarks || ''}
                                                        onChange={(e) => handleDetailChange(type, 'remarks', e.target.value)}
                                                    ></textarea>
                                                </div>
                                            </div>
                                        ) : type === "Interest-free loans" ? (
                                            <div className="row g-4 text-start">
                                                <div className="col-md-4">
                                                    <label className="form-label fw-bold small text-uppercase text-secondary">Purpose of loan*</label>
                                                    <select
                                                        className="form-select form-select-lg border-2"
                                                        value={assistanceDetails[type]?.category_1 || ''}
                                                        onChange={(e) => handleDetailChange(type, 'category_1', e.target.value)}
                                                    >
                                                        <option value="">Select</option>
                                                        {['Business', 'Education', 'Marriage', 'Medical', 'House Purchase', 'House Repair', 'Loan Repayment', 'Other'].map(p => (
                                                            <option key={p} value={p}>{p}</option>
                                                        ))}
                                                    </select>
                                                </div>
                                                <div className="col-md-4">
                                                    <label className="form-label fw-bold small text-uppercase text-secondary">Loan amount required?*</label>
                                                    <input
                                                        type="number"
                                                        className="form-control form-control-lg border-2"
                                                        value={assistanceDetails[type]?.amount_val || ''}
                                                        onChange={(e) => handleDetailChange(type, 'amount_val', e.target.value)}
                                                    />
                                                </div>
                                                <div className="col-md-4">
                                                    <label className="form-label fw-bold small text-uppercase text-secondary">Urgency level?*</label>
                                                    <div className="d-flex gap-3 mt-2">
                                                        {['High', 'Medium', 'Low'].map(u => (
                                                            <div key={u} className="form-check">
                                                                <input className="form-check-input" type="radio" name={`urgency-${type}`} checked={assistanceDetails[type]?.urgency === u} onChange={() => handleDetailChange(type, 'urgency', u)} />
                                                                <label className="form-check-label">{u}</label>
                                                            </div>
                                                        ))}
                                                    </div>
                                                </div>
                                                <div className="col-md-4">
                                                    <label className="form-label fw-bold small text-uppercase text-secondary">Expected Repayment Period*</label>
                                                    <select
                                                        className="form-select form-select-lg border-2"
                                                        value={assistanceDetails[type]?.duration || ''}
                                                        onChange={(e) => handleDetailChange(type, 'duration', e.target.value)}
                                                    >
                                                        <option value="">Select</option>
                                                        {['6 Months', '12 Months', '18 Months', '24 Months', '36 Months', '48 Months', '60 Months'].map(d => (
                                                            <option key={d} value={d}>{d}</option>
                                                        ))}
                                                    </select>
                                                </div>
                                                <div className="col-md-4">
                                                    <label className="form-label fw-bold small text-uppercase text-secondary">Repayment frequency*</label>
                                                    <select
                                                        className="form-select form-select-lg border-2"
                                                        value={assistanceDetails[type]?.category_2 || ''}
                                                        onChange={(e) => handleDetailChange(type, 'category_2', e.target.value)}
                                                    >
                                                        <option value="">Select</option>
                                                        {['Monthly', 'Quarterly', 'Half Yearly', 'Yearly'].map(f => (
                                                            <option key={f} value={f}>{f}</option>
                                                        ))}
                                                    </select>
                                                </div>
                                                <div className="col-md-4">
                                                    <label className="form-label fw-bold small text-uppercase text-secondary">Any existing loans?*</label>
                                                    <div className="d-flex gap-3 mt-2">
                                                        {['Yes', 'No'].map(s => (
                                                            <div key={s} className="form-check">
                                                                <input className="form-check-input" type="radio" name={`existing-loan-${type}`} checked={assistanceDetails[type]?.status_flag === s} onChange={() => handleDetailChange(type, 'status_flag', s)} />
                                                                <label className="form-check-label">{s}</label>
                                                            </div>
                                                        ))}
                                                    </div>
                                                </div>
                                                <div className="col-md-6">
                                                    <label className="form-label fw-bold small text-uppercase text-secondary">Any previous interest-free loan from this foundation?*</label>
                                                    <div className="d-flex gap-3 mt-2">
                                                        {['Yes', 'No'].map(s => (
                                                            <div key={s} className="form-check">
                                                                <input className="form-check-input" type="radio" name={`prev-loan-${type}`} checked={assistanceDetails[type]?.extra_info?.previous_loan === s} onChange={() => handleDetailChange(type, 'extra_info', { ...assistanceDetails[type]?.extra_info, previous_loan: s })} />
                                                                <label className="form-check-label">{s}</label>
                                                            </div>
                                                        ))}
                                                    </div>
                                                </div>
                                                <div className="col-12 mt-4">
                                                    <label className="form-label fw-bold small text-uppercase text-secondary">Remark*</label>
                                                    <textarea
                                                        className="form-control border-2"
                                                        rows="2"
                                                        placeholder="Write here..."
                                                        value={assistanceDetails[type]?.remarks || ''}
                                                        onChange={(e) => handleDetailChange(type, 'remarks', e.target.value)}
                                                    ></textarea>
                                                </div>
                                            </div>
                                        ) : type === "Job assistance" ? (
                                            <div className="row g-4 text-start">
                                                <div className="col-md-4">
                                                    <label className="form-label fw-bold small text-uppercase text-secondary">Current employment status*</label>
                                                    <input
                                                        type="text"
                                                        className="form-control form-control-lg border-2"
                                                        value={assistanceDetails[type]?.category_1 || ''}
                                                        onChange={(e) => handleDetailChange(type, 'category_1', e.target.value)}
                                                    />
                                                </div>
                                                <div className="col-md-4">
                                                    <label className="form-label fw-bold small text-uppercase text-secondary">Education*</label>
                                                    <input
                                                        type="text"
                                                        className="form-control form-control-lg border-2"
                                                        value={assistanceDetails[type]?.category_2 || ''}
                                                        onChange={(e) => handleDetailChange(type, 'category_2', e.target.value)}
                                                    />
                                                </div>
                                                <div className="col-md-4">
                                                    <label className="form-label fw-bold small text-uppercase text-secondary">Urgency level?*</label>
                                                    <div className="d-flex gap-3 mt-2">
                                                        {['High', 'Medium', 'Low'].map(u => (
                                                            <div key={u} className="form-check">
                                                                <input className="form-check-input" type="radio" name={`urgency-${type}`} checked={assistanceDetails[type]?.urgency === u} onChange={() => handleDetailChange(type, 'urgency', u)} />
                                                                <label className="form-check-label">{u}</label>
                                                            </div>
                                                        ))}
                                                    </div>
                                                </div>
                                                <div className="col-md-4">
                                                    <label className="form-label fw-bold small text-uppercase text-secondary">Skills / experience*</label>
                                                    <input
                                                        type="text"
                                                        className="form-control form-control-lg border-2"
                                                        value={assistanceDetails[type]?.description || ''}
                                                        onChange={(e) => handleDetailChange(type, 'description', e.target.value)}
                                                    />
                                                </div>
                                                <div className="col-md-4">
                                                    <label className="form-label fw-bold small text-uppercase text-secondary">Preferred job type*</label>
                                                    <div className="d-flex gap-3 mt-2">
                                                        {['Full-time', 'Part-time', 'Contract'].map(j => (
                                                            <div key={j} className="form-check">
                                                                <input
                                                                    className="form-check-input"
                                                                    type="checkbox"
                                                                    id={`job-${j}`}
                                                                    checked={assistanceDetails[type]?.status_flag?.split(',')?.includes(j) || false}
                                                                    onChange={(e) => {
                                                                        const current = assistanceDetails[type]?.status_flag ? assistanceDetails[type].status_flag.split(',') : [];
                                                                        const newVal = e.target.checked
                                                                            ? [...current, j]
                                                                            : current.filter(c => c !== j);
                                                                        handleDetailChange(type, 'status_flag', newVal.join(','));
                                                                    }}
                                                                />
                                                                <label className="form-check-label" htmlFor={`job-${j}`}>{j}</label>
                                                            </div>
                                                        ))}
                                                    </div>
                                                </div>
                                                <div className="col-md-4">
                                                    <label className="form-label fw-bold small text-uppercase text-secondary">Preferred work location*</label>
                                                    <select
                                                        className="form-select form-select-lg border-2"
                                                        value={assistanceDetails[type]?.extra_info?.location || ''}
                                                        onChange={(e) => handleDetailChange(type, 'extra_info', { ...assistanceDetails[type]?.extra_info, location: e.target.value })}
                                                    >
                                                        <option value="">Select</option>
                                                        {['Local', 'Nearby City', 'Metropolitan', 'Remote', 'Anywhere'].map(l => (
                                                            <option key={l} value={l}>{l}</option>
                                                        ))}
                                                    </select>
                                                </div>
                                                <div className="col-12">
                                                    <label className="form-label fw-bold small text-uppercase text-secondary">Interested in working in the following*</label>
                                                    <div className="d-flex gap-4 mt-2">
                                                        {['Dharamshala', 'Vihardham', 'Tapovan', 'Bhojan Shala'].map(loc => (
                                                            <div key={loc} className="form-check">
                                                                <input
                                                                    className="form-check-input"
                                                                    type="checkbox"
                                                                    id={`loc-${loc}`}
                                                                    checked={assistanceDetails[type]?.extra_info?.interested_in?.includes(loc) || false}
                                                                    onChange={(e) => {
                                                                        const current = assistanceDetails[type]?.extra_info?.interested_in || [];
                                                                        const newVal = e.target.checked
                                                                            ? [...current, loc]
                                                                            : current.filter(c => c !== loc);
                                                                        handleDetailChange(type, 'extra_info', { ...assistanceDetails[type]?.extra_info, interested_in: newVal });
                                                                    }}
                                                                />
                                                                <label className="form-check-label" htmlFor={`loc-${loc}`}>{loc}</label>
                                                            </div>
                                                        ))}
                                                    </div>
                                                </div>
                                                <div className="col-12 mt-4">
                                                    <label className="form-label fw-bold small text-uppercase text-secondary">Remark*</label>
                                                    <textarea
                                                        className="form-control border-2"
                                                        rows="2"
                                                        placeholder="Write here..."
                                                        value={assistanceDetails[type]?.remarks || ''}
                                                        onChange={(e) => handleDetailChange(type, 'remarks', e.target.value)}
                                                    ></textarea>
                                                </div>
                                            </div>
                                        ) : type === "Education support" ? (
                                            <div className="row g-4 text-start">
                                                <div className="col-md-4">
                                                    <label className="form-label fw-bold small text-uppercase text-secondary">Name of School/ College *</label>
                                                    <input type="text" className="form-control form-control-lg border-2" value={assistanceDetails[type]?.category_1 || ''} onChange={(e) => handleDetailChange(type, 'category_1', e.target.value)} />
                                                </div>
                                                <div className="col-md-4">
                                                    <label className="form-label fw-bold small text-uppercase text-secondary">Class / Grade *</label>
                                                    <input type="text" className="form-control form-control-lg border-2" value={assistanceDetails[type]?.category_2 || ''} onChange={(e) => handleDetailChange(type, 'category_2', e.target.value)} />
                                                </div>
                                                <div className="col-md-4">
                                                    <label className="form-label fw-bold small text-uppercase text-secondary">Medium of Education *</label>
                                                    <input type="text" className="form-control form-control-lg border-2" value={assistanceDetails[type]?.extra_info?.medium || ''} onChange={(e) => handleDetailChange(type, 'extra_info', { ...assistanceDetails[type]?.extra_info, medium: e.target.value })} />
                                                </div>
                                                <div className="col-md-4">
                                                    <label className="form-label fw-bold small text-uppercase text-secondary">School / College Fees*</label>
                                                    <input type="number" className="form-control form-control-lg border-2" value={assistanceDetails[type]?.extra_info?.fees || ''} onChange={(e) => handleDetailChange(type, 'extra_info', { ...assistanceDetails[type]?.extra_info, fees: e.target.value })} />
                                                </div>
                                                <div className="col-md-4">
                                                    <label className="form-label fw-bold small text-uppercase text-secondary">FeeBooks/ Stationery Expenses*</label>
                                                    <input type="number" className="form-control form-control-lg border-2" value={assistanceDetails[type]?.extra_info?.stationery || ''} onChange={(e) => handleDetailChange(type, 'extra_info', { ...assistanceDetails[type]?.extra_info, stationery: e.target.value })} />
                                                </div>
                                                <div className="col-md-4">
                                                    <label className="form-label fw-bold small text-uppercase text-secondary">Total Expenses*</label>
                                                    <input type="number" className="form-control form-control-lg border-2" value={assistanceDetails[type]?.amount_val || ''} onChange={(e) => handleDetailChange(type, 'amount_val', e.target.value)} />
                                                </div>
                                                <div className="col-md-4">
                                                    <label className="form-label fw-bold small text-uppercase text-secondary">Minority Number</label>
                                                    <input type="text" className="form-control form-control-lg border-2" value={assistanceDetails[type]?.extra_info?.minority || ''} onChange={(e) => handleDetailChange(type, 'extra_info', { ...assistanceDetails[type]?.extra_info, minority: e.target.value })} />
                                                </div>
                                                <div className="col-md-4">
                                                    <label className="form-label fw-bold small text-uppercase text-secondary">Government Scholarship / Benefit*</label>
                                                    <div className="d-flex gap-3 mt-2">
                                                        {['Yes', 'No'].map(s => (
                                                            <div key={s} className="form-check">
                                                                <input className="form-check-input" type="radio" name={`scholarship-${type}`} checked={assistanceDetails[type]?.extra_info?.scholarship === s} onChange={() => handleDetailChange(type, 'extra_info', { ...assistanceDetails[type]?.extra_info, scholarship: s })} />
                                                                <label className="form-check-label">{s}</label>
                                                            </div>
                                                        ))}
                                                    </div>
                                                </div>
                                                <div className="col-md-4">
                                                    <label className="form-label fw-bold small text-uppercase text-secondary">Estimated Support Amount*</label>
                                                    <input type="number" className="form-control form-control-lg border-2" value={assistanceDetails[type]?.extra_info?.support_amount || ''} onChange={(e) => handleDetailChange(type, 'extra_info', { ...assistanceDetails[type]?.extra_info, support_amount: e.target.value })} />
                                                </div>
                                                <div className="col-md-4">
                                                    <label className="form-label fw-bold small text-uppercase text-secondary">Support Duration*</label>
                                                    <div className="d-flex gap-3 mt-2">
                                                        {['One Time', 'Yearly'].map(d => (
                                                            <div key={d} className="form-check">
                                                                <input className="form-check-input" type="radio" name={`duration-${type}`} checked={assistanceDetails[type]?.duration === d} onChange={() => handleDetailChange(type, 'duration', d)} />
                                                                <label className="form-check-label">{d}</label>
                                                            </div>
                                                        ))}
                                                    </div>
                                                </div>
                                                <div className="col-md-4">
                                                    <label className="form-label fw-bold small text-uppercase text-secondary">Urgency level?*</label>
                                                    <div className="d-flex gap-3 mt-2">
                                                        {['High', 'Medium', 'Low'].map(u => (
                                                            <div key={u} className="form-check">
                                                                <input className="form-check-input" type="radio" name={`urgency-${type}`} checked={assistanceDetails[type]?.urgency === u} onChange={() => handleDetailChange(type, 'urgency', u)} />
                                                                <label className="form-check-label">{u}</label>
                                                            </div>
                                                        ))}
                                                    </div>
                                                </div>
                                                <div className="col-md-4">
                                                    <label className="form-label fw-bold small text-uppercase text-secondary">Upload School/ College ID*</label>
                                                    <input type="file" className="form-control border-2" />
                                                </div>
                                                <div className="col-12 mt-4">
                                                    <label className="form-label fw-bold small text-uppercase text-secondary">Remark</label>
                                                    <textarea className="form-control border-2" rows="2" placeholder="Write here..." value={assistanceDetails[type]?.remarks || ''} onChange={(e) => handleDetailChange(type, 'remarks', e.target.value)}></textarea>
                                                </div>
                                            </div>
                                        ) : type === "Skill development support" ? (
                                            <div className="row g-4 text-start">
                                                <div className="col-md-4">
                                                    <label className="form-label fw-bold small text-uppercase text-secondary">Type of skill support needed*</label>
                                                    <select
                                                        className="form-select form-select-lg border-2"
                                                        value={assistanceDetails[type]?.category_1 || ''}
                                                        onChange={(e) => handleDetailChange(type, 'category_1', e.target.value)}
                                                    >
                                                        <option value="">Select</option>
                                                        {['Job-required skills', 'Skill upgradation', 'New skill learning', 'Soft skills', 'Technical skills'].map(opt => (
                                                            <option key={opt} value={opt}>{opt}</option>
                                                        ))}
                                                    </select>
                                                </div>
                                                <div className="col-md-4">
                                                    <label className="form-label fw-bold small text-uppercase text-secondary">Preferred training mode*</label>
                                                    <div className="d-flex gap-3 mt-2">
                                                        {['Online', 'Offline', 'Hybrid'].map(m => (
                                                            <div key={m} className="form-check">
                                                                <input className="form-check-input" type="radio" name={`mode-${type}`} checked={assistanceDetails[type]?.status_flag === m} onChange={() => handleDetailChange(type, 'status_flag', m)} />
                                                                <label className="form-check-label">{m}</label>
                                                            </div>
                                                        ))}
                                                    </div>
                                                </div>
                                                <div className="col-md-4">
                                                    <label className="form-label fw-bold small text-uppercase text-secondary">Preferred training language. *</label>
                                                    <input type="text" className="form-control form-control-lg border-2" value={assistanceDetails[type]?.extra_info?.language || ''} onChange={(e) => handleDetailChange(type, 'extra_info', { ...assistanceDetails[type]?.extra_info, language: e.target.value })} />
                                                </div>
                                                <div className="col-md-4">
                                                    <label className="form-label fw-bold small text-uppercase text-secondary">Availability for training*</label>
                                                    <div className="d-flex gap-3 mt-2">
                                                        {['Full-time', 'Part-time', 'Weekend'].map(a => (
                                                            <div key={a} className="form-check">
                                                                <input
                                                                    className="form-check-input"
                                                                    type="checkbox"
                                                                    checked={assistanceDetails[type]?.extra_info?.availability?.includes(a) || false}
                                                                    onChange={(e) => {
                                                                        const current = assistanceDetails[type]?.extra_info?.availability || [];
                                                                        const newVal = e.target.checked ? [...current, a] : current.filter(x => x !== a);
                                                                        handleDetailChange(type, 'extra_info', { ...assistanceDetails[type]?.extra_info, availability: newVal });
                                                                    }}
                                                                />
                                                                <label className="form-check-label">{a}</label>
                                                            </div>
                                                        ))}
                                                    </div>
                                                </div>
                                                <div className="col-md-4">
                                                    <label className="form-label fw-bold small text-uppercase text-secondary">Preferred institute or course</label>
                                                    <input type="text" className="form-control form-control-lg border-2" value={assistanceDetails[type]?.description || ''} onChange={(e) => handleDetailChange(type, 'description', e.target.value)} />
                                                </div>
                                                <div className="col-md-4">
                                                    <label className="form-label fw-bold small text-uppercase text-secondary">Urgency level?*</label>
                                                    <div className="d-flex gap-3 mt-2">
                                                        {['High', 'Medium', 'Low'].map(u => (
                                                            <div key={u} className="form-check">
                                                                <input className="form-check-input" type="radio" name={`urgency-${type}`} checked={assistanceDetails[type]?.urgency === u} onChange={() => handleDetailChange(type, 'urgency', u)} />
                                                                <label className="form-check-label">{u}</label>
                                                            </div>
                                                        ))}
                                                    </div>
                                                </div>
                                                <div className="col-12 mt-4">
                                                    <label className="form-label fw-bold small text-uppercase text-secondary">Remark</label>
                                                    <textarea className="form-control border-2" rows="2" placeholder="Write here..." value={assistanceDetails[type]?.remarks || ''} onChange={(e) => handleDetailChange(type, 'remarks', e.target.value)}></textarea>
                                                </div>
                                            </div>
                                        ) : type === "Vaiyavacch Assistance" ? (
                                            <div className="row g-4 text-start">
                                                <div className="col-12">
                                                    <label className="form-label fw-bold small text-uppercase text-secondary mb-3">Remark</label>
                                                    <RichTextEditor
                                                        value={assistanceDetails[type]?.remarks || ''}
                                                        onChange={(data) => handleDetailChange(type, 'remarks', data)}
                                                        placeholder="Enter Description"
                                                    />
                                                </div>
                                            </div>
                                        ) : (
                                            <div className="text-center py-4 bg-light rounded-3">
                                                <p className="text-muted mb-0">Generic fields for {type} will be added here.</p>
                                                <div className="mt-3 px-4">
                                                    <label className="form-label fw-bold small text-uppercase text-secondary d-block text-start">Amount Needed*</label>
                                                    <input
                                                        type="number"
                                                        className="form-control form-control-lg border-2"
                                                        placeholder="Enter amount"
                                                        value={assistanceDetails[type]?.amount_val || ''}
                                                        onChange={(e) => handleDetailChange(type, 'amount_val', e.target.value)}
                                                    />
                                                </div>
                                            </div>
                                        )}
                                    </div>
                                ))}
                            </div>
                        </div>
                    )}

                    <div className="mt-5 pt-4 d-flex gap-3">
                        <button className="btn btn-primary px-5 py-3 fw-bold shadow-sm" onClick={submitApplication} disabled={submitting}>
                            {submitting ? 'Submitting...' : editMode ? 'Update Application' : 'Submit Application'}
                        </button>
                        <button className="btn btn-outline-secondary px-5 py-3 fw-bold" onClick={() => {
                            setSelectedMember(null);
                            setEditMode(false);
                            setAssistanceTypes([]);
                            setAssistanceDetails({});
                        }}>
                            Cancel
                        </button>
                    </div>
                </div>
            </div >
        );
    }

    return (
        <div className="container-fluid p-4">
            <div className="mb-4">
                <h4 className="fw-bold text-secondary">Assistance Search</h4>
                <p className="text-muted small">Search for Diksharthies or Family Heads to provide assistance.</p>
            </div>

            <div className="card shadow-sm border-0 rounded-4 mb-4">
                <div className="card-body p-4 p-md-5">
                    <div className="row justify-content-center">
                        <div className="col-lg-8">
                            <div className="d-flex justify-content-center gap-4 mb-4">
                                <div className="form-check custom-radio">
                                    <input
                                        className="form-check-input"
                                        type="radio"
                                        name="searchType"
                                        id="typeDiksharthi"
                                        checked={searchType === 'diksharthi'}
                                        onChange={() => setSearchType('diksharthi')}
                                    />
                                    <label className="form-check-label fw-bold" htmlFor="typeDiksharthi">
                                        Sadhu/Sadhvi Name
                                    </label>
                                </div>
                                <div className="form-check custom-radio">
                                    <input
                                        className="form-check-input"
                                        type="radio"
                                        name="searchType"
                                        id="typeFamily"
                                        checked={searchType === 'family'}
                                        onChange={() => setSearchType('family')}
                                    />
                                    <label className="form-check-label fw-bold" htmlFor="typeFamily">
                                        Family Head Details
                                    </label>
                                </div>
                            </div>

                            <div className="position-relative search-container-main">
                                <div className="d-flex align-items-center bg-white border rounded-pill shadow-sm px-4 py-1" style={{ height: '64px', transition: 'all 0.3s' }}>
                                    <i className="bi bi-search text-muted fs-4 me-3"></i>
                                    <input
                                        type="text"
                                        className="form-control border-0 shadow-none bg-transparent fs-5 ps-0"
                                        placeholder={searchType === 'diksharthi' ? "Start typing Sadhu/Sadhvi Name..." : "Start typing Family Head Phone or Name..."}
                                        value={query}
                                        onChange={(e) => setQuery(e.target.value)}
                                        style={{ color: '#333' }}
                                    />
                                    {loading && (
                                        <div className="spinner-border spinner-border-sm text-danger ms-2" role="status">
                                            <span className="visually-hidden">Loading...</span>
                                        </div>
                                    )}
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            {results.length > 0 && (
                <div className="d-flex flex-column gap-5">
                    {results.map((family, fIdx) => (
                        <div key={fIdx} className="card shadow border-0 rounded-4 overflow-hidden animate-slide-up">
                            {/* Diksharthi Header Section */}
                            <div className="p-4 p-md-5 bg-white">
                                <div className="d-flex align-items-center mb-5">
                                    <div className="bg-light rounded-circle shadow-sm d-flex align-items-center justify-content-center me-4 overflow-hidden" style={{ width: '80px', height: '80px', border: '2px solid var(--primary-light)' }}>
                                        {family.photo ? (
                                            <img
                                                src={`${import.meta.env.VITE_API_BASE_URL || 'http://localhost:3000'}/uploads/${family.photo}`}
                                                alt="Diksharthi"
                                                style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                                                onError={(e) => {
                                                    e.target.onerror = null;
                                                    if (e.target.parentNode) {
                                                        e.target.parentNode.innerHTML = '<i class="bi bi-person-circle fs-1 text-primary"></i>';
                                                    }
                                                }}
                                            />
                                        ) : (
                                            <i className="bi bi-person-circle fs-1 text-primary"></i>
                                        )}
                                    </div>
                                    <div>
                                        <h2 className="fw-bold mb-1" style={{ color: '#222' }}>{family.sadhu_sadhvi_name}</h2>
                                        <p className="text-secondary fs-5 mb-0">
                                            {family.created_at ? new Date(family.created_at).toLocaleDateString('en-GB').replace(/\//g, '-') : 'N/A'}
                                        </p>
                                    </div>
                                </div>

                                <div className="mb-4">
                                    <h4 className="fw-bold text-dark mb-4">Family Members</h4>

                                    <div className="d-flex flex-column gap-3">
                                        {family.family_members.map((member, mIdx) => (
                                            <div key={mIdx} className="card border-secondary-subtle rounded-3 p-3 shadow-sm hover-card">
                                                <div className="row align-items-center g-3">
                                                    <div className="col-auto">
                                                        <div className="bg-light rounded-circle d-flex align-items-center justify-content-center" style={{ width: '56px', height: '56px' }}>
                                                            <i className="bi bi-person-circle fs-2 text-primary"></i>
                                                        </div>
                                                    </div>
                                                    <div className="col text-start">
                                                        <h5 className="fw-bold mb-1 text-dark">
                                                            {member.first_name} {member.middle_name} {member.surname}
                                                            {member.is_head_of_family === 1 && (
                                                                <span className="ms-2 text-secondary small fw-normal">(Family Head)</span>
                                                            )}
                                                        </h5>
                                                        <div className="small d-flex align-items-center">
                                                            <span className="text-secondary me-2">
                                                                {member.relation_type} Assistance
                                                            </span>
                                                            {member.needs_assistance === 1 && (
                                                                <span className="text-danger fw-bold opacity-75">
                                                                    Under Review
                                                                </span>
                                                            )}
                                                            {member.is_head_of_family === 1 && !member.needs_assistance && (
                                                                <span className="text-success fw-bold opacity-75">
                                                                    Approved
                                                                </span>
                                                            )}
                                                        </div>
                                                    </div>
                                                    <div className="col-lg-auto d-flex flex-wrap gap-2 justify-content-end mt-lg-0 mt-3">
                                                        {member.active_application ? (
                                                            <>
                                                                <button
                                                                    className="btn btn-warning text-white fw-bold px-4 py-2 rounded-3 border-0 shadow-sm"
                                                                    style={{ backgroundColor: '#f39c12' }}
                                                                    onClick={() => handleEditClick(member)}
                                                                >
                                                                    Edit Assistance
                                                                </button>
                                                                {/* <button
                                                                    className="btn btn-warning text-white fw-bold px-4 py-2 rounded-3 border-0 shadow-sm"
                                                                    style={{ backgroundColor: '#e67e22' }}
                                                                    onClick={() => {
                                                                        setSelectedMember(member);
                                                                        setEditMode(false);
                                                                        setAssistanceTypes([]);
                                                                        setAssistanceDetails({});
                                                                    }}
                                                                >
                                                                    Apply for assistance
                                                                </button> */}
                                                                <button
                                                                    className="btn btn-warning text-white fw-bold px-4 py-2 rounded-3 border-0 shadow-sm"
                                                                    style={{ backgroundColor: '#d35400' }}
                                                                    onClick={() => handleCloseClick(member.active_application.id)}
                                                                >
                                                                    Close assistance
                                                                </button>
                                                            </>
                                                        ) : (
                                                            <button
                                                                className="btn btn-warning text-white fw-bold px-4 py-2 rounded-3 border-0 shadow-sm"
                                                                style={{ backgroundColor: '#e67e22' }}
                                                                onClick={() => {
                                                                    setSelectedMember(member);
                                                                    setEditMode(false);
                                                                }}
                                                            >
                                                                Apply for assistance
                                                            </button>
                                                        )}
                                                    </div>
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            </div>
                        </div>
                    ))}
                </div>
            )}

            {results.length === 0 && query && !loading && (
                <div className="text-center py-5">
                    <i className="bi bi-search fs-1 text-muted mb-3 d-block"></i>
                    <h5 className="text-muted">No results found for "{query}"</h5>
                    <p className="text-secondary small">Try searching with a different name or phone number.</p>
                </div>
            )}

            <style>{`
                .custom-radio .form-check-input:checked {
                    background-color: var(--primary-color);
                    border-color: var(--primary-color);
                }
                .form-control:focus {
                    box-shadow: none;
                    border-color: #dee2e6;
                }
                .spinner-border.text-danger {
                    color: var(--primary-color) !important;
                }
                .hover-card {
                    transition: all 0.2s ease-in-out;
                    border: 1px solid #eee;
                }
                .hover-card:hover {
                    transform: translateY(-2px);
                    box-shadow: 0 4px 12px rgba(0,0,0,0.08) !important;
                    border-color: var(--primary-light);
                }
                .btn-warning:hover {
                    opacity: 0.9;
                    transform: scale(1.02);
                }
            `}</style>
        </div>
    );
};

export default Assistance;
