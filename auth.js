// Store users in localStorage
const getUsers = () => {
  const users = localStorage.getItem('users');
  return users ? JSON.parse(users) : [];
};

const saveUser = (user) => {
  const users = getUsers();
  // Check if email already exists
  if (users.some(u => u.email === user.email)) {
    return false;
  }
  users.push(user);
  localStorage.setItem('users', JSON.stringify(users));
  return true;
};

const authenticateUser = (email, password) => {
  const users = getUsers();
  return users.find(user => user.email === email && user.password === password);
};

// Handle registration form submission
document.addEventListener('DOMContentLoaded', () => {
  const registerForm = document.getElementById('register-form');
  if (registerForm) {
    registerForm.addEventListener('submit', (e) => {
      e.preventDefault();
      
      const username = document.getElementById('username').value;
      const email = document.getElementById('email').value;
      const password = document.getElementById('password').value;
      const confirmPassword = document.getElementById('confirm-password').value;
      
      // Validate form inputs
      if (!username || !email || !password || !confirmPassword) {
        alert('Please fill in all fields');
        return;
      }
      
      // Simple validation
      if (password !== confirmPassword) {
        alert('Passwords do not match!');
        return;
      }
      
      // Validate password strength (optional)
      if (password.length < 6) {
        alert('Password must be at least 6 characters long');
        return;
      }
      
      const newUser = {
        username,
        email,
        password, // In a real app, you would hash this password
        createdAt: new Date().toISOString()
      };
      
      if (saveUser(newUser)) {
        alert('Registration successful! Please login.');
        window.location.href = 'login.html';
      } else {
        alert('Email already registered!');
      }
    });
  }
  
  // Handle login form submission
  const loginForm = document.getElementById('login-form');
  if (loginForm) {
    loginForm.addEventListener('submit', (e) => {
      e.preventDefault();
      
      const email = document.getElementById('login-email').value;
      const password = document.getElementById('login-password').value;
      
      if (!email || !password) {
        alert('Please enter both email and password');
        return;
      }
      
      const user = authenticateUser(email, password);
      if (user) {
        // Store logged in user info in session
        sessionStorage.setItem('currentUser', JSON.stringify({
          username: user.username,
          email: user.email,
          loggedInAt: new Date().toISOString()
        }));
        
        alert('Login successful!');
        window.location.href = 'dashboard.html';
      } else {
        alert('Invalid email or password!');
      }
    });
  }
  
  // Check if user is already logged in on login/register pages
  const currentPath = window.location.pathname;
  if (currentPath.includes('login.html') || currentPath.includes('register.html')) {
    const currentUser = JSON.parse(sessionStorage.getItem('currentUser') || 'null');
    if (currentUser) {
      // If user is already logged in, redirect to home page
      window.location.href = 'index.html';
    }
  }
});