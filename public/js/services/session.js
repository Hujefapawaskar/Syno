// The tokens are kept in localStorage, so a page refresh does not log you out.

export const getAccessToken = () => localStorage.getItem('accessToken');
export const getRefreshToken = () => localStorage.getItem('refreshToken');

export function saveTokens({ accessToken, refreshToken }) {
  localStorage.setItem('accessToken', accessToken);
  localStorage.setItem('refreshToken', refreshToken);
}

// Clears everything this site stored in the browser, then opens the login page.
// replace() also removes the current page from the history, so "Back" cannot open it.
export function logout({ expired = false } = {}) {
  localStorage.clear();
  sessionStorage.clear();
  location.replace(expired ? 'login.html?expired=1' : 'login.html');
}
