import { useState, useEffect } from 'react';

import { vendorAPI } from '../services/api';

function Vendors() {
    const [vendors, setVendors] = useState([]);
    const [loading, setLoading] = useState(true);
    const [showForm, setShowForm] = useState(false);
    const [formData, setFormData] = useState({
        name: '',
        email: '',
        contactPerson: '',
        phone: '',
    });

    const [editingId, setEditingId] = useState(null);

    useEffect(() => {
        loadVendors();
    }, []);

    const loadVendors = async () => {
        try {
            const response = await vendorAPI.getAll();
            setVendors(response.data);
        } catch (error) {
            console.error('Failed to load vendors:', error);
        } finally {
            setLoading(false);
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        try {
            if (editingId) {
                await vendorAPI.update(editingId, formData);
                alert('Vendor updated successfully');
            } else {
                await vendorAPI.create(formData);
            }
            setFormData({ name: '', email: '', contactPerson: '', phone: '' });
            setShowForm(false);
            setEditingId(null);
            loadVendors();
        } catch (error) {
            console.error('Failed to save vendor:', error);
            alert('Failed to save vendor. Please check if email is unique.');
        }
    };

    const handleEdit = (vendor) => {
        setFormData({
            name: vendor.name,
            email: vendor.email,
            contactPerson: vendor.contactPerson || '',
            phone: vendor.phone || '',
        });
        setEditingId(vendor.id);
        setShowForm(true);
    };

    const handleDelete = async (id) => {
        if (window.confirm('Are you sure you want to delete this vendor?')) {
            try {
                await vendorAPI.delete(id);
                loadVendors();
            } catch (error) {
                console.error('Failed to delete vendor:', error);
            }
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
            <div className="flex-between mb-lg">
                <h1>Vendor Management</h1>
                <button
                    className="btn btn-primary"
                    onClick={() => {
                        setShowForm(!showForm);
                        if (!showForm) {
                            setFormData({ name: '', email: '', contactPerson: '', phone: '' });
                            setEditingId(null);
                        }
                    }}
                >
                    {showForm ? 'Cancel' : '+ Add Vendor'}
                </button>
            </div>

            {/* Add/Edit Vendor Form */}
            {showForm && (
                <div className="card mb-lg">
                    <div className="card-header">
                        <h2 className="card-title">{editingId ? 'Edit Vendor' : 'Add New Vendor'}</h2>
                    </div>
                    <form onSubmit={handleSubmit}>
                        <div className="grid grid-2">
                            <div className="form-group">
                                <label className="form-label">Company Name *</label>
                                <input
                                    type="text"
                                    className="form-input"
                                    required
                                    value={formData.name}
                                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                                />
                            </div>
                            <div className="form-group">
                                <label className="form-label">Email *</label>
                                <input
                                    type="email"
                                    className="form-input"
                                    required
                                    value={formData.email}
                                    onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                                />
                            </div>
                            <div className="form-group">
                                <label className="form-label">Contact Person</label>
                                <input
                                    type="text"
                                    className="form-input"
                                    value={formData.contactPerson}
                                    onChange={(e) => setFormData({ ...formData, contactPerson: e.target.value })}
                                />
                            </div>
                            <div className="form-group">
                                <label className="form-label">Phone</label>
                                <input
                                    type="tel"
                                    className="form-input"
                                    value={formData.phone}
                                    onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                                />
                            </div>
                        </div>
                        <button type="submit" className="btn btn-success">
                            {editingId ? 'Update Vendor' : 'Add Vendor'}
                        </button>
                    </form>
                </div>
            )}

            {/* Vendors List */}
            <div className="grid grid-3">
                {vendors.length === 0 ? (
                    <div className="text-center text-muted" style={{ gridColumn: '1 / -1', padding: '3rem 0' }}>
                        <p>No vendors yet. Add your first vendor to get started!</p>
                    </div>
                ) : (
                    vendors.map((vendor) => (
                        <div key={vendor.id} className="card">
                            <h3 style={{ marginBottom: '1rem' }}>{vendor.name}</h3>
                            <div style={{ marginBottom: '0.5rem', display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                                <div>
                                    <span className="text-sm text-muted">Email: </span>
                                    <span className="text-sm">{vendor.email}</span>
                                </div>
                                {vendor.contactPerson && (
                                    <div>
                                        <span className="text-sm text-muted">Contact: </span>
                                        <span className="text-sm">{vendor.contactPerson}</span>
                                    </div>
                                )}
                                {vendor.phone && (
                                    <div>
                                        <span className="text-sm text-muted">Phone: </span>
                                        <span className="text-sm">{vendor.phone}</span>
                                    </div>
                                )}
                            </div>
                            <div style={{ marginTop: '1rem', paddingTop: '1rem', borderTop: '1px solid var(--border)', display: 'flex', justifyContent: 'flex-end', gap: '0.5rem' }}>
                                <button
                                    className="btn btn-primary"
                                    style={{ padding: '0.25rem 0.75rem', fontSize: '0.875rem' }}
                                    onClick={() => handleEdit(vendor)}
                                >
                                    Edit
                                </button>
                                <button
                                    className="btn btn-danger"
                                    style={{ padding: '0.25rem 0.75rem', fontSize: '0.875rem' }}
                                    onClick={() => handleDelete(vendor.id)}
                                >
                                    Delete
                                </button>
                            </div>
                        </div>
                    ))
                )}
            </div>
        </div>
    );
}

export default Vendors;
