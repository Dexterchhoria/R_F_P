import React, { useState, useEffect } from 'react';
import { getAllRFPs, getProposalsForRFP, compareProposals } from '../services/api';

const ProposalComparison = () => {
  const [rfps, setRfps] = useState([]);
  const [selectedRFP, setSelectedRFP] = useState('');
  const [proposals, setProposals] = useState([]);
  const [evaluation, setEvaluation] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    loadRFPs();
  }, []);

  const loadRFPs = async () => {
    try {
      const response = await getAllRFPs();
      setRfps(response.data.rfps);
    } catch (err) {
      setError('Failed to load RFPs');
    }
  };

  const handleRFPSelect = async (rfpId) => {
    if (!rfpId) {
      setSelectedRFP('');
      setProposals([]);
      setEvaluation(null);
      return;
    }

    setSelectedRFP(rfpId);
    setLoading(true);
    setError('');

    try {
      const response = await getProposalsForRFP(rfpId);
      setProposals(response.data.proposals);
    } catch (err) {
      setError('Failed to load proposals');
    } finally {
      setLoading(false);
    }
  };

  const handleCompare = async () => {
    if (proposals.length < 2) {
      setError('Need at least 2 proposals to compare');
      return;
    }

    setLoading(true);
    setError('');

    try {
      const response = await compareProposals(selectedRFP);
      setEvaluation(response.data.evaluation);
    } catch (err) {
      setError('Failed to evaluate proposals');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div>
      <h2 style={{ marginBottom: '20px' }}>Proposal Comparison</h2>

      {error && <div className="error-message">{error}</div>}

      <div className="card">
        <div className="form-group">
          <label className="form-label">Select RFP to View Proposals</label>
          <select
            className="form-select"
            value={selectedRFP}
            onChange={(e) => handleRFPSelect(e.target.value)}
          >
            <option value="">-- Choose an RFP --</option>
            {rfps.map((rfp) => (
              <option key={rfp.id} value={rfp.id}>
                {rfp.title} - {proposals.length > 0 && selectedRFP === rfp.id ? `(${proposals.length} proposals)` : ''}
              </option>
            ))}
          </select>
        </div>
      </div>

      {loading && <div className="loading">Loading proposals</div>}

      {proposals.length > 0 && !loading && (
        <>
          <div style={{ marginTop: '20px', marginBottom: '20px' }}>
            <button
              className="btn btn-primary"
              onClick={handleCompare}
              disabled={proposals.length < 2}
            >
              🤖 AI Evaluation & Comparison
            </button>
            {proposals.length < 2 && (
              <p style={{ color: '#999', marginTop: '10px', fontSize: '14px' }}>
                Need at least 2 proposals to compare
              </p>
            )}
          </div>

          {evaluation && (
            <div className="recommendation-box">
              <h3>🎯 AI Recommendation</h3>
              <p>
                <strong>Recommended Vendor:</strong> {evaluation.recommendation.recommendedVendorName}
              </p>
              <p style={{ marginTop: '10px' }}>{evaluation.recommendation.reasoning}</p>
              {evaluation.recommendation.alternativeOptions && (
                <p style={{ marginTop: '10px' }}>
                  <strong>Alternatives:</strong> {evaluation.recommendation.alternativeOptions}
                </p>
              )}
            </div>
          )}

          <div className="comparison-grid">
            {proposals.map((proposal) => {
              const evalData = evaluation?.evaluations?.find(
                (e) => e.vendorId === proposal.vendor_id
              );
              const isRecommended = evaluation?.recommendation?.recommendedVendorId === proposal.vendor_id;

              return (
                <div
                  key={proposal.id}
                  className={`proposal-card ${isRecommended ? 'recommended' : ''}`}
                >
                  {isRecommended && (
                    <div style={{ 
                      background: '#4CAF50', 
                      color: 'white', 
                      padding: '8px', 
                      borderRadius: '6px',
                      marginBottom: '15px',
                      textAlign: 'center',
                      fontWeight: 'bold'
                    }}>
                      ⭐ RECOMMENDED
                    </div>
                  )}

                  <div className="proposal-header">
                    <div>
                      <div className="proposal-vendor">{proposal.vendor_name}</div>
                      <div style={{ color: '#666', fontSize: '14px' }}>{proposal.vendor_email}</div>
                    </div>
                    <div style={{ textAlign: 'right' }}>
                      <div className="proposal-score">{evalData?.score || proposal.ai_score || 0}</div>
                      <div style={{ fontSize: '12px', color: '#999' }}>Score</div>
                    </div>
                  </div>

                  <div style={{ 
                    background: '#f0f0f0', 
                    padding: '15px', 
                    borderRadius: '6px',
                    marginTop: '15px'
                  }}>
                    <p style={{ fontSize: '14px', lineHeight: '1.6' }}>
                      {evalData?.summary || proposal.ai_summary || 'No summary available'}
                    </p>
                  </div>

                  <div className="proposal-details">
                    <div className="detail-item">
                      <div className="detail-label">Total Price</div>
                      <div className="detail-value">
                        ${proposal.total_price ? Number(proposal.total_price).toLocaleString() : 'N/A'}
                      </div>
                    </div>

                    <div className="detail-item">
                      <div className="detail-label">Delivery Time</div>
                      <div className="detail-value">{proposal.delivery_time || 'N/A'}</div>
                    </div>

                    <div className="detail-item">
                      <div className="detail-label">Payment Terms</div>
                      <div className="detail-value">
                        {proposal.parsed_data?.paymentTerms || 'N/A'}
                      </div>
                    </div>

                    <div className="detail-item">
                      <div className="detail-label">Warranty</div>
                      <div className="detail-value">
                        {proposal.parsed_data?.warrantyOffered || 'N/A'}
                      </div>
                    </div>
                  </div>

                  {evalData && (
                    <div style={{ marginTop: '20px' }}>
                      <div style={{ marginBottom: '10px' }}>
                        <strong style={{ color: '#4CAF50' }}>Strengths:</strong>
                        <ul style={{ marginTop: '5px', marginLeft: '20px' }}>
                          {evalData.strengths?.map((strength, idx) => (
                            <li key={idx} style={{ fontSize: '14px', marginBottom: '3px' }}>
                              {strength}
                            </li>
                          ))}
                        </ul>
                      </div>
                      
                      {evalData.weaknesses?.length > 0 && (
                        <div>
                          <strong style={{ color: '#f44336' }}>Weaknesses:</strong>
                          <ul style={{ marginTop: '5px', marginLeft: '20px' }}>
                            {evalData.weaknesses.map((weakness, idx) => (
                              <li key={idx} style={{ fontSize: '14px', marginBottom: '3px' }}>
                                {weakness}
                              </li>
                            ))}
                          </ul>
                        </div>
                      )}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </>
      )}

      {proposals.length === 0 && selectedRFP && !loading && (
        <div className="card" style={{ marginTop: '20px' }}>
          <p style={{ textAlign: 'center', color: '#999' }}>
            No proposals received yet for this RFP. Check for vendor responses using the "Send RFP" tab.
          </p>
        </div>
      )}
    </div>
  );
};

export default ProposalComparison;
