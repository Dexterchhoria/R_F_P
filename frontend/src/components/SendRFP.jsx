import React, { useState, useEffect } from 'react';
import { getAllRFPs, getAllVendors, sendRFPToVendors, checkVendorResponses } from '../services/api';

const SendRFP = () => {
  const [rfps, setRfps] = useState([]);
  const [vendors, setVendors] = useState([]);
  const [selectedRFP, setSelectedRFP] = useState('');
  const [selectedVendors, setSelectedVendors] = useState([]);
  const [loading, setLoading] = useState(false);
  const [checking, setChecking] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      const [rfpsRes, vendorsRes] = await Promise.all([
        getAllRFPs(),
        getAllVendors()
      ]);
      setRfps(rfpsRes.data.rfps);
      setVendors(vendorsRes.data.vendors);
    } catch (err) {
      setError('Failed to load data');
    }
  };

  const handleVendorToggle = (vendorId) => {
    setSelectedVendors((prev) =>
      prev.includes(vendorId)
        ? prev.filter((id) => id !== vendorId)
        : [...prev, vendorId]
    );
  };

  const handleSend = async () => {
    if (!selectedRFP) {
      setError('Please select an RFP');
      return;
    }
    if (selectedVendors.length === 0) {
      setError('Please select at least one vendor');
      return;
    }

    setLoading(true);
    setError('');
    setSuccess('');

    try {
      const response = await sendRFPToVendors(selectedRFP, selectedVendors);
      const successCount = response.data.results.filter((r) => r.success).length;
      setSuccess(`Successfully sent RFP to ${successCount} vendor(s)!`);
      setSelectedRFP('');
      setSelectedVendors([]);
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to send RFP');
    } finally {
      setLoading(false);
    }
  };

  const handleCheckResponses = async () => {
    setChecking(true);
    setError('');
    setSuccess('');

    try {
      const response = await checkVendorResponses();
      setSuccess(response.data.message);
    } catch (err) {
      setError('Failed to check responses');
    } finally {
      setChecking(false);
    }
  };

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
        <h2>Send RFP to Vendors</h2>
        <button 
          className="btn btn-secondary"
          onClick={handleCheckResponses}
          disabled={checking}
        >
          {checking ? '📬 Checking...' : '📬 Check for Responses'}
        </button>
      </div>

      {error && <div className="error-message">{error}</div>}
      {success && <div className="success-message">{success}</div>}

      <div className="card">
        <div className="form-group">
          <label className="form-label">Select RFP to Send</label>
          <select
            className="form-select"
            value={selectedRFP}
            onChange={(e) => setSelectedRFP(e.target.value)}
          >
            <option value="">-- Choose an RFP --</option>
            {rfps.map((rfp) => (
              <option key={rfp.id} value={rfp.id}>
                {rfp.title} ({rfp.status})
              </option>
            ))}
          </select>
        </div>

        {selectedRFP && (
          <div style={{ marginTop: '20px' }}>
            {(() => {
              const rfp = rfps.find((r) => r.id === selectedRFP);
              return rfp ? (
                <div style={{ background: '#f9f9f9', padding: '15px', borderRadius: '6px' }}>
                  <h4 style={{ marginBottom: '10px' }}>RFP Details:</h4>
                  <p><strong>Description:</strong> {rfp.description}</p>
                  {rfp.budget && <p><strong>Budget:</strong> ${Number(rfp.budget).toLocaleString()}</p>}
                  {rfp.delivery_deadline && (
                    <p><strong>Deadline:</strong> {new Date(rfp.delivery_deadline).toLocaleDateString()}</p>
                  )}
                </div>
              ) : null;
            })()}
          </div>
        )}

        <div style={{ marginTop: '30px' }}>
          <label className="form-label">Select Vendors to Send To</label>
          {vendors.length === 0 ? (
            <p style={{ color: '#999' }}>No vendors available. Add vendors first!</p>
          ) : (
            <div style={{ maxHeight: '300px', overflowY: 'auto' }}>
              {vendors.map((vendor) => (
                <div key={vendor.id} className="checkbox-item">
                  <input
                    type="checkbox"
                    id={`vendor-${vendor.id}`}
                    checked={selectedVendors.includes(vendor.id)}
                    onChange={() => handleVendorToggle(vendor.id)}
                  />
                  <label htmlFor={`vendor-${vendor.id}`} style={{ cursor: 'pointer', flex: 1 }}>
                    <strong>{vendor.name}</strong> - {vendor.email}
                  </label>
                </div>
              ))}
            </div>
          )}
        </div>

        <div style={{ marginTop: '30px' }}>
          <button
            className="btn btn-primary"
            onClick={handleSend}
            disabled={loading || !selectedRFP || selectedVendors.length === 0}
          >
            {loading ? '📤 Sending...' : `📤 Send to ${selectedVendors.length} Vendor(s)`}
          </button>
        </div>
      </div>
    </div>
  );
};

export default SendRFP;
