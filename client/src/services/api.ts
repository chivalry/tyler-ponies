import axios from 'axios';

// In Codespaces, calculate the correct backend URL
function getApiUrl(): string {
  // Check for explicit environment variable first
  if (process.env.REACT_APP_API_URL) {
    return process.env.REACT_APP_API_URL;
  }

  // Detect if running in Codespaces
  if (typeof window !== 'undefined') {
    const hostname = window.location.hostname;
    if (hostname.includes('app.github.dev')) {
      // Codespaces URL pattern: xxx-3000.app.github.dev
      // Backend will be: xxx-5000.app.github.dev
      const origin = window.location.origin;
      const apiUrl = origin.replace('-3000.', '-5000.');
      return apiUrl;
    }
  }

  // Default to localhost for local development
  return 'http://localhost:5000';
}

const API_URL = getApiUrl();

console.log('API URL:', API_URL);
console.log('Full base URL:', `${API_URL}/api`);

export const api = axios.create({
  baseURL: `${API_URL}/api`,
  headers: {
    'Content-Type': 'application/json',
  },
});

export default api;
