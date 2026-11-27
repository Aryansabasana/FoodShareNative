import { API_BASE_URL } from './apiConfig';
import { getToken } from '../utils/tokenStorage';

// Central fetch helper for all REST API requests with JSON parsing and error handling.
export async function apiRequest(endpoint, options = {}) {
  const {
    method = 'GET',
    body = null,
    token = null,
    isFormData = false,
  } = options;

  const authToken = token || (await getToken());
  const headers = {};

  if (!isFormData) {
    headers['Content-Type'] = 'application/json';
  }

  if (authToken) {
    headers.Authorization = `Bearer ${authToken}`;
  }

  const fetchOptions = {
    method,
    headers,
  };

  if (body !== null && body !== undefined) {
    fetchOptions.body = isFormData ? body : JSON.stringify(body);
  }

  let response;
  try {
    response = await fetch(`${API_BASE_URL}${endpoint}`, fetchOptions);
  } catch (networkError) {
    throw new Error(
      `Cannot connect to server (${API_BASE_URL}). Make sure the backend is running.`
    );
  }

  let data = null;
  try {
    data = await response.json();
  } catch (parseError) {
    data = null;
  }

  if (!response.ok) {
    const errorMessage =
      (data && data.message) || `Request failed with status ${response.status}.`;
    const error = new Error(errorMessage);
    error.status = response.status;
    throw error;
  }

  return data;
}
