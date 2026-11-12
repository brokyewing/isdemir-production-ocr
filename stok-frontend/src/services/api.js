import axios from 'axios';

function resolveBasePrefix() {
    if (typeof window === 'undefined') return '';
    const match = window.location.pathname.match(/^(\/demos\/[^/]+)/);
    return match ? match[1] : '';
}

export const APP_BASE_PATH = resolveBasePrefix();

function resolveApiBaseUrl() {
    const envBase = import.meta.env.VITE_API_BASE;
    if (envBase) return envBase.replace(/\/$/, '');
    if (typeof window !== 'undefined' && window.location.port === '3000') {
        return 'http://localhost:8080/api';
    }
    return `${APP_BASE_PATH}/api`;
}

export const API_BASE_URL = resolveApiBaseUrl();

export function resolveApiAssetUrl(apiRelativePath) {
    if (!apiRelativePath) return '';
    if (apiRelativePath.startsWith('http://') || apiRelativePath.startsWith('https://') || apiRelativePath.startsWith('data:')) {
        return apiRelativePath;
    }
    const clean = apiRelativePath.startsWith('/api')
        ? apiRelativePath.slice(4)
        : apiRelativePath;
    return `${API_BASE_URL}${clean.startsWith('/') ? clean : `/${clean}`}`;
}

const api = axios.create({
    baseURL: API_BASE_URL,
    headers: {
        'Content-Type': 'application/json',
    },
    timeout: 15000,
});

export default api;
