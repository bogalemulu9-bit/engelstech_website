// Applies the saved theme before the page draws (avoids a flash of the wrong theme).
try {
  var t = localStorage.getItem('et-theme');
  var valid = ['light', 'dark', 'midnight', 'slate'];
  if (t && valid.indexOf(t) !== -1) document.documentElement.dataset.theme = t;
} catch (e) {}
