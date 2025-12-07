import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { rfpAPI } from '../services/api';

function CreateRFP() {
    const [description, setDescription] = useState('');
    const [loading, setLoading] = useState(false);
    const [generatedRFP, setGeneratedRFP] = useState(null);
    const navigate = useNavigate();

    const examplePrompt = `I need to procure laptops and monitors for our new office. Budget is $50,000 total. Need delivery within 30 days. We need 20 laptops with 16GB RAM and 15 monitors 27-inch. Payment terms should be net 30, and we need at least 1 year warranty.`;

    const handleGenerate = async () => {
        if (!description.trim()) {
            alert('Please enter a description');
            return;
        }

        setLoading(true);
        try {
            const response = await rfpAPI.create({
                naturalLanguageDescription: description,
            });
            setGeneratedRFP(response.data);
        } catch (error) {
            console.error('Failed to create RFP:', error);
            alert('Failed to generate RFP. Please try again.');
        } finally {
            setLoading(false);
        }
    };

    const handleSave = () => {
        if (generatedRFP) {
            navigate(`/rfp/${generatedRFP.id}`);
        }
    };

    return (
        <div className="fade-in">
            <h1 style={{ marginBottom: '2rem' }}>Create New RFP</h1>

            <div className="grid grid-2" style={{ alignItems: 'start' }}>
                {/* Input Section */}
                <div className="card">
                    <div className="card-header">
                        <h2 className="card-title">Describe Your Procurement Need</h2>
                        <p className="text-muted text-sm" style={{ marginTop: '0.5rem' }}>
                            Use natural language to describe what you want to buy, and AI will structure it into a professional RFP.
                        </p>
                    </div>

                    <div className="form-group">
                        <label className="form-label">What do you need?</label>
                        <textarea
                            className="form-textarea"
                            placeholder={examplePrompt}
                            value={description}
                            onChange={(e) => setDescription(e.target.value)}
                            style={{ minHeight: '200px' }}
                        />
                        <p className="text-sm text-muted" style={{ marginTop: '0.5rem' }}>
                            Tip: Include budget, timeline, quantities, specifications, payment terms, and warranty requirements.
                        </p>
                    </div>

                    <button
                        className="btn btn-primary"
                        onClick={handleGenerate}
                        disabled={loading || !description.trim()}
                        style={{ width: '100%' }}
                    >
                        {loading ? 'Generating with AI...' : '✨ Generate RFP with AI'}
                    </button>
                </div>

                {/* Generated RFP Preview */}
                <div className="card">
                    <div className="card-header">
                        <h2 className="card-title">Generated RFP</h2>
                    </div>

                    {loading && (
                        <div className="flex-center" style={{ minHeight: '300px' }}>
                            <div>
                                <div className="spinner"></div>
                                <p className="text-center text-muted" style={{ marginTop: '1rem' }}>
                                    AI is structuring your RFP...
                                </p>
                            </div>
                        </div>
                    )}

                    {!loading && !generatedRFP && (
                        <div className="text-center text-muted" style={{ padding: '3rem 0' }}>
                            <p>Your generated RFP will appear here</p>
                        </div>
                    )}

                    {!loading && generatedRFP && (
                        <div>
                            <div style={{ marginBottom: '1.5rem' }}>
                                <label className="form-label">Title</label>
                                <div style={{ padding: '0.75rem', background: 'var(--bg-tertiary)', borderRadius: 'var(--radius-md)' }}>
                                    {generatedRFP.title}
                                </div>
                            </div>

                            <div style={{ marginBottom: '1.5rem' }}>
                                <label className="form-label">Description</label>
                                <div style={{ padding: '0.75rem', background: 'var(--bg-tertiary)', borderRadius: 'var(--radius-md)' }}>
                                    {generatedRFP.description}
                                </div>
                            </div>

                            <div className="grid grid-2" style={{ marginBottom: '1.5rem' }}>
                                <div>
                                    <label className="form-label">Budget</label>
                                    <div style={{ padding: '0.75rem', background: 'var(--bg-tertiary)', borderRadius: 'var(--radius-md)' }}>
                                        ${Number(generatedRFP.budget || 0).toLocaleString()}
                                    </div>
                                </div>
                                <div>
                                    <label className="form-label">Timeline</label>
                                    <div style={{ padding: '0.75rem', background: 'var(--bg-tertiary)', borderRadius: 'var(--radius-md)' }}>
                                        {generatedRFP.deliveryTimeline || 'N/A'}
                                    </div>
                                </div>
                            </div>

                            {/* <div style={{ marginBottom: '1.5rem' }}>
                                <label className="form-label">Requirements</label>
                                <div style={{ padding: '0.75rem', background: 'var(--bg-tertiary)', borderRadius: 'var(--radius-md)' }}>
                                    <pre style={{ whiteSpace: 'pre-wrap', fontFamily: 'inherit', fontSize: '0.875rem' }}>
                                        {JSON.stringify(generatedRFP.requirements, null, 2)}
                                    </pre>
                                </div>
                            </div> */}

                            <button
                                className="btn btn-success"
                                onClick={handleSave}
                                style={{ width: '100%' }}
                            >
                                Save & Continue to Send RFP
                            </button>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}

export default CreateRFP;
