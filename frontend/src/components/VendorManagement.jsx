import React, { useState, useEffect } from 'react';
import { createVendor, getAllVendors, deleteVendor } from '../services/api';

const VendorManagement = () => {
  const [vendors, setVendors] = useState([]);
  const [showForm, setShowForm] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    contactPerson: '',
    phone: '',
    address: '',
    notes: ''
  });

  useEffect(() => {
    loadVendors();
  }, []);

  const loadVendors = async () => {
    try {
      const response = await getAllVendors();
      setVendors(response.data.vendors);
    } catch (err) {
      console.error('Error loading vendors:', err);
    }
  };

  const handleInputChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.name || !formData.email) {
      setError('Name and email are required');
      return;
    }

    setLoading(true);
    setError('');
    setSuccess('');

    try {
      await createVendor(formData);
      setSuccess('Vendor added successfully!');
      setFormData({
        name: '',
        email: '',
        contactPerson: '',
        phone: '',
        address: '',
        notes: ''
      });
      setShowForm(false);
      loadVendors();
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to create vendor');
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to delete this vendor?')) {
      return;
    }

    try {
      await deleteVendor(id);
      setSuccess('Vendor deleted successfully!');
      loadVendors();
    } catch (err) {
      setError('Failed to delete vendor');
    }
  };

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
        <h2>Vendor Management</h2>
        <button 
          className="btn btn-primary"
          onClick={() => setShowForm(!showForm)}
        >
          {showForm ? '❌ Cancel' : '➕ Add Vendor'}
        </button>
      </div>

      {error && <div className="error-message">{error}</div>}
      {success && <div className="success-message">{success}</div>}

      {showForm && (
        <div className="card" style={{ marginBottom: '30px' }}>
          <h3 style={{ marginBottom: '20px' }}>Add New Vendor</h3>
          <form onSubmit={handleSubmit}>
            <div className="form-group">
              <label className="form-label">Vendor Name *</label>
              <input
                type="text"
                name="name"
                className="form-input"
                value={formData.name}
                onChange={handleInputChange}
                placeholder="Acme Corp"
                required
              />
            </div>

            <div className="form-group">
              <label className="form-label">Email *</label>
              <input
                type="email"
                name="email"
                className="form-input"
                value={formData.email}
                onChange={handleInputChange}
                placeholder="vendor@example.com"
                required
              />
            </div>

            <div className="form-group">
              <label className="form-label">Contact Person</label>
              <input
                type="text"
                name="contactPerson"
                className="form-input"
                value={formData.contactPerson}
                onChange={handleInputChange}
                placeholder="John Doe"
              />
            </div>

            <div className="form-group">
              <label className="form-label">Phone</label>
              <input
                type="tel"
                name="phone"
                className="form-input"
                value={formData.phone}
                onChange={handleInputChange}
                placeholder="+1 234 567 8900"
              />
            </div>

            <div className="form-group">
              <label className="form-label">Address</label>
              <textarea
                name="address"
                className="form-textarea"
                value={formData.address}
                onChange={handleInputChange}
                placeholder="123 Business St, City, State, ZIP"
                rows="3"
              />
            </div>

            <div className="form-group">
              <label className="form-label">Notes</label>
              <textarea
                name="notes"
                className="form-textarea"
                value={formData.notes}
                onChange={handleInputChange}
                placeholder="Any additional information about this vendor..."
                rows="3"
              />
            </div>

            <button type="submit" className="btn btn-success" disabled={loading}>
              {loading ? 'Adding...' : '✓ Add Vendor'}
            </button>
          </form>
        </div>
      )}

      <div className="vendor-grid">
        {vendors.length === 0 ? (
          <div className="card">
            <p style={{ textAlign: 'center', color: '#999' }}>
              No vendors added yet. Add your first vendor!
            </p>
          </div>
        ) : (
          vendors.map((vendor) => (
            <div key={vendor.id} className="vendor-item">
              <div className="vendor-name">{vendor.name}</div>
              <div className="vendor-info">
                <div>📧 {vendor.email}</div>
                {vendor.contact_person && <div>👤 {vendor.contact_person}</div>}
                {vendor.phone && <div>📞 {vendor.phone}</div>}
                {vendor.address && <div>📍 {vendor.address}</div>}
              </div>
              <div className="vendor-actions">
                <button
                  className="btn btn-danger btn-small"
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
};

export default VendorManagement;
