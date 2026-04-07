import axios from 'axios';

const API = axios.create({ baseURL: '/api' });

export const getUsage = (params) => API.get('/usage', { params });
export const addUsage = (data) => API.post('/usage', data);
export const updateUsage = (id, data) => API.put(`/usage/${id}`, data);
export const deleteUsage = (id) => API.delete(`/usage/${id}`);
export const getStats = (params) => API.get('/stats', { params });
export const getTips = (params) => API.get('/tips', { params });
export const getHousehold = () => API.get('/household');
export const updateHousehold = (data) => API.put('/household', data);

const BASE_URL = "http://localhost:5001";

axios.get(`${BASE_URL}/api/stats`)