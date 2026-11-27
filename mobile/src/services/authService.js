import { apiRequest } from './apiClient';

export async function loginRequest(credentials) {
  return apiRequest('/auth/login', {
    method: 'POST',
    body: credentials,
  });
}

export async function registerRequest(userData) {
  return apiRequest('/auth/register', {
    method: 'POST',
    body: userData,
  });
}

export async function getMeRequest(token) {
  return apiRequest('/auth/me', {
    method: 'GET',
    token,
  });
}
