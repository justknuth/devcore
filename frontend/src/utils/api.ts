const BASE_URL = import.meta.env.VITE_API_BASE_URL || '/api';

interface FetchOptions extends RequestInit {
    requireAuth?: boolean;
}

async function refreshAccessToken(): Promise<string | null> {
    const refreshToken = localStorage.getItem('refreshToken');
    if (!refreshToken) return null;

    try {
        const res = await fetch(`${BASE_URL}/auth/refresh`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ refresh: refreshToken })
        });
        if (!res.ok) throw new Error('Refresh failed');
        const data = await res.json();
        localStorage.setItem('accessToken', data.access);
        return data.access;
    } catch (error) {
        localStorage.removeItem('accessToken');
        localStorage.removeItem('refreshToken');
        window.location.href = '/login';
        return null;
    }
}

export async function apiClient<T>(endpoint: string, options: FetchOptions = {}): Promise<T> {
    const { requireAuth = true, headers: customHeaders, ...restOptions } = options;
    
    let token = localStorage.getItem('accessToken');
    
    const headers = new Headers(customHeaders);
    headers.set('Content-Type', 'application/json');
    
    if (requireAuth && token) {
        headers.set('Authorization', `Bearer ${token}`);
    }

    let response = await fetch(`${BASE_URL}${endpoint}`, {
        headers,
        ...restOptions,
    });

    if (response.status === 401 && requireAuth) {
        token = await refreshAccessToken();
        if (token) {
            headers.set('Authorization', `Bearer ${token}`);
            response = await fetch(`${BASE_URL}${endpoint}`, {
                headers,
                ...restOptions,
            });
        }
    }

    if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(errorData.message || `API Error: ${response.status}`);
    }

    return response.json();
}
