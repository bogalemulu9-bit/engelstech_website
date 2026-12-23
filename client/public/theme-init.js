// Applies the saved light/dark theme before the page draws (avoids a flash of the wrong theme).
try { var t = localStorage.getItem('et-theme'); if (t) document.documentElement.dataset.theme = t; } catch (e) {}
