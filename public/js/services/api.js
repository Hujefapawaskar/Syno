import { API_URL, TOKEN_MINUTES } from '../config.js';
import { getAccessToken, getRefreshToken, logout, saveTokens } from './session.js';

/**
 * The one shared function for every API call.
 *
 * It adds the Bearer token, reads the JSON, refreshes an expired token
 * and throws a normal Error when something goes wrong.
 *
 *   await apiRequest('/products?limit=12');
 *   await apiRequest('/products/1', { method: 'PUT', body: { price: 20 } });
 */
export async function apiRequest(path, options) {
  const usedToken = getAccessToken(); // empty on the login page
  let { response, data } = await send(path, options);

  if (usedToken && isTokenRejected(response, data)) {
    // If another request already got a new token, we only need to try again.
    if (getAccessToken() === usedToken) await refreshTokens();
    ({ response, data } = await send(path, options)); // same request, new token
  }

  if (!response.ok) {
    throw new Error(data.message || `Something went wrong (${response.status}).`);
  }
  return data;
}

async function send(path, { method = 'GET', body, signal } = {}) {
  const headers = {};
  if (body) headers['Content-Type'] = 'application/json';
  if (getAccessToken()) headers.Authorization = `Bearer ${getAccessToken()}`;

  try {
    const response = await fetch(API_URL + path, {
      method,
      headers,
      signal,
      body: body && JSON.stringify(body),
    });
    return { response, data: await readJson(response) };
  } catch (error) {
    if (error.name === 'AbortError') throw error; // we cancelled it ourselves
    throw new Error('Cannot reach the server. Check your internet connection.');
  }
}

async function readJson(response) {
  try {
    return await response.json();
  } catch (error) {
    if (error.name === 'SyntaxError') return {}; // no JSON, for example an error page
    throw error; // cancelled, or the connection broke while loading
  }
}

// 401 means the token is missing or expired.
// DummyJSON answers 500 "invalid signature" or "invalid token" when it is damaged.
function isTokenRejected(response, data) {
  return response.status === 401 || /^invalid (signature|token)/i.test(data.message);
}

// Several requests can fail at the same moment. They all wait for this one
// refresh, so we never send two refresh calls together.
let refreshing = null;

function refreshTokens() {
  refreshing ??= requestNewTokens().finally(() => (refreshing = null));
  return refreshing;
}

async function requestNewTokens() {
  const { response, data } = await send('/auth/refresh', {
    method: 'POST',
    body: { refreshToken: getRefreshToken(), expiresInMins: TOKEN_MINUTES },
  });

  if (!response.ok) {
    logout({ expired: true });
    throw new Error('Your session has ended. Please log in again.');
  }
  saveTokens(data);
}
