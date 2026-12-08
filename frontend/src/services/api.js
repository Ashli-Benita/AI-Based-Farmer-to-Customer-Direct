const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8080/api';

/**
 * Performs a JSON request against the Spring Boot REST API and extracts `ApiResponse.data`.
 * Throws a readable Error message if the HTTP request fails or `success === false`.
 */
export async function apiRequest(path, { method = 'GET', body, token } = {}) {
  const headers = {
    'Content-Type': 'application/json',
  };

  const storedToken = token ?? localStorage.getItem('farmlink_token');
  if (storedToken) {
    headers.Authorization = `Bearer ${storedToken}`;
  }

  let response;
  try {
    response = await fetch(`${API_BASE_URL}${path}`, {
      method,
      headers,
      body: body !== undefined ? JSON.stringify(body) : undefined,
    });
  } catch {
    throw new Error(
      'Cannot reach the FarmLink backend at http://localhost:8080. Please check that Spring Boot is running.'
    );
  }

  let payload = null;
  try {
    payload = await response.json();
  } catch {
    payload = null;
  }

  if (!response.ok || (payload && payload.success === false)) {
    const fieldDetails =
      payload?.data && typeof payload.data === 'object'
        ? Object.values(payload.data).join(', ')
        : '';
    const message =
      [payload?.message, fieldDetails].filter(Boolean).join(': ') ||
      `Request failed with status ${response.status}`;
    const err = new Error(message);
    err.status = response.status;
    throw err;
  }

  return payload?.data ?? payload;
}

export const authApi = {
  register: (data) => apiRequest('/auth/register', { method: 'POST', body: data }),
  login: (data) => apiRequest('/auth/login', { method: 'POST', body: data }),
  me: (token) => apiRequest('/auth/me', { token }),
};

export const dashboardApi = {
  getFarmerSummary: () => apiRequest('/dashboard/farmer'),
  getAssistantSummary: () => apiRequest('/dashboard/assistant'),
  getBuyerSummary: () => apiRequest('/dashboard/buyer'),
  getAdminSummary: () => apiRequest('/dashboard/admin'),
};

export const categoryApi = {
  list: () => apiRequest('/categories'),
};

export const productApi = {
  listMarketplace: ({ categoryId, district, search } = {}) => {
    const params = new URLSearchParams();
    if (categoryId) params.set('categoryId', String(categoryId));
    if (district && district.trim()) params.set('district', district.trim());
    if (search && search.trim()) params.set('search', search.trim());
    const qs = params.toString();
    return apiRequest(`/products${qs ? `?${qs}` : ''}`);
  },
  getById: (id) => apiRequest(`/products/${id}`),
  listMyProducts: () => apiRequest('/products/my'),
  create: (data) => apiRequest('/products', { method: 'POST', body: data }),
  update: (id, data) => apiRequest(`/products/${id}`, { method: 'PUT', body: data }),
  updateAvailability: (id, availabilityStatus) =>
    apiRequest(`/products/${id}/availability`, {
      method: 'PATCH',
      body: { availabilityStatus },
    }),
  deactivate: (id) => apiRequest(`/products/${id}`, { method: 'DELETE' }),
};

export const voiceApi = {
  parse: (transcriptText, languageCode = 'ta-IN') =>
    apiRequest('/voice/parse', {
      method: 'POST',
      body: { transcriptText, languageCode },
    }),
  confirmSession: (sessionId, data) =>
    apiRequest(`/voice/sessions/${sessionId}/confirm`, {
      method: 'POST',
      body: data,
    }),
  cancelSession: (sessionId) =>
    apiRequest(`/voice/sessions/${sessionId}/cancel`, { method: 'POST' }),
  listMySessions: () => apiRequest('/voice/sessions/my'),
};

export const assistantApi = {
  listFarmers: ({ district, search } = {}) => {
    const params = new URLSearchParams();
    if (district && district.trim()) params.set('district', district.trim());
    if (search && search.trim()) params.set('search', search.trim());
    const qs = params.toString();
    return apiRequest(`/assistant/farmers${qs ? `?${qs}` : ''}`);
  },
  registerFarmer: (data) =>
    apiRequest('/assistant/farmers', { method: 'POST', body: data }),
  listFarmerProducts: (farmerId) =>
    apiRequest(`/assistant/farmers/${farmerId}/products`),
  createListingForFarmer: (farmerId, data) =>
    apiRequest(`/assistant/farmers/${farmerId}/products`, { method: 'POST', body: data }),
  updateListing: (productId, data) =>
    apiRequest(`/assistant/products/${productId}`, { method: 'PUT', body: data }),
  updateAvailability: (productId, availabilityStatus) =>
    apiRequest(`/assistant/products/${productId}/availability`, {
      method: 'PATCH',
      body: { availabilityStatus },
    }),
  listActions: () => apiRequest('/assistant/actions'),
};
