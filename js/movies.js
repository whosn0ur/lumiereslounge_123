class MoviesApp {
  constructor() {
    this.currentCategory = 'All';
    this.selectedMovieId = null;
    this.init();
  }

  init() {
    this.renderMovies();
    this.setupFilters();
    this.setupSearch();
    this.initMobileMenu();
  }

  initMobileMenu() {
    const toggle = document.getElementById('mobile-toggle');
    const nav = document.getElementById('nav-links');
    if (toggle && nav) {
      toggle.addEventListener('click', () => {
        nav.classList.toggle('active');
        toggle.classList.toggle('active');
      });
    }
  }

  setupFilters() {
    document.querySelectorAll('.filter-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        document.querySelectorAll('.filter-btn').forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        this.currentCategory = btn.dataset.category;
        this.renderMovies();
        this.updateTheme(this.currentCategory);
      });
    });
  }

  setupSearch() {
    const searchInput = document.getElementById('movie-search');
    if (searchInput) {
      searchInput.addEventListener('input', () => this.renderMovies());
    }
  }

  updateTheme(category) {
    document.body.classList.remove('theme-drama','theme-comedy','theme-romance','theme-sci-fi','theme-adventure','theme-thriller');
    if (category !== 'All') document.body.classList.add(`theme-${category.toLowerCase()}`);
  }

  renderMovies() {
    const movies = DataService.getMovies();
    const container = document.getElementById('explore-movies-list');
    container.innerHTML = '';

    const searchVal = (document.getElementById('movie-search')?.value || '').toLowerCase();

    let filtered = this.currentCategory === 'All'
      ? movies
      : movies.filter(m => m.genre.includes(this.currentCategory));

    if (searchVal) {
      filtered = filtered.filter(m =>
        m.title.toLowerCase().includes(searchVal) ||
        m.genre.toLowerCase().includes(searchVal) ||
        (m.cast && m.cast.some(c => c.toLowerCase().includes(searchVal)))
      );
    }

    filtered.forEach(movie => {
      const card = document.createElement('div');
      card.className = 'movie-card';
      card.onclick = () => this.selectMovie(movie.id);
      card.innerHTML = `
        <img src="${movie.posterUrl}" class="movie-poster" alt="${movie.title} poster">
        <div class="movie-info">
          <span class="movie-genre" style="color:${movie.accentColor}">${movie.genre}</span>
          <h3 class="movie-card-title">${movie.title}</h3>
          <div class="movie-meta"><span>${movie.runtime}</span><span>${movie.rating}</span></div>
          <div class="movie-card-btn"><button class="btn-gold" style="width:100%">View Details</button></div>
        </div>
      `;
      container.appendChild(card);
    });

    if (filtered.length === 0) {
      container.innerHTML = `<p style="grid-column:1/-1;text-align:center;color:var(--text-muted);padding:100px;">No movies found.</p>`;
    }
  }

  selectMovie(id) {
    this.selectedMovieId = id;
    const movie = DataService.getMovieById(id);
    const detailView = document.getElementById('detail-view');

    document.getElementById('detail-banner-bg').style.backgroundImage = `url("${movie.coverUrl}")`;
    document.getElementById('detail-poster-img').src = movie.posterUrl;
    document.getElementById('detail-poster-img').alt = movie.title + ' poster';
    document.getElementById('detail-title').innerText = movie.title;
    document.getElementById('detail-runtime').innerText = movie.runtime;
    document.getElementById('detail-genre').innerText = movie.genre;
    document.getElementById('detail-rating').innerText = movie.rating;
    document.getElementById('detail-synopsis').innerText = movie.synopsis;
    document.getElementById('detail-director').innerHTML = `<strong>Director:</strong> ${movie.director}`;
    document.getElementById('detail-writer').innerHTML = `<strong>Writer:</strong> ${movie.writer}`;
    document.getElementById('detail-cast').innerHTML = `<strong>Stars:</strong> ${movie.cast.join(', ')}`;

    const releaseEl = document.getElementById('detail-release');
    const bookBar = document.querySelector('.sticky-book-bar');
    if (movie.status === 'coming-soon' && movie.releaseDate) {
      releaseEl.innerHTML = `<strong>Release Date:</strong> ${movie.releaseDate}`;
      releaseEl.style.display = 'block';
      if (bookBar) bookBar.style.display = 'none';
    } else {
      releaseEl.style.display = 'none';
      if (bookBar) bookBar.style.display = 'flex';
    }

    // store trailer
    this._currentTrailerUrl = movie.trailerUrl || null;

    detailView.classList.add('active');
    detailView.style.display = 'block';
    setTimeout(() => detailView.style.opacity = 1, 50);
    document.body.style.overflow = 'hidden';

    document.getElementById('book-now-btn').onclick = () => {
      window.location.href = `index.html#book-${id}`;
    };
  }

  openTrailerModal() {
    if (!this._currentTrailerUrl) { alert('Trailer not available yet.'); return; }
    const modal = document.getElementById('trailer-modal');
    const iframe = document.getElementById('trailer-iframe');
    iframe.src = this._currentTrailerUrl + '?autoplay=1&rel=0';
    modal.style.display = 'flex';
    setTimeout(() => modal.classList.add('active'), 10);
  }

  closeTrailerModal() {
    const modal = document.getElementById('trailer-modal');
    const iframe = document.getElementById('trailer-iframe');
    modal.classList.remove('active');
    setTimeout(() => { modal.style.display = 'none'; iframe.src = ''; }, 400);
  }

  closeDetail() {
    const detailView = document.getElementById('detail-view');
    detailView.style.opacity = 0;
    setTimeout(() => {
      detailView.classList.remove('active');
      detailView.style.display = 'none';
      document.body.style.overflow = 'auto';
    }, 500);
  }
}

const moviesApp = new MoviesApp();
