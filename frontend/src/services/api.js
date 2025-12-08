import axios from 'axios';

const API_BASE_URL = 'http://localhost:3000';

const api = axios.create({
    baseURL: API_BASE_URL,
    headers: {
        'Content-Type': 'application/json',
    },
});

// RFP APIs
export const rfpAPI = {
    create: (data) => api.post('/api/rfps', data),
    getAll: () => api.get('/api/rfps'),
    getOne: (id) => api.get(`/api/rfps/${id}`),
    update: (id, data) => api.put(`/api/rfps/${id}`, data),
    delete: (id) => api.delete(`/api/rfps/${id}`),
    sendToVendors: (id, vendorIds) =>
        api.post(`/api/rfps/${id}/send`, { vendorIds }),
};

// Vendor APIs
export const vendorAPI = {
    create: (data) => api.post('/api/vendors', data),
    getAll: () => api.get('/api/vendors'),
    getOne: (id) => api.get(`/api/vendors/${id}`),
    update: (id, data) => api.put(`/api/vendors/${id}`, data),
    delete: (id) => api.delete(`/api/vendors/${id}`),
};

// Proposal APIs
export const proposalAPI = {
    parseAndCreate: (data) => api.post('/api/proposals/parse', data),
    getByRFP: (rfpId) => api.get(`/api/proposals/rfp/${rfpId}`),
    compare: (rfpId) => api.get(`/api/proposals/rfp/${rfpId}/compare`),
    getOne: (id) => api.get(`/api/proposals/${id}`),
    rescore: (id) => api.post(`/api/proposals/${id}/rescore`),
};

export default api;
