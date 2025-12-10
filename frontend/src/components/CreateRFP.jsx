import React, { useState, useEffect } from 'react';
import { createRFP, getAllRFPs } from '../services/api';

const CreateRFP = () => {
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [rfps, setRfps] = useState([]);

  useEffect(() => {
    loadRFPs();
  }, []);

  const loadRFPs = async () => {
    try {
      const response = await getAllRFPs();
      setRfps(response.data.rfps);
    } catch (err) {
      console.error('Error loading RFPs:', err);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!input.trim()) {
      setError('Please enter a procurement requirement');
      return;
    }

    setLoading(true);
    setError('');
    setSuccess('');

    try {
      const response = await createRFP(input);
      setSuccess('RFP created successfully! AI has structured your requirements.');
      setInput('');
      loadRFPs();
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to create RFP');
    } finally {
      setLoading(false);
    }
  };

  const exampleText = "I need to procure laptops and monitors for our new office. Budget is $50,000 total. Need delivery within 30 days. We need 20 laptops with 16GB RAM and 15 monitors 27-inch. Payment terms should be net 30, and we need at least 1 year warranty.";

  return (
    <div>
      <div className="card">
        <h2 style={{ marginBottom: '20px' }}>Create New RFP</h2>
        <p style={{ color: '#666', marginBottom: '20px' }}>
          Describe what you want to procure in natural language. Our AI will structure it into a proper RFP.
        </p>

        {error && <div className="error-message">{error}</div>}
        {success && <div className="success-message">{success}</div>}

        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label className="form-label">
              Procurement Requirements
              <button
                type="button"
                className="btn btn-small btn-secondary"
                style={{ marginLeft: '10px' }}
                onClick={() => setInput(exampleText)}
              >
                Use Example
              </button>
            </label>
            <textarea
              className="form-textarea"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Example: I need to procure laptops and monitors for our new office..."
              rows="6"
            />
          </div>

          <button type="submit" className="btn btn-primary" disabled={loading}>
            {loading ? '🤖 AI Processing...' : '✨ Create RFP with AI'}
          </button>
        </form>
      </div>

      <div style={{ marginTop: '40px' }}>
        <h2 style={{ marginBottom: '20px' }}>Your RFPs</h2>
        {rfps.length === 0 ? (
          <div className="card">
            <p style={{ textAlign: 'center', color: '#999' }}>
              No RFPs created yet. Create your first RFP above!
            </p>
          </div>
        ) : (
          <div className="rfp-list">
            {rfps.map((rfp) => (
              <div key={rfp.id} className="rfp-item">
                <div className="rfp-header">
                  <div>
                    <div className="rfp-title">{rfp.title}</div>
                    <div className="rfp-description">{rfp.description}</div>
                  </div>
                  <span className={`rfp-badge ${rfp.status}`}>{rfp.status}</span>
                </div>
                <div className="rfp-meta">
                  {rfp.budget && <span>💰 ${Number(rfp.budget).toLocaleString()}</span>}
                  {rfp.delivery_deadline && (
                    <span>📅 {new Date(rfp.delivery_deadline).toLocaleDateString()}</span>
                  )}
                  <span>📦 {rfp.structured_data.items?.length || 0} items</span>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default CreateRFP;
