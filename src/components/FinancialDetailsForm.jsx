import React, { useState, useEffect } from 'react';
import api from '../api/axios';

const FinancialDetailsForm = ({ diksharthiId, onSaveSuccess }) => {
    const [loading, setLoading] = useState(false);
    const [formData, setFormData] = useState({
        current_job_details: '',
        job_designation: '',
        monthly_income: '',
        shop_name_address: '',
        want_to_change_work: false,
        ready_to_migrate: false,
        migrate_where: '',
        is_job_suitable: true,
        suitable_reason_not: '',
        salary_increase_scope: '',
        wish_to_start_business: false,
        business_details: '',
        options_to_increase_income: ''
    });

    useEffect(() => {
        if (diksharthiId) {
            fetchFinancialDetails();
        }
    }, [diksharthiId]);

    const fetchFinancialDetails = async () => {
        try {
            const response = await api.get(`/financial/${diksharthiId}`);
            if (response.data) {
                const data = response.data;
                setFormData({
                    ...data,
                    want_to_change_work: data.want_to_change_work === 1 || data.want_to_change_work === true,
                    ready_to_migrate: data.ready_to_migrate === 1 || data.ready_to_migrate === true,
                    is_job_suitable: data.is_job_suitable === 1 || data.is_job_suitable === true,
                    wish_to_start_business: data.wish_to_start_business === 1 || data.wish_to_start_business === true
                });
            }
        } catch (error) {
            console.error("Failed to fetch financial details", error);
        }
    };

    const handleInputChange = (e) => {
        const { name, value, type, checked } = e.target;
        setFormData(prev => ({
            ...prev,
            [name]: type === 'checkbox' ? checked : value
        }));
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!diksharthiId) {
            alert("Diksharthi ID is missing");
            return;
        }

        setLoading(true);
        try {
            await api.post('/financial', { ...formData, diksharthi_id: diksharthiId });
            if (onSaveSuccess) onSaveSuccess();
        } catch (error) {
            alert(error.response?.data?.message || "Failed to save financial details");
        } finally {
            setLoading(false);
        }
    };

    return (
        <form onSubmit={handleSubmit} className="animate-slide-up">
            <div className="row g-4 mb-5">
                <div className="col-md-12 text-start">
                    <h5 className="fw-bold mb-3 d-flex align-items-center" style={{ color: 'var(--primary-color)' }}>
                        <i className="bi bi-currency-exchange me-2"></i> Current Financial Details
                    </h5>
                </div>

                <div className="col-md-12 text-start">
                    <label className="form-label fw-semibold">Details of Current Job:</label>
                    <textarea
                        name="current_job_details"
                        className="form-control"
                        rows="3"
                        value={formData.current_job_details}
                        onChange={handleInputChange}
                        placeholder="Enter current job details"
                    ></textarea>
                </div>

                <div className="col-md-6 text-start">
                    <label className="form-label fw-semibold">Job Designation:</label>
                    <input
                        type="text"
                        name="job_designation"
                        className="form-control"
                        value={formData.job_designation}
                        onChange={handleInputChange}
                        placeholder="Enter designation"
                    />
                </div>

                <div className="col-md-6 text-start">
                    <label className="form-label fw-semibold">Monthly Income:</label>
                    <input
                        type="number"
                        name="monthly_income"
                        className="form-control"
                        value={formData.monthly_income}
                        onChange={handleInputChange}
                        placeholder="Enter monthly income"
                    />
                </div>

                <div className="col-md-12 text-start">
                    <label className="form-label fw-semibold">Name and Address of the Shop:</label>
                    <textarea
                        name="shop_name_address"
                        className="form-control"
                        rows="2"
                        value={formData.shop_name_address}
                        onChange={handleInputChange}
                        placeholder="Enter shop name and address"
                    ></textarea>
                </div>

                <div className="col-md-6 text-start">
                    <label className="form-label fw-semibold d-block">You want to change the type of Work/Place?</label>
                    <div className="d-flex gap-4 mt-2">
                        <div className="form-check">
                            <input className="form-check-input" type="radio" name="want_to_change_work" id="change-yes" checked={formData.want_to_change_work === true} onChange={() => setFormData(p => ({ ...p, want_to_change_work: true }))} />
                            <label className="form-check-label fw-semibold" htmlFor="change-yes">Yes</label>
                        </div>
                        <div className="form-check">
                            <input className="form-check-input" type="radio" name="want_to_change_work" id="change-no" checked={formData.want_to_change_work === false} onChange={() => setFormData(p => ({ ...p, want_to_change_work: false }))} />
                            <label className="form-check-label fw-semibold" htmlFor="change-no">No</label>
                        </div>
                    </div>
                </div>

                <div className="col-md-6 text-start">
                    <label className="form-label fw-semibold d-block">Are you ready to migrate/relocate for work?</label>
                    <div className="d-flex gap-4 mt-2">
                        <div className="form-check">
                            <input className="form-check-input" type="radio" name="ready_to_migrate" id="migrate-yes" checked={formData.ready_to_migrate === true} onChange={() => setFormData(p => ({ ...p, ready_to_migrate: true }))} />
                            <label className="form-check-label fw-semibold" htmlFor="migrate-yes">Yes</label>
                        </div>
                        <div className="form-check">
                            <input className="form-check-input" type="radio" name="ready_to_migrate" id="migrate-no" checked={formData.ready_to_migrate === false} onChange={() => setFormData(p => ({ ...p, ready_to_migrate: false }))} />
                            <label className="form-check-label fw-semibold" htmlFor="migrate-no">No</label>
                        </div>
                    </div>
                </div>

                {formData.ready_to_migrate && (
                    <div className="col-md-12 text-start animate-fade-in">
                        <label className="form-label fw-semibold">If Yes Where?:</label>
                        <input
                            type="text"
                            name="migrate_where"
                            className="form-control"
                            value={formData.migrate_where}
                            onChange={handleInputChange}
                            placeholder="Enter location"
                        />
                    </div>
                )}

                <div className="col-md-12 text-start">
                    <label className="form-label fw-semibold d-block">Is your current job suitable to your Knowledge/Capability?</label>
                    <div className="d-flex gap-4 mt-2">
                        <div className="form-check">
                            <input className="form-check-input" type="radio" name="is_job_suitable" id="suitable-yes" checked={formData.is_job_suitable === true} onChange={() => setFormData(p => ({ ...p, is_job_suitable: true }))} />
                            <label className="form-check-label fw-semibold" htmlFor="suitable-yes">Yes</label>
                        </div>
                        <div className="form-check">
                            <input className="form-check-input" type="radio" name="is_job_suitable" id="suitable-no" checked={formData.is_job_suitable === false} onChange={() => setFormData(p => ({ ...p, is_job_suitable: false }))} />
                            <label className="form-check-label fw-semibold" htmlFor="suitable-no">No</label>
                        </div>
                    </div>
                </div>

                {!formData.is_job_suitable && (
                    <div className="col-md-12 text-start animate-fade-in">
                        <label className="form-label fw-semibold">If not, what can be done?:</label>
                        <textarea
                            name="suitable_reason_not"
                            className="form-control"
                            rows="2"
                            value={formData.suitable_reason_not}
                            onChange={handleInputChange}
                            placeholder="Enter details"
                        ></textarea>
                    </div>
                )}

                <div className="col-md-12 text-start">
                    <label className="form-label fw-semibold">If there is any scope to increase your salary, give details:</label>
                    <textarea
                        name="salary_increase_scope"
                        className="form-control"
                        rows="2"
                        value={formData.salary_increase_scope}
                        onChange={handleInputChange}
                        placeholder="Enter details"
                    ></textarea>
                </div>

                <div className="col-md-12 text-start">
                    <label className="form-label fw-semibold d-block">Do you wish to start a business along with or after leaving the job?</label>
                    <div className="d-flex gap-4 mt-2">
                        <div className="form-check">
                            <input className="form-check-input" type="radio" name="wish_to_start_business" id="business-yes" checked={formData.wish_to_start_business === true} onChange={() => setFormData(p => ({ ...p, wish_to_start_business: true }))} />
                            <label className="form-check-label fw-semibold" htmlFor="business-yes">Yes</label>
                        </div>
                        <div className="form-check">
                            <input className="form-check-input" type="radio" name="wish_to_start_business" id="business-no" checked={formData.wish_to_start_business === false} onChange={() => setFormData(p => ({ ...p, wish_to_start_business: false }))} />
                            <label className="form-check-label fw-semibold" htmlFor="business-no">No</label>
                        </div>
                    </div>
                </div>

                {formData.wish_to_start_business && (
                    <div className="col-md-12 text-start animate-fade-in">
                        <label className="form-label fw-semibold">If yes, give details:</label>
                        <textarea
                            name="business_details"
                            className="form-control"
                            rows="2"
                            value={formData.business_details}
                            onChange={handleInputChange}
                            placeholder="Enter business details"
                        ></textarea>
                    </div>
                )}

                <div className="col-md-12 text-start mt-5">
                    <h5 className="fw-bold mb-3 d-flex align-items-center" style={{ color: 'var(--primary-color)' }}>
                        <i className="bi bi-graph-up-arrow me-2"></i> Options to Increase Family Members' Current Business / Income
                    </h5>
                    <textarea
                        name="options_to_increase_income"
                        className="form-control"
                        rows="3"
                        value={formData.options_to_increase_income}
                        onChange={handleInputChange}
                        placeholder="Give details about increasing income"
                    ></textarea>
                </div>
            </div>

            <div className="d-flex justify-content-end gap-3 mt-5 pt-4 border-top">
                <button type="submit" className="btn px-5 py-2 fw-bold text-white shadow-sm" style={{ backgroundColor: 'var(--primary-color)' }} disabled={loading}>
                    {loading ? (
                        <><span className="spinner-border spinner-border-sm me-2"></span> Saving...</>
                    ) : (
                        'Save Financial Details'
                    )}
                </button>
            </div>
        </form>
    );
};

export default FinancialDetailsForm;
