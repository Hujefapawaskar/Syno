import { TOKEN_MINUTES } from '../config.js';
import { apiRequest } from './api.js';
import { saveTokens } from './session.js';

// Kept in memory only. The role always comes from the server, never from
// localStorage, because anyone can edit localStorage in the browser.
let currentUser = null;

export const getCurrentUser = () => currentUser;

export async function login(username, password) {
  const tokens = await apiRequest('/auth/login', {
    method: 'POST',
    body: { username, password, expiresInMins: TOKEN_MINUTES },
  });
  saveTokens(tokens);
}

// /auth/me also returns the password and bank details. We keep only what we show.
export async function loadProfile() {
  const { id, firstName, lastName, email, image, role } = await apiRequest('/auth/me');
  currentUser = { id, firstName, lastName, email, image, role };
  return currentUser;
}
