import axios from 'axios';

const API_BASE = '/api/v1';

export const apiClient = axios.create({
  baseURL: API_BASE,
  headers: {
    'Content-Type': 'application/json',
    'Authorization': 'Bearer DIVA_SECURE_ADMIN_TOKEN_2026'
  }
});

export const fetchTenants = () => apiClient.get('/tenants');
export const fetchTransactions = () => apiClient.get('/transactions');
export const fetchSecurityAudit = () => apiClient.get('/audit-results');
export const fetchDbOperations = () => apiClient.get('/operations');
export const executeTestPrompt = (prompt) => apiClient.post('/factory/chat', { prompt });
