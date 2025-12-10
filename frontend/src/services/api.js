import axios from 'axios';

const API_BASE_URL = '/api';

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// RFP APIs
export const createRFP = (naturalLanguageInput) => 
  api.post('/rfps', { naturalLanguageInput });

export const getAllRFPs = () => 
  api.get('/rfps');

export const getRFPById = (id) => 
  api.get(`/rfps/${id}`);

export const updateRFPStatus = (id, status) => 
  api.patch(`/rfps/${id}/status`, { status });

export const deleteRFP = (id) => 
  api.delete(`/rfps/${id}`);

// Vendor APIs
export const createVendor = (vendorData) => 
  api.post('/vendors', vendorData);

export const getAllVendors = () => 
  api.get('/vendors');

export const getVendorById = (id) => 
  api.get(`/vendors/${id}`);

export const updateVendor = (id, vendorData) => 
  api.put(`/vendors/${id}`, vendorData);

export const deleteVendor = (id) => 
  api.delete(`/vendors/${id}`);

// Proposal APIs
export const sendRFPToVendors = (rfpId, vendorIds) => 
  api.post('/proposals/send', { rfpId, vendorIds });

export const checkVendorResponses = () => 
  api.post('/proposals/check-responses');

export const getProposalsForRFP = (rfpId) => 
  api.get(`/proposals/rfp/${rfpId}`);

export const compareProposals = (rfpId) => 
  api.get(`/proposals/rfp/${rfpId}/compare`);

export const getVendorsForRFP = (rfpId) => 
  api.get(`/proposals/rfp/${rfpId}/vendors`);

export default api;
