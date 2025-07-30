function logout() {
  localStorage.removeItem('isLoggedIn');
  window.location.href = '/login';
}

if (!localStorage.getItem('isLoggedIn') &&
    !['/login', '/register'].includes(window.location.pathname)) {
  window.location.href = '/login';
}