import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { rfpAPI, vendorAPI } from '../services/api';

function RFPDetail() {
    const { id } = useParams();
    const navigate = useNavigate();
    const [rfp, setRfp] = useState(null);
    const [vendors, setVendors] = useState([]);
    const [selectedVendors, setSelectedVendors] = useState([]);
    const [loading, setLoading] = useState(true);
    const [sending, setSending] = useState(false);

    useEffect(() => {
        loadData();
    }, [id]);

    const loadData = async () => {
        try {
            const [rfpResponse, vendorsResponse] = await Promise.all([
                rfpAPI.getOne(id),
                vendorAPI.getAll(),
            ]);
            setRfp(rfpResponse.data);
            setVendors(vendorsResponse.data);

            // Pre-select already selected vendors
            if (rfpResponse.data.selectedVendors) {
                setSelectedVendors(rfpResponse.data.selectedVendors.map((v) => v.id));
            }
        } catch (error) {
            console.error('Failed to load data:', error);
        } finally {
            setLoading(false);
        }
    };

    const handleVendorToggle = (vendorId) => {
        setSelectedVendors((prev) =>
            prev.includes(vendorId)
                ? prev.filter((id) => id !== vendorId)
                : [...prev, vendorId]
        );
    };

    const handleSendRFP = async () => {
        if (selectedVendors.length === 0) {
            alert('Please select at least one vendor');
            return;
        }

        setSending(true);
        try {
            await rfpAPI.sendToVendors(id, selectedVendors);
            alert('RFP sent successfully to selected vendors!');
            loadData();
        } catch (error) {
            console.error('Failed to send RFP:', error);
            alert('Failed to send RFP. Please try again.');
        } finally {
            setSending(false);
        }
    };

    if (loading) {
        return (
            <div className="flex-center" style={{ minHeight: '400px' }}>
                <div className="spinner"></div>
            </div>
        );
    }

    if (!rfp) {
        return <div className="text-center">RFP not found</div>;
    }

    return (
        <div className="fade-in">
            <button className="btn btn-secondary mb-lg" onClick={() => navigate('/')}>
                ← Back to Dashboard
            </button>

            <div className="grid grid-2" style={{ alignItems: 'start' }}>
                {/* RFP Details */}
                <div>
                    <div className="card mb-lg">
                        <div className="card-header">
                            <div className="flex-between">
                                <h1 className="card-title">{rfp.title}</h1>
                                <span className={`badge badge-${rfp.status === 'sent' ? 'success' : 'secondary'}`}>
                                    {rfp.status}
                                </span>
                            </div>
                        </div>

                        <div style={{ marginBottom: '1.5rem' }}>
                            <label className="form-label">Description</label>
                            <p>{rfp.description}</p>
                        </div>

                        <div className="grid grid-2" style={{ marginBottom: '1.5rem' }}>
                            <div>
                                <label className="form-label">Budget</label>
                                <p>${Number(rfp.budget || 0).toLocaleString()}</p>
                            </div>
                            <div>
                                <label className="form-label">Delivery Timeline</label>
                                <p>{rfp.deliveryTimeline || 'N/A'}</p>
                            </div>
                        </div>

                        {/* <div>
                            <label className="form-label">Requirements</label>
                            <div style={{ background: 'var(--bg-tertiary)', padding: '1rem', borderRadius: 'var(--radius-md)' }}>
                                <pre style={{ whiteSpace: 'pre-wrap', fontFamily: 'inherit', fontSize: '0.875rem' }}>
                                    {JSON.stringify(rfp.requirements, null, 2)}
                                </pre>
                            </div>
                        </div> */}
                    </div>

                    {/* Proposals Link */}
                    {/* Proposals Link */}
                    <button
                        className="btn btn-primary"
                        style={{ width: '100%' }}
                        onClick={() => navigate(`/proposals/${id}`)}
                    >
                        {rfp.proposals && rfp.proposals.length > 0
                            ? `View Proposals (${rfp.proposals.length})`
                            : 'View / Add Proposals'}
                    </button>
                </div>

                {/* Vendor Selection */}
                <div className="card">
                    <div className="card-header">
                        <h2 className="card-title">Select Vendors to Send RFP</h2>
                        <p className="text-sm text-muted" style={{ marginTop: '0.5rem' }}>
                            Choose which vendors should receive this RFP
                        </p>
                    </div>

                    <div style={{ marginBottom: '1.5rem', maxHeight: '400px', overflowY: 'auto' }}>
                        {vendors.length === 0 ? (
                            <div className="text-center text-muted" style={{ padding: '2rem 0' }}>
                                <p>No vendors available.</p>
                                <button className="btn btn-secondary" onClick={() => navigate('/vendors')} style={{ marginTop: '1rem' }}>
                                    Add Vendors
                                </button>
                            </div>
                        ) : (
                            vendors.map((vendor) => (
                                <div
                                    key={vendor.id}
                                    style={{
                                        padding: '1rem',
                                        background: selectedVendors.includes(vendor.id) ? 'rgba(102, 126, 234, 0.1)' : 'var(--bg-tertiary)',
                                        border: selectedVendors.includes(vendor.id) ? '2px solid var(--primary)' : '2px solid transparent',
                                        borderRadius: 'var(--radius-md)',
                                        marginBottom: '0.75rem',
                                        cursor: 'pointer',
                                        transition: 'all 0.2s ease',
                                    }}
                                    onClick={() => handleVendorToggle(vendor.id)}
                                >
                                    <div className="flex-between">
                                        <div>
                                            <h4>{vendor.name}</h4>
                                            <p className="text-sm text-muted">{vendor.email}</p>
                                        </div>
                                        <input
                                            type="checkbox"
                                            checked={selectedVendors.includes(vendor.id)}
                                            onChange={() => { }}
                                            style={{ width: '20px', height: '20px', cursor: 'pointer' }}
                                        />
                                    </div>
                                </div>
                            ))
                        )}
                    </div>

                    <button
                        className="btn btn-success"
                        style={{ width: '100%' }}
                        onClick={handleSendRFP}
                        disabled={sending || selectedVendors.length === 0}
                    >
                        {sending ? 'Sending...' : `Send RFP to ${selectedVendors.length} Vendor(s)`}
                    </button>
                </div>
            </div>
        </div>
    );
}

export default RFPDetail;
