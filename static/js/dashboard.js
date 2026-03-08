/* ─── Dashboard JavaScript (JWT Auth + FastAPI) ───────────────────────────── */

document.addEventListener('DOMContentLoaded', () => {
    initAuthForms();
    
    // If we're on a dashboard page, init dashboard components
    if (document.getElementById('sidebar')) {
        checkAuth().then(isAuthenticated => {
            if (isAuthenticated) {
                initCharts();
                initCounters();
                initSound();
                loadUserDetails();
                
                // If on admin dashboard, load admin stats
                if (window.location.pathname === '/admin') {
                    loadAdminStats();
                }
            } else {
                window.location.href = '/login';
            }
        });
    }
});

/* ─── JWT Auth ───────────────────────────────────────────────────────────── */
function setToken(token) {
    localStorage.setItem('dashboard_token', token);
}

function getToken() {
    return localStorage.getItem('dashboard_token');
}

function removeToken() {
    localStorage.removeItem('dashboard_token');
}

function showFlash(message, category = 'info') {
    const container = document.getElementById('flash-container');
    if (!container) return;
    
    const el = document.createElement('div');
    el.className = `flash-message flash-${category}`;
    el.innerHTML = `
        <span>${message}</span>
        <button class="flash-close" onclick="this.parentElement.remove()">&times;</button>
    `;
    
    container.appendChild(el);
    setTimeout(() => {
        el.style.opacity = '0';
        el.style.transform = 'translateY(-20px)';
        setTimeout(() => el.remove(), 500);
    }, 4000);
}

async function fetchWithAuth(url, options = {}) {
    const token = getToken();
    const headers = {
        'Content-Type': 'application/json',
        ...options.headers
    };
    
    if (token) {
        headers['Authorization'] = `Bearer ${token}`;
    }
    
    const response = await fetch(url, { ...options, headers });
    
    if (response.status === 401 && window.location.pathname !== '/login') {
        removeToken();
        window.location.href = '/login';
        throw new Error('Unauthorized');
    }
    
    return response;
}

async function checkAuth() {
    const token = getToken();
    if (!token) return false;
    
    try {
        const res = await fetchWithAuth('/api/auth/me');
        return res.ok;
    } catch {
        return false;
    }
}

function logout() {
    removeToken();
    window.location.href = '/login';
}

function initAuthForms() {
    const loginForm = document.getElementById('login-form');
    if (loginForm) {
        loginForm.addEventListener('submit', async (e) => {
            e.preventDefault();
            const formBtn = document.getElementById('login-btn');
            const originalText = formBtn.innerHTML;
            formBtn.innerHTML = '<span>Signing in...</span>';
            formBtn.disabled = true;
            
            const username = document.getElementById('username').value;
            const password = document.getElementById('password').value;
            
            try {
                const res = await fetch('/api/auth/login', {
                    method: 'POST',
                    headers: {'Content-Type': 'application/json'},
                    body: JSON.stringify({ username, password })
                });
                
                const data = await res.json();
                
                if (res.ok) {
                    setToken(data.access_token);
                    if (data.user.role === 'admin') {
                        window.location.href = '/admin';
                    } else {
                        window.location.href = '/dashboard';
                    }
                } else {
                    showFlash(data.detail || 'Invalid credentials', 'error');
                }
            } catch (err) {
                showFlash('Connection error', 'error');
            } finally {
                formBtn.innerHTML = originalText;
                formBtn.disabled = false;
            }
        });
    }
    
    const signupForm = document.getElementById('signup-form');
    if (signupForm) {
        signupForm.addEventListener('submit', async (e) => {
            e.preventDefault();
            const formBtn = document.getElementById('signup-btn');
            const originalText = formBtn.innerHTML;
            formBtn.innerHTML = '<span>Creating Account...</span>';
            formBtn.disabled = true;
            
            const username = document.getElementById('username').value;
            const email = document.getElementById('email').value;
            const password = document.getElementById('password').value;
            const confirm_password = document.getElementById('confirm_password').value;
            
            if (password !== confirm_password) {
                showFlash('Passwords do not match', 'error');
                formBtn.innerHTML = originalText;
                formBtn.disabled = false;
                return;
            }
            
            try {
                const res = await fetch('/api/auth/signup', {
                    method: 'POST',
                    headers: {'Content-Type': 'application/json'},
                    body: JSON.stringify({ username, email, password, confirm_password })
                });
                
                const data = await res.json();
                
                if (res.ok) {
                    showFlash('Account created! Please sign in.', 'success');
                    setTimeout(() => window.location.href = '/login', 1500);
                } else {
                    showFlash(data.detail || 'Registration failed', 'error');
                }
            } catch (err) {
                showFlash('Connection error', 'error');
            } finally {
                formBtn.innerHTML = originalText;
                formBtn.disabled = false;
            }
        });
    }
}

async function loadUserDetails() {
    try {
        const res = await fetchWithAuth('/api/auth/me');
        if (res.ok) {
            const user = await res.json();
            
            const nameEl = document.getElementById('current-user-name');
            const welcomeEl = document.getElementById('welcome-name');
            const roleEl = document.getElementById('current-user-role');
            const avatarEl = document.getElementById('current-user-avatar');
            
            if (nameEl) nameEl.textContent = user.username;
            if (welcomeEl) welcomeEl.textContent = user.username;
            if (roleEl) {
                roleEl.textContent = user.role.charAt(0).toUpperCase() + user.role.slice(1);
                roleEl.className = `user-role role-badge role-${user.role}`;
            }
            if (avatarEl) {
                avatarEl.textContent = user.username[0].toUpperCase();
                if (user.role === 'admin') avatarEl.classList.add('admin-avatar');
            }
        }
    } catch (e) {
        console.error('Failed to load user details:', e);
    }
}

async function loadAdminStats() {
    try {
        const [statsRes, usersRes] = await Promise.all([
            fetchWithAuth('/api/dashboard/admin/stats'),
            fetchWithAuth('/api/dashboard/admin/users')
        ]);
        
        if (statsRes.ok) {
            const data = await statsRes.json();
            document.getElementById('admin-total-users').textContent = data.total_users;
            document.getElementById('admin-uptime').textContent = data.system.server_uptime;
            document.getElementById('admin-response').textContent = data.system.avg_response_time;
            document.getElementById('admin-memory').textContent = data.system.memory_usage;
        }
        
        if (usersRes.ok) {
            const users = await usersRes.json();
            document.getElementById('admin-users-count').textContent = `${users.length} Users`;
            
            const tbody = document.getElementById('admin-users-tbody');
            if (tbody) {
                tbody.innerHTML = '';
                users.forEach(user => {
                    const avatarClass = user.role === 'admin' ? 'admin-avatar' : '';
                    const date = new Date(user.created_at).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
                    
                    const tr = document.createElement('tr');
                    tr.innerHTML = `
                        <td><span class="table-id">#${user.id}</span></td>
                        <td>
                            <div class="table-user">
                                <div class="table-avatar ${avatarClass}">${user.username[0].toUpperCase()}</div>
                                <span>${user.username}</span>
                            </div>
                        </td>
                        <td>${user.email}</td>
                        <td><span class="role-badge role-${user.role}">${user.role.charAt(0).toUpperCase() + user.role.slice(1)}</span></td>
                        <td>${date}</td>
                    `;
                    tbody.appendChild(tr);
                });
            }
        }
    } catch (err) {
        console.error('Failed to load admin dashboard data:', err);
    }
}

/* ─── Chart Initialization ─────────────────────────────────────────────────── */
async function initCharts() {
    try {
        const response = await fetchWithAuth('/api/dashboard/chart-data');
        const data = await response.json();

        Chart.defaults.color = '#9ca3af';
        Chart.defaults.borderColor = 'rgba(255, 255, 255, 0.06)';
        Chart.defaults.font.family = "'Inter', sans-serif";

        createRevenueChart(data.revenue);
        createCategoryChart(data.categories);
        createUsersChart(data.monthly_users);
        createPerformanceChart(data.performance);
    } catch (err) {
        console.error('Failed to load chart data:', err);
    }
}

function createRevenueChart(data) {
    const canvas = document.getElementById('revenueChart');
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    const gradient = ctx.createLinearGradient(0, 0, 0, 300);
    gradient.addColorStop(0, 'rgba(99, 102, 241, 0.3)');
    gradient.addColorStop(1, 'rgba(99, 102, 241, 0.0)');

    new Chart(ctx, {
        type: 'line',
        data: {
            labels: data.labels,
            datasets: [{
                label: 'Revenue ($)',
                data: data.values,
                borderColor: '#6366f1',
                backgroundColor: gradient,
                fill: true,
                tension: 0.4,
                pointRadius: 4,
                pointHoverRadius: 7,
                pointBackgroundColor: '#6366f1',
                pointBorderColor: '#0a0a1a',
                pointBorderWidth: 2,
                borderWidth: 2.5
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: { display: false },
                tooltip: {
                    backgroundColor: 'rgba(10, 10, 26, 0.9)',
                    titleColor: '#f0f0f5',
                    bodyColor: '#9ca3af',
                    borderColor: 'rgba(99, 102, 241, 0.3)',
                    borderWidth: 1,
                    padding: 12,
                    cornerRadius: 8,
                    displayColors: false,
                    callbacks: {
                        label: ctx => `$${ctx.parsed.y.toLocaleString()}`
                    }
                }
            },
            scales: {
                y: {
                    beginAtZero: true,
                    grid: { color: 'rgba(255,255,255,0.04)' },
                    ticks: {
                        callback: v => '$' + (v / 1000) + 'k',
                        font: { size: 11 }
                    }
                },
                x: {
                    grid: { display: false },
                    ticks: { font: { size: 11 } }
                }
            },
            interaction: { intersect: false, mode: 'index' }
        }
    });
}

function createCategoryChart(data) {
    const canvas = document.getElementById('categoryChart');
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    new Chart(ctx, {
        type: 'doughnut',
        data: {
            labels: data.labels,
            datasets: [{
                data: data.values,
                backgroundColor: [
                    '#6366f1',
                    '#a855f7',
                    '#ec4899',
                    '#06b6d4',
                    '#10b981'
                ],
                borderColor: '#0a0a1a',
                borderWidth: 3,
                hoverBorderColor: '#0a0a1a',
                hoverOffset: 8
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            cutout: '65%',
            plugins: {
                legend: {
                    position: 'bottom',
                    labels: {
                        padding: 16,
                        usePointStyle: true,
                        pointStyle: 'circle',
                        font: { size: 11, weight: 500 }
                    }
                },
                tooltip: {
                    backgroundColor: 'rgba(10, 10, 26, 0.9)',
                    titleColor: '#f0f0f5',
                    bodyColor: '#9ca3af',
                    borderColor: 'rgba(99, 102, 241, 0.3)',
                    borderWidth: 1,
                    padding: 12,
                    cornerRadius: 8,
                    callbacks: {
                        label: ctx => ` ${ctx.label}: ${ctx.parsed}%`
                    }
                }
            }
        }
    });
}

function createUsersChart(data) {
    const canvas = document.getElementById('usersChart');
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    const gradient = ctx.createLinearGradient(0, 0, 0, 300);
    gradient.addColorStop(0, 'rgba(16, 185, 129, 0.4)');
    gradient.addColorStop(1, 'rgba(16, 185, 129, 0.0)');

    new Chart(ctx, {
        type: 'bar',
        data: {
            labels: data.labels,
            datasets: [{
                label: 'Users',
                data: data.values,
                backgroundColor: gradient,
                borderColor: '#10b981',
                borderWidth: 1.5,
                borderRadius: 6,
                borderSkipped: false,
                hoverBackgroundColor: 'rgba(16, 185, 129, 0.5)'
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: { display: false },
                tooltip: {
                    backgroundColor: 'rgba(10, 10, 26, 0.9)',
                    titleColor: '#f0f0f5',
                    bodyColor: '#9ca3af',
                    borderColor: 'rgba(16, 185, 129, 0.3)',
                    borderWidth: 1,
                    padding: 12,
                    cornerRadius: 8,
                    displayColors: false
                }
            },
            scales: {
                y: {
                    beginAtZero: true,
                    grid: { color: 'rgba(255,255,255,0.04)' },
                    ticks: { font: { size: 11 } }
                },
                x: {
                    grid: { display: false },
                    ticks: { font: { size: 11 } }
                }
            }
        }
    });
}

function createPerformanceChart(data) {
    const canvas = document.getElementById('performanceChart');
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    new Chart(ctx, {
        type: 'radar',
        data: {
            labels: data.labels,
            datasets: [{
                label: 'Performance',
                data: data.values,
                backgroundColor: 'rgba(236, 72, 153, 0.15)',
                borderColor: '#ec4899',
                borderWidth: 2,
                pointBackgroundColor: '#ec4899',
                pointBorderColor: '#0a0a1a',
                pointBorderWidth: 2,
                pointRadius: 5,
                pointHoverRadius: 7
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: { display: false },
                tooltip: {
                    backgroundColor: 'rgba(10, 10, 26, 0.9)',
                    titleColor: '#f0f0f5',
                    bodyColor: '#9ca3af',
                    borderColor: 'rgba(236, 72, 153, 0.3)',
                    borderWidth: 1,
                    padding: 12,
                    cornerRadius: 8,
                    displayColors: false,
                    callbacks: {
                        label: ctx => `Score: ${ctx.parsed.r}`
                    }
                }
            },
            scales: {
                r: {
                    beginAtZero: true,
                    max: 100,
                    ticks: {
                        stepSize: 20,
                        display: false
                    },
                    grid: { color: 'rgba(255,255,255,0.06)' },
                    angleLines: { color: 'rgba(255,255,255,0.06)' },
                    pointLabels: {
                        color: '#9ca3af',
                        font: { size: 11, weight: 500 }
                    }
                }
            }
        }
    });
}

/* ─── Animated Counters ────────────────────────────────────────────────────── */
function initCounters() {
    const counters = document.querySelectorAll('.stat-value[data-target]');
    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                animateCounter(entry.target);
                observer.unobserve(entry.target);
            }
        });
    }, { threshold: 0.5 });

    counters.forEach(counter => observer.observe(counter));
}

function animateCounter(el) {
    const target = parseFloat(el.dataset.target);
    const prefix = el.dataset.prefix || '';
    const suffix = el.dataset.suffix || '';
    const isDecimal = target % 1 !== 0;
    const duration = 1500;
    const startTime = performance.now();

    function update(currentTime) {
        const elapsed = currentTime - startTime;
        const progress = Math.min(elapsed / duration, 1);
        const eased = 1 - Math.pow(1 - progress, 3); // easeOutCubic
        const current = target * eased;

        if (isDecimal) {
            el.textContent = prefix + current.toFixed(1) + suffix;
        } else {
            el.textContent = prefix + Math.floor(current).toLocaleString() + suffix;
        }

        if (progress < 1) {
            requestAnimationFrame(update);
        }
    }

    requestAnimationFrame(update);
}

/* ─── Sound ────────────────────────────────────────────────────────────────── */
function initSound() {
    const audio = document.getElementById('hummingbird-sound');
    const toggle = document.getElementById('sound-toggle');
    if (!audio || !toggle) return;

    let soundEnabled = true;

    const tryPlay = () => {
        if (soundEnabled) {
            audio.volume = 0.4;
            audio.play().catch(() => {});
        }
    };

    const playOnInteraction = () => {
        tryPlay();
        document.removeEventListener('click', playOnInteraction);
    };
    document.addEventListener('click', playOnInteraction);
    tryPlay();

    toggle.addEventListener('click', (e) => {
        e.stopPropagation();
        soundEnabled = !soundEnabled;
        toggle.classList.toggle('active', soundEnabled);

        if (soundEnabled) {
            audio.volume = 0.4;
            audio.play().catch(() => {});
        } else {
            audio.pause();
            audio.currentTime = 0;
        }
    });

    toggle.classList.add('active');
}
