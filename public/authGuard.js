function logout() {
  localStorage.removeItem('isLoggedIn');
  window.location.replace('/login'); // يستخدم replace عشان يمنع الرجوع بالـ back button
}

const publicRoutes = ['/login', '/register'];
const isLoggedIn = localStorage.getItem('isLoggedIn');

if (!isLoggedIn && !publicRoutes.includes(window.location.pathname)) {
  window.location.replace('/login');
}