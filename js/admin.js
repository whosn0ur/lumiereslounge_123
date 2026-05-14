const ADMIN_PIN = '1234';

class AdminApp {
  constructor() {
    this.authenticated = sessionStorage.getItem('ll_admin_auth') === 'true';
    this.init();
  }

  init() {
    if (!this.authenticated) {
      this.showPinScreen();
    } else {
      this.showDashboard();
      this.refreshData();
    }
  }

  showPinScreen() {
    document.getElementById('pin-screen').style.display = 'flex';
    document.getElementById('dashboard-content').style.display = 'none';
  }

  showDashboard() {
    document.getElementById('pin-screen').style.display = 'none';
    document.getElementById('dashboard-content').style.display = 'block';
  }

  checkPin() {
    const input = document.getElementById('pin-input').value;
    const errorEl = document.getElementById('pin-error');
    if (input === ADMIN_PIN) {
      sessionStorage.setItem('ll_admin_auth', 'true');
      this.authenticated = true;
      this.showDashboard();
      this.refreshData();
    } else {
      errorEl.style.display = 'block';
      document.getElementById('pin-input').value = '';
      document.getElementById('pin-input').classList.add('shake');
      setTimeout(() => document.getElementById('pin-input').classList.remove('shake'), 500);
    }
  }

  logout() {
    sessionStorage.removeItem('ll_admin_auth');
    this.authenticated = false;
    this.showPinScreen();
    document.getElementById('pin-input').value = '';
    document.getElementById('pin-error').style.display = 'none';
  }

  refreshData() {
    const movies = DataService.getMovies();
    const bookings = DataService.getBookings();
    const nowShowing = movies.filter(m => m.status === 'now-showing');

    // Stats
    document.getElementById('stat-total-bookings').innerText = bookings.length;
    const revenue = bookings.reduce((s, b) => s + parseFloat(b.total || 0), 0);
    document.getElementById('stat-total-revenue').innerText = '$' + revenue.toFixed(0);

    // Average occupancy across now-showing
    let totalOccupancy = 0;
    const showtimes = DataService.getShowtimes();
    nowShowing.forEach(movie => {
      showtimes.forEach(time => {
        const seats = DataService.getSeatsForMovieShowtime(movie.id, time);
        if (seats) {
          const taken = seats.filter(s => s.status === 'taken').length;
          totalOccupancy += (taken / seats.length) * 100;
        }
      });
    });
    const avgOcc = nowShowing.length > 0 ? totalOccupancy / (nowShowing.length * showtimes.length) : 0;
    document.getElementById('stat-occupancy').innerText = avgOcc.toFixed(0) + '%';

    // Table
    const tbody = document.getElementById('admin-movies-tbody');
    tbody.innerHTML = '';
    movies.forEach(movie => {
      let totalTaken = 0, totalSeats = 0;
      showtimes.forEach(time => {
        const seats = DataService.getSeatsForMovieShowtime(movie.id, time);
        if (seats) {
          totalTaken += seats.filter(s => s.status === 'taken').length;
          totalSeats += seats.length;
        }
      });
      const occ = totalSeats > 0 ? ((totalTaken / totalSeats) * 100).toFixed(0) : 0;
      const statusBadge = movie.status === 'now-showing'
        ? `<span class="status-badge status-active">Now Showing</span>`
        : `<span class="status-badge status-soon">Coming Soon</span>`;

      tbody.innerHTML += `
        <tr>
          <td>${movie.title}</td>
          <td>${movie.genre}</td>
          <td>${statusBadge}</td>
          <td><div class="occ-bar-wrap"><div class="occ-bar" style="width:${occ}%"></div><span>${occ}%</span></div></td>
          <td><button class="btn-outline" style="font-size:12px; padding:6px 14px;" onclick="window.location.href='index.html'">Manage</button></td>
        </tr>
      `;
    });

    // Bookings table
    const bookingsTbody = document.getElementById('admin-bookings-tbody');
    if (bookingsTbody) {
      bookingsTbody.innerHTML = '';
      if (bookings.length === 0) {
        bookingsTbody.innerHTML = '<tr><td colspan="5" style="text-align:center; color:var(--text-muted); padding:40px;">No bookings yet.</td></tr>';
      } else {
        [...bookings].reverse().forEach(b => {
          const d = new Date(b.date);
          bookingsTbody.innerHTML += `
            <tr>
              <td><span style="color:var(--accent-gold-light); font-weight:600;">${b.ref}</span></td>
              <td>${b.movieTitle}</td>
              <td>${b.seats ? b.seats.join(', ') : '—'}</td>
              <td>$${b.total}</td>
              <td>${d.toLocaleDateString('en-US', {month:'short', day:'numeric', year:'numeric'})}</td>
            </tr>
          `;
        });
      }
    }
  }
}

const adminApp = new AdminApp();

// Allow Enter key on PIN input
document.addEventListener('DOMContentLoaded', () => {
  const pinInput = document.getElementById('pin-input');
  if (pinInput) {
    pinInput.addEventListener('keydown', (e) => {
      if (e.key === 'Enter') adminApp.checkPin();
    });
  }
});
