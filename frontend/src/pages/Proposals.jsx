import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { proposalAPI, vendorAPI, rfpAPI } from '../services/api';

function Proposals() {
    const { rfpId } = useParams();
    const navigate = useNavigate();
    const [proposals, setProposals] = useState([]);
    const [comparison, setComparison] = useState(null);
    const [vendors, setVendors] = useState([]);
    const [rfp, setRfp] = useState(null);
    const [loading, setLoading] = useState(true);
    const [showParseForm, setShowParseForm] = useState(false);
    const [parseFormData, setParseFormData] = useState({
        emailBody: '',
        vendorId: '',
    });

    const [parsing, setParsing] = useState(false);

    useEffect(() => {
        loadData();
    }, [rfpId]);

    const loadData = async () => {
        try {
            const [proposalsRes, vendorsRes, rfpRes] = await Promise.all([
                proposalAPI.getByRFP(rfpId),
                vendorAPI.getAll(),
                rfpAPI.getOne(rfpId),
            ]);
            setProposals(proposalsRes.data);
            setVendors(vendorsRes.data);
            setRfp(rfpRes.data);

            // Load comparison if there are proposals
            if (proposalsRes.data.length > 0) {
                const comparisonRes = await proposalAPI.compare(rfpId);
                setComparison(comparisonRes.data.comparison);
            }
        } catch (error) {
            console.error('Failed to load proposals:', error);
        } finally {
            setLoading(false);
        }
    };

    const handleParseProposal = async (e) => {
        e.preventDefault();
        setParsing(true);
        try {
            await proposalAPI.parseAndCreate({
                emailBody: parseFormData.emailBody,
                rfpId,
                vendorId: parseFormData.vendorId,
            });
            setParseFormData({ emailBody: '', vendorId: '' });
            setShowParseForm(false);
            loadData();
        } catch (error) {
            console.error('Failed to parse proposal:', error);
            const errorMessage = error.response?.data?.message || 'Failed to parse proposal. Please try again.';
            alert(errorMessage);
        } finally {
            setParsing(false);
        }
    };

    if (loading) {
        return (
            <div className="flex-center" style={{ minHeight: '400px' }}>
                <div className="spinner"></div>
            </div>
        );
    }

    return (
        <div className="fade-in">
            <button className="btn btn-secondary mb-lg" onClick={() => navigate(`/rfp/${rfpId}`)}>
                ← Back to RFP
            </button>

            <div className="flex-between mb-lg">
                <h1>Proposals for: {rfp?.title}</h1>
                <button className="btn btn-primary" onClick={() => setShowParseForm(!showParseForm)}>
                    {showParseForm ? 'Cancel' : '+ Paste Vendor Response'}
                </button>
            </div>

            {/* Parse Form */}
            {showParseForm && (
                <div className="card mb-lg">
                    <div className="card-header">
                        <h2 className="card-title">Parse Vendor Email Response</h2>
                        <p className="text-sm text-muted" style={{ marginTop: '0.5rem' }}>
                            Paste the vendor's email response and AI will extract pricing, terms, and other details
                        </p>
                    </div>
                    <form onSubmit={handleParseProposal}>
                        <div className="form-group">
                            <label className="form-label">Select Vendor *</label>
                            <select
                                className="form-select"
                                required
                                value={parseFormData.vendorId}
                                onChange={(e) => setParseFormData({ ...parseFormData, vendorId: e.target.value })}
                            >
                                <option value="">Choose vendor...</option>
                                {vendors.map((v) => (
                                    <option key={v.id} value={v.id}>
                                        {v.name}
                                    </option>
                                ))}
                            </select>
                        </div>
                        <div className="form-group">
                            <label className="form-label">Email Body *</label>
                            <textarea
                                className="form-textarea"
                                required
                                value={parseFormData.emailBody}
                                onChange={(e) => setParseFormData({ ...parseFormData, emailBody: e.target.value })}
                                placeholder="Paste the vendor's email response here..."
                                style={{ minHeight: '200px' }}
                            />
                        </div>
                        <button type="submit" className="btn btn-success" disabled={parsing}>
                            {parsing ? (
                                <>
                                    <span className="spinner-small" style={{ marginRight: '0.5rem' }}></span>
                                    Parsing with AI...
                                </>
                            ) : 'Parse with AI'}
                        </button>
                    </form>
                </div>
            )}

            {/* AI Comparison */}
            {comparison && (
                <div className="card mb-lg" style={{ background: 'linear-gradient(135deg, rgba(102, 126, 234, 0.1), rgba(118, 75, 162, 0.1))' }}>
                    <div className="card-header">
                        <h2 className="card-title">🤖 AI Recommendation</h2>
                    </div>
                    <div style={{ marginBottom: '1rem' }}>
                        <h4 style={{ marginBottom: '0.5rem' }}>Recommendation:</h4>
                        <p>{comparison.recommendation}</p>
                    </div>
                    <div style={{ marginBottom: '1rem' }}>
                        <h4 style={{ marginBottom: '0.5rem' }}>Comparison Summary:</h4>
                        <p>{comparison.comparisonSummary}</p>
                    </div>
                    {comparison.pros && comparison.pros.length > 0 && (
                        <div style={{ marginBottom: '1rem' }}>
                            <h4 style={{ marginBottom: '0.5rem' }}>Pros:</h4>
                            <ul style={{ paddingLeft: '1.5rem' }}>
                                {comparison.pros.map((pro, idx) => (
                                    <li key={idx}>{pro}</li>
                                ))}
                            </ul>
                        </div>
                    )}
                    {comparison.cons && comparison.cons.length > 0 && (
                        <div>
                            <h4 style={{ marginBottom: '0.5rem' }}>Cons:</h4>
                            <ul style={{ paddingLeft: '1.5rem' }}>
                                {comparison.cons.map((con, idx) => (
                                    <li key={idx}>{con}</li>
                                ))}
                            </ul>
                        </div>
                    )}
                </div>
            )}

            {/* Proposals List */}
            {proposals.length === 0 ? (
                <div className="card text-center text-muted" style={{ padding: '3rem 0' }}>
                    <p>No proposals yet. Paste vendor responses to get started!</p>
                </div>
            ) : (
                <div className="grid grid-2">
                    {proposals.map((proposal) => (
                        <div key={proposal.id} className="card">
                            <div className="flex-between mb-lg">
                                <h3>{proposal.vendor?.name || 'Unknown Vendor'}</h3>
                                <div style={{ textAlign: 'right' }}>
                                    <div style={{ fontSize: '2rem', fontWeight: 'bold', color: 'var(--primary)' }}>
                                        {proposal.aiScore || 0}
                                    </div>
                                    <div className="text-sm text-muted">AI Score</div>
                                </div>
                            </div>

                            {proposal.parsedData?.pricing && (
                                <div style={{ marginBottom: '1rem' }}>
                                    <label className="form-label">Total Price</label>
                                    <p style={{ fontSize: '1.5rem', fontWeight: '600' }}>
                                        ${Number(proposal.parsedData.pricing.totalPrice || 0).toLocaleString()}
                                    </p>
                                </div>
                            )}

                            <div style={{ marginBottom: '1rem' }}>
                                <label className="form-label">AI Analysis</label>
                                <p className="text-sm">{proposal.aiAnalysis || 'No analysis available'}</p>
                            </div>

                            <div style={{ marginBottom: '1rem' }}>
                                <label className="form-label">Delivery Timeline</label>
                                <p className="text-sm">{proposal.parsedData?.deliveryTimeline || 'Not specified'}</p>
                            </div>

                            <div>
                                <label className="form-label">Payment Terms</label>
                                <p className="text-sm">{proposal.parsedData?.paymentTerms || 'Not specified'}</p>
                            </div>
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
}

export default Proposals;
