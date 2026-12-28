const Store = {
  get(key, fallback) {
    try { return JSON.parse(localStorage.getItem('weekflow.' + key)) ?? fallback; }
    catch { return fallback; }
  },
  set(key, value) {
    try { localStorage.setItem('weekflow.' + key, JSON.stringify(value)); return true; }
    catch { return false; }
  }
};
