import { Platform } from 'react-native';
import Constants from 'expo-constants';

function getApiUrl() {
  const envUrl = process.env.EXPO_PUBLIC_API_URL;
  if (envUrl && envUrl.startsWith('http')) {
    return envUrl.replace(/\/+$/, '');
  }

  // Expo Go provides the computer's Metro host IP (e.g. "192.168.1.95:8081")
  const hostUri = Constants.expoConfig?.hostUri;
  if (hostUri) {
    const host = hostUri.split(':')[0];
    if (host === 'localhost' || host === '127.0.0.1') {
      if (Platform.OS === 'android') {
        return 'http://10.0.2.2:5000/api';
      }
      return 'http://localhost:5000/api';
    }
    return `http://${host}:5000/api`;
  }

  if (Platform.OS === 'android') {
    return 'http://10.0.2.2:5000/api';
  }
  return 'http://localhost:5000/api';
}

export const API_URL = getApiUrl();
export const SERVER_ROOT_URL = API_URL.replace('/api', '');
export const SERVER_URL = SERVER_ROOT_URL;

async function request(endpoint, options = {}) {
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), 15000);

  let response;
  try {
    response = await fetch(`${API_URL}${endpoint}`, {
      ...options,
      signal: controller.signal,
    });
  } catch (error) {
    if (error.name === 'AbortError') {
      throw new Error(
        'Request timed out. Please check your Wi-Fi connection and try again.'
      );
    }
    throw new Error(
      `Cannot connect to backend at ${API_URL} (${error.message}). Make sure the backend server is running and your phone is on the same Wi-Fi.`
    );
  } finally {
    clearTimeout(timeoutId);
  }

  const rawText = await response.text();
  let data = {};
  try {
    data = rawText ? JSON.parse(rawText) : {};
  } catch (parseError) {
    data = { message: rawText || 'Unexpected server response' };
  }

  if (!response.ok) {
    throw new Error(data.message || `Request failed (${response.status})`);
  }
  return data;
}

export async function loginUser(email, password) {
  return request('/auth/login', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email, password }),
  });
}

export async function registerUser(userData) {
  return request('/auth/register', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(userData),
  });
}

export async function getCurrentUser(token) {
  return request('/auth/me', {
    method: 'GET',
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });
}

export async function getDonationStats(token) {
  return request('/donations/stats', {
    method: 'GET',
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });
}

export async function getMyDonations(token) {
  return request('/donations/my-donations', {
    method: 'GET',
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });
}

export async function getAvailableDonations(token, filters = {}) {
  const params = [];
  if (filters.search) {
    params.push(`search=${encodeURIComponent(filters.search)}`);
  }
  if (filters.category && filters.category !== 'All') {
    params.push(`category=${encodeURIComponent(filters.category)}`);
  }
  if (filters.location) {
    params.push(`location=${encodeURIComponent(filters.location)}`);
  }
  if (filters.sort) {
    params.push(`sort=${encodeURIComponent(filters.sort)}`);
  }
  if (filters.lat !== undefined && filters.lat !== null) {
    params.push(`lat=${encodeURIComponent(filters.lat)}`);
  }
  if (filters.lng !== undefined && filters.lng !== null) {
    params.push(`lng=${encodeURIComponent(filters.lng)}`);
  }
  if (filters.maxDistance !== undefined && filters.maxDistance !== null) {
    params.push(`maxDistance=${encodeURIComponent(filters.maxDistance)}`);
  }
  if (filters.minServings && Number(filters.minServings) > 0) {
    params.push(`minServings=${encodeURIComponent(filters.minServings)}`);
  }

  const query = params.length > 0 ? `?${params.join('&')}` : '';
  return request(`/donations${query}`, {
    method: 'GET',
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });
}

export async function getDonationById(token, donationId) {
  return request(`/donations/${donationId}`, {
    method: 'GET',
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });
}

export async function reportDonation(token, donationId, reason) {
  return request(`/donations/${donationId}/report`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify({ reason }),
  });
}

export async function createDonation(token, payload) {
  const isFormData = payload instanceof FormData;
  const headers = {
    Accept: 'application/json',
    Authorization: `Bearer ${token}`,
  };

  if (!isFormData) {
    headers['Content-Type'] = 'application/json';
  }

  return request('/donations', {
    method: 'POST',
    headers,
    body: isFormData ? payload : JSON.stringify(payload),
  });
}

export async function updateDonation(token, donationId, payload) {
  const isFormData = payload instanceof FormData;
  const headers = {
    Accept: 'application/json',
    Authorization: `Bearer ${token}`,
  };

  if (!isFormData) {
    headers['Content-Type'] = 'application/json';
  }

  return request(`/donations/${donationId}`, {
    method: 'PUT',
    headers,
    body: isFormData ? payload : JSON.stringify(payload),
  });
}

export async function deleteDonation(token, donationId) {
  return request(`/donations/${donationId}`, {
    method: 'DELETE',
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });
}

export async function createFoodRequest(token, payload) {
  return request('/requests', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify(payload),
  });
}

export async function getMyRequests(token) {
  return request('/requests/my-requests', {
    method: 'GET',
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });
}

export async function cancelFoodRequest(token, requestId) {
  return request(`/requests/${requestId}`, {
    method: 'DELETE',
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });
}

export async function getReceivedRequests(token) {
  return request('/requests/received', {
    method: 'GET',
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });
}

export async function updateRequestStatus(token, requestId, status) {
  return request(`/requests/${requestId}/status`, {
    method: 'PUT',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify({ status }),
  });
}

export async function verifyNgoDemo(token, organizationName) {
  return request('/users/verify-ngo', {
    method: 'PUT',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify({ organizationName }),
  });
}

export async function getNotifications(token) {
  return request('/notifications', {
    method: 'GET',
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });
}

export async function markNotificationRead(token, notificationId) {
  return request(`/notifications/${notificationId}/read`, {
    method: 'PUT',
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });
}

export async function markAllNotificationsRead(token) {
  return request('/notifications/read-all', {
    method: 'PUT',
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });
}

export async function getUserProfile(token) {
  return request('/users/profile', {
    method: 'GET',
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });
}

export async function updateUserProfile(token, payload) {
  const isFormData = payload instanceof FormData;
  const headers = {
    Accept: 'application/json',
    Authorization: `Bearer ${token}`,
  };

  if (!isFormData) {
    headers['Content-Type'] = 'application/json';
  }

  return request('/users/profile', {
    method: 'PUT',
    headers,
    body: isFormData ? payload : JSON.stringify(payload),
  });
}
