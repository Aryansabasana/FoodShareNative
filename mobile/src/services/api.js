import { Platform } from 'react-native';
import Constants from 'expo-constants';

function getApiUrl() {
  if (process.env.EXPO_PUBLIC_API_URL) {
    return process.env.EXPO_PUBLIC_API_URL;
  }

  // Expo Go provides the computer's Metro host IP (e.g. "192.168.1.95:8081")
  const hostUri = Constants.expoConfig?.hostUri;
  if (hostUri) {
    const host = hostUri.split(':')[0];
    if (host === 'localhost' || host === '192.168.1.95') {
      if (Platform.OS === 'android') {
        return 'http://192.168.1.95:5000/api';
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
export const SERVER_URL = API_URL.replace('/api', '');

async function request(endpoint, options = {}) {
  let response;
  try {
    response = await fetch(`${API_URL}${endpoint}`, options);
  } catch (error) {
    throw new Error(
      `Cannot connect to backend at ${API_URL}. Make sure the backend server is running and your phone is on the same Wi-Fi.`
    );
  }

  const data = await response.json();
  if (!response.ok) {
    throw new Error(data.message || 'Request failed');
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

export async function createDonation(token, formData) {
  return request('/donations', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${token}`,
    },
    body: formData,
  });
}

export async function updateDonation(token, donationId, formData) {
  return request(`/donations/${donationId}`, {
    method: 'PUT',
    headers: {
      Authorization: `Bearer ${token}`,
    },
    body: formData,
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
