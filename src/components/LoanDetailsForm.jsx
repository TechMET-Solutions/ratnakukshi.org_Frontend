import React, { useState, useEffect } from 'react';
import api from '../api/axios';

const LoanDetailsForm = ({ diksharthiId, onSaveSuccess }) => {
    const [loading, setLoading] = useState(false);
    const [summary, setSummary] = useState({
        past_loan_details: '',
        past_loan_amount: '',
        loan_category: '', // House, Business, Office
        support_required: ''
    });

    const [loanItems, setLoanItems] = useState([
        { purpose: '', bank_details: '', balance_amount: '', interest_rate: '', repayment_method: '', monthly_installment: '' }
    ]);

    useEffect(() => {
        if (diksharthiId) {
            fetchLoanDetails();
        }
    }, [diksharthiId]);

    const fetchLoanDetails = async () => {
        try {
            const response = await api.get(`/loan/${diksharthiId}`);
            if (response.data) {
                const { loan_items, ...rest } = response.data;
                setSummary(rest);
                if (loan_items && loan_items.length > 0) {
                    setLoanItems(loan_items);
                }
            }
        } catch (error) {
            console.error("Failed to fetch loan details", error);
        }
    };

    const handleSummaryChange = (e) => {
        const { name, value } = e.target;
        setSummary(prev => ({ ...prev, [name]: value }));
    };

    const handleItemChange = (index, field, value) => {
        const updatedItems = [...loanItems];
        updatedItems[index] = { ...updatedItems[index], [field]: value };
        setLoanItems(updatedItems);
    };

    const addItemRow = () => {
        setLoanItems([...loanItems, { purpose: '', bank_details: '', balance_amount: '', interest_rate: '', repayment_method: '', monthly_installment: '' }]);
    };

    const removeItemRow = (index) => {
        if (loanItems.length <= 1) return;
        setLoanItems(loanItems.filter((_, i) => i !== index));
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!diksharthiId) {
            alert("Diksharthi ID is missing");
            return;
        }

        setLoading(true);
        try {
            await api.post('/loan', {
                ...summary,
                diksharthi_id: diksharthiId,
                loan_items: loanItems
            });
            if (onSaveSuccess) onSaveSuccess();
            else alert("Loan details saved successfully!");
        } catch (error) {
            alert(error.response?.data?.message || "Failed to save loan details");
        } finally {
            setLoading(false);
        }
    };

    return (
        <form onSubmit={handleSubmit} className="animate-slide-up">
            <div className="border-0 mb-5 overflow-hidden">
                <div className="col-md-12 text-start">
                    <h5 className="fw-bold mb-3 d-flex align-items-center" style={{ color: 'var(--primary-color)' }}>
                        <i className="bi bi-currency-exchange me-2"></i> Current Loan Details
                    </h5>
                </div>
                <div className="p-4">
                    <div className="row g-4">
                        <div className="col-md-6 text-start">
                            <label className="form-label fw-semibold">Loan Details:</label>
                            <textarea
                                name="past_loan_details"
                                className="form-control"
                                rows="2"
                                value={summary.past_loan_details}
                                onChange={handleSummaryChange}
                                placeholder="Enter past loan details"
                            ></textarea>
                        </div>
                        <div className="col-md-6 text-start">
                            <label className="form-label fw-semibold">Loan Amount:</label>
                            <input
                                type="number"
                                name="past_loan_amount"
                                className="form-control"
                                value={summary.past_loan_amount}
                                onChange={handleSummaryChange}
                                placeholder="Enter loan amount"
                            />
                        </div>
                        <div className="col-md-12 text-start">
                            <label className="form-label fw-semibold d-block">Is the loan taken for House / Business / Office?</label>
                            <div className="d-flex flex-wrap gap-4 mt-2">
                                {['House', 'Business', 'Office'].map(cat => (
                                    <div className="form-check" key={cat}>
                                        <input
                                            className="form-check-input"
                                            type="radio"
                                            name="loan_category"
                                            id={`cat-${cat}`}
                                            value={cat}
                                            checked={summary.loan_category === cat}
                                            onChange={handleSummaryChange}
                                        />
                                        <label className="form-check-label fw-semibold" htmlFor={`cat-${cat}`}>{cat}</label>
                                    </div>
                                ))}
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            <div className="table-responsive mb-4">
                <table className="table table-bordered align-middle text-center custom-loan-table">
                    <thead className="bg-theme-light text-theme-main">
                        <tr>
                            <th style={{ minWidth: '150px' }}>Purpose</th>
                            <th style={{ minWidth: '180px' }}>Bank / Financial Institution Details</th>
                            <th style={{ minWidth: '130px' }}>Balance Amount</th>
                            <th style={{ minWidth: '100px' }}>Interest Rate (%)</th>
                            <th style={{ minWidth: '150px' }}>How is it Repaid?</th>
                            <th style={{ minWidth: '130px' }}>Monthly Installment</th>
                            <th style={{ width: '50px' }}></th>
                        </tr>
                    </thead>
                    <tbody>
                        {loanItems.map((item, index) => (
                            <tr key={index}>
                                <td><textarea className="form-control border-0 bg-transparent" value={item.purpose} onChange={(e) => handleItemChange(index, 'purpose', e.target.value)} rows="2" /></td>
                                <td><textarea className="form-control border-0 bg-transparent" value={item.bank_details} onChange={(e) => handleItemChange(index, 'bank_details', e.target.value)} rows="2" /></td>
                                <td><input type="number" className="form-control border-0 bg-transparent" value={item.balance_amount} onChange={(e) => handleItemChange(index, 'balance_amount', e.target.value)} /></td>
                                <td><input type="number" step="0.01" className="form-control border-0 bg-transparent" value={item.interest_rate} onChange={(e) => handleItemChange(index, 'interest_rate', e.target.value)} /></td>
                                <td><textarea className="form-control border-0 bg-transparent" value={item.repayment_method} onChange={(e) => handleItemChange(index, 'repayment_method', e.target.value)} rows="2" /></td>
                                <td><input type="number" className="form-control border-0 bg-transparent" value={item.monthly_installment} onChange={(e) => handleItemChange(index, 'monthly_installment', e.target.value)} /></td>
                                <td>
                                    {loanItems.length > 1 && (
                                        <button type="button" className="btn btn-link text-danger p-0" onClick={() => removeItemRow(index)}>
                                            <i className="bi bi-trash fs-5"></i>
                                        </button>
                                    )}
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
                <div className="text-start">
                    <button type="button" className="btn btn-sm btn-theme px-3" onClick={addItemRow}>
                        <i className="bi bi-plus-lg me-1"></i> Add Row
                    </button>
                </div>
            </div>

            <div className="col-md-12 text-start mt-5">
                <label className="form-label fw-semibold">Support Required:</label>
                <textarea
                    name="support_required"
                    className="form-control"
                    rows="3"
                    value={summary.support_required}
                    onChange={handleSummaryChange}
                    placeholder="Enter support required details"
                ></textarea>
            </div>

            <div className="d-flex justify-content-end gap-3 mt-5 pt-4 border-top">
                <button type="submit" className="btn px-5 py-2 fw-bold text-white shadow-sm" style={{ backgroundColor: 'var(--primary-color)' }} disabled={loading}>
                    {loading ? (
                        <><span className="spinner-border spinner-border-sm me-2"></span> Saving...</>
                    ) : (
                        'Save Loan Details'
                    )}
                </button>
            </div>

            <style>{`
                .bg-theme-very-light { background-color: rgba(66, 133, 244, 0.05); }
                .bg-theme-main { background-color: var(--primary-color); }
                .bg-theme-light { background-color: rgba(66, 133, 244, 0.1); }
                .text-theme-main { color: var(--primary-color); }
                .btn-theme {
                    background-color: var(--primary-color);
                    color: white;
                }
                .btn-theme:hover {
                    background-color: var(--primary-hover);
                    color: white;
                }
                .custom-loan-table thead th {
                    text-transform: none;
                    font-size: 0.9rem;
                    vertical-align: middle;
                    background-color: var(--primary-light) !important;
                    color: var(--primary-color) !important;
                }
                .form-control:focus {
                    box-shadow: none;
                    border-color: var(--primary-color);
                    background-color: white !important;
                }
            `}</style>
        </form>
    );
};

export default LoanDetailsForm;
