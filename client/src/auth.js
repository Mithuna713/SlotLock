export const getToken = () => localStorage.getItem('slotlock-token');

export const getUser = () => {
  try {
    return JSON.parse(localStorage.getItem('slotlock-user'));
  } catch {
    return null;
  }
};

export const saveAuth = (token, user) => {
  localStorage.setItem('slotlock-token', token);
  localStorage.setItem('slotlock-user', JSON.stringify(user));
  window.dispatchEvent(new Event('slotlock-auth'));
};

export const clearAuth = () => {
  localStorage.removeItem('slotlock-token');
  localStorage.removeItem('slotlock-user');
  window.dispatchEvent(new Event('slotlock-auth'));
};