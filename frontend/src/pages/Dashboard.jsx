import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { rfpAPI } from '../services/api';

function Dashboard() {
    const [rfps, setRfps] = useState([]);
    const [loading, setLoading] = useState(true);
    const [stats, setStats] = useState({
        total: 0,
        sent: 0,
        draft: 0,
        proposals: 0,
    });

    useEffect(() => {
        loadRFPs();
    }, []);

    const loadRFPs = async () => {
        try {
            const response = await rfpAPI.getAll();
            const data = response.data;
            setRfps(data);

            // Calculate stats
            const sent = data.filter((r) => r.status === 'sent').length;
            const draft = data.filter((r) => r.status === 'draft').length;
            const totalProposals = data.reduce((sum, r) => sum + (r.proposals?.length || 0), 0);

            setStats({
                total: data.length,
                sent,
                draft,
                proposals: totalProposals,
            });
        } catch (error) {
            console.error('Failed to load RFPs:', error);
        } finally {
            setLoading(false);
        }
    };

    const getStatusBadge = (status) => {
        const badgeClasses = {
            draft: 'badge badge-secondary',
            sent: 'badge badge-info',
            in_review: 'badge badge-warning',
            awarded: 'badge badge-success',
        };
        return <span className={badgeClasses[status] || 'badge'}>{status}</span>;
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
            <div className="flex-between mb-lg">
                <h1>Dashboard</h1>
                <Link to="/create-rfp" className="btn btn-primary">
                    + Create New RFP
                </Link>
            </div>

            {/* Stats Cards */}
            <div className="grid grid-3 mb-lg">
                <div className="card">
                    <h3 style={{ fontSize: '2rem', marginBottom: '0.5rem' }}>{stats.total}</h3>
                    <p className="text-muted">Total RFPs</p>
                </div>
                <div className="card">
                    <h3 style={{ fontSize: '2rem', marginBottom: '0.5rem' }}>{stats.sent}</h3>
                    <p className="text-muted">Sent to Vendors</p>
                </div>
                <div className="card">
                    <h3 style={{ fontSize: '2rem', marginBottom: '0.5rem' }}>{stats.proposals}</h3>
                    <p className="text-muted">Proposals Received</p>
                </div>
            </div>

            {/* RFP List */}
            <div className="card">
                <div className="card-header">
                    <h2 className="card-title">Recent RFPs</h2>
                </div>

                {rfps.length === 0 ? (
                    <div className="text-center text-muted" style={{ padding: '3rem 0' }}>
                        <p>No RFPs yet. Create your first RFP to get started!</p>
                        <Link to="/create-rfp" className="btn btn-primary" style={{ marginTop: '1rem' }}>
                            Create RFP
                        </Link>
                    </div>
                ) : (
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                        {rfps.map((rfp) => (
                            <div
                                key={rfp.id}
                                className="card"
                                style={{ padding: '1.5rem', cursor: 'pointer' }}
                                onClick={() => (window.location.href = `/rfp/${rfp.id}`)}
                            >
                                <div className="flex-between">
                                    <div>
                                        <h3 style={{ marginBottom: '0.5rem' }}>{rfp.title}</h3>
                                        <p className="text-muted text-sm">{rfp.description?.substring(0, 100)}...</p>
                                        <div style={{ marginTop: '0.75rem', display: 'flex', gap: '1rem' }}>
                                            <span className="text-sm text-muted">
                                                Budget: ${Number(rfp.budget || 0).toLocaleString()}
                                            </span>
                                            <span className="text-sm text-muted">
                                                Proposals: {rfp.proposals?.length || 0}
                                            </span>
                                        </div>
                                    </div>
                                    <div>
                                        {getStatusBadge(rfp.status)}
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </div>
        </div>
    );
}

export default Dashboard;
