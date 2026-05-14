console.log('SafeRoad AI - Making roads safer with artificial intelligence');

// Check if user is logged in
document.addEventListener('DOMContentLoaded', () => {
  const userInfoElement = document.getElementById('user-info');
  if (userInfoElement) {
    const currentUser = JSON.parse(sessionStorage.getItem('currentUser') || 'null');
    
    if (currentUser) {
      userInfoElement.innerHTML = `
        <div class="user-welcome">
          <h2>Welcome, ${currentUser.username}!</h2>
          <p>You are logged in as: ${currentUser.email}</p>
          <button id="logout-btn">Logout</button>
        </div>
      `;
      
      // Add logout functionality
      document.getElementById('logout-btn').addEventListener('click', () => {
        sessionStorage.removeItem('currentUser');
        alert('You have been logged out.');
        window.location.reload();
      });
      
      // Update auth links in navigation
      const authLinks = document.getElementById('auth-links');
      if (authLinks) {
        authLinks.innerHTML = `
          <a href="/dashboard.html">My Dashboard</a>
        `;
      }
    } else {
      userInfoElement.innerHTML = `
        <p>You are not logged in. <a href="login.html">Login</a> or <a href="register.html">Register</a> to access your dashboard.</p>
      `;
    }
  }
  
  // Check if current page is dashboard and user is not logged in
  if (window.location.pathname.includes('dashboard.html')) {
    const currentUser = JSON.parse(sessionStorage.getItem('currentUser') || 'null');
    if (!currentUser) {
      window.location.href = 'login.html';
    }
  }
  
  // Initialize any charts on the home page
  const accidentChart = document.getElementById('accidentChart');
  if (accidentChart) {
    new Chart(accidentChart, {
      type: 'line',
      data: {
        labels: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun'],
        datasets: [{
          label: 'Accidents without AI',
          data: [65, 59, 80, 81, 56, 55],
          borderColor: 'rgb(255, 99, 132)',
          tension: 0.1
        }, {
          label: 'Accidents with AI',
          data: [28, 25, 19, 12, 8, 5],
          borderColor: 'rgb(54, 162, 235)',
          tension: 0.1
        }]
      },
      options: {
        responsive: true,
        scales: {
          y: {
            beginAtZero: true
          }
        }
      }
    });
  }
});