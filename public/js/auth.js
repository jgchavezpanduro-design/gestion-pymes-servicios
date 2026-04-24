const auth = {
  isLoggedIn() { return !!localStorage.getItem('mystic_token'); },
  user() {
    try { return JSON.parse(localStorage.getItem('mystic_user') || 'null'); }
    catch { return null; }
  },
  async login(email, password) {
    const data = await api.login(email, password);
    localStorage.setItem('mystic_token', data.token);
    localStorage.setItem('mystic_user', JSON.stringify(data.usuario));
    return data.usuario;
  },
  logout() {
    localStorage.removeItem('mystic_token');
    localStorage.removeItem('mystic_user');
    location.href = '/';
  },
  requireLogin() {
    if (!this.isLoggedIn()) { location.href = '/'; return false; }
    return true;
  }
};
