/**
 * Admin Dashboard JavaScript
 * Olimpiade Sains FST Unpatti 2026
 */

// Check authentication on load
document.addEventListener('DOMContentLoaded', async function() {
    console.log('Admin page loaded');
    
    await checkAuth();
    loadDashboardStats();
    loadParticipants();
    loadHeroImages();
    
    // Setup navigation click handlers
    document.querySelectorAll('.nav-link').forEach(link => {
        link.addEventListener('click', function(e) {
            e.preventDefault();
            const section = this.getAttribute('data-section');
            console.log('Nav clicked:', section);
            showSection(section);
        });
    });
    
    // Setup logout button
    const logoutBtn = document.getElementById('logoutBtn');
    if (logoutBtn) {
        logoutBtn.addEventListener('click', function(e) {
            e.preventDefault();
            logout();
        });
        console.log('✅ Logout button listener attached');
    } else {
        console.warn('⚠️ Logout button not found');
    }
    
    // Setup mobile menu toggle
    const toggleBtn = document.getElementById('toggleSidebarBtn');
    if (toggleBtn) {
        toggleBtn.addEventListener('click', toggleSidebar);
    }
    
    // Setup export CSV button
    const exportBtn = document.getElementById('exportBtn');
    if (exportBtn) {
        exportBtn.addEventListener('click', exportParticipants);
        console.log('✅ Export CSV button listener attached');
    }
    
    // Setup filter change handlers
    const filterStatus = document.getElementById('filterStatus');
    const filterKategori = document.getElementById('filterKategori');
    const searchPeserta = document.getElementById('searchPeserta');
    
    if (filterStatus) {
        filterStatus.addEventListener('change', filterParticipants);
    }
    if (filterKategori) {
        filterKategori.addEventListener('change', filterParticipants);
    }
    if (searchPeserta) {
        searchPeserta.addEventListener('input', filterParticipants);
    }
    
    // Setup add hero image button
    const addHeroImageBtn = document.getElementById('addHeroImageBtn');
    if (addHeroImageBtn) {
        addHeroImageBtn.addEventListener('click', showAddHeroImageModal);
    }
    
    // Setup modal close buttons
    document.querySelectorAll('.btn-close').forEach(btn => {
        btn.addEventListener('click', function() {
            const modalId = this.getAttribute('data-modal');
            if (modalId) {
                closeModal(modalId);
            }
        });
    });
    
    // Close modal when clicking outside
    document.querySelectorAll('.modal').forEach(modal => {
        modal.addEventListener('click', function(e) {
            if (e.target === this) {
                this.classList.remove('active');
            }
        });
    });
    
    console.log('Event listeners attached');
});

// ========================================
// Authentication
// ========================================
async function checkAuth() {
    try {
        const response = await fetch('/api/auth/check');
        const result = await response.json();
        
        if (!result.authenticated) {
            window.location.href = '/admin/login';
            return;
        }
        
        // Set admin name
        if (result.data && result.data.nama_lengkap) {
            document.getElementById('adminName').textContent = result.data.nama_lengkap;
        }
        
        // Hide admin-only features for panitia
        if (result.data && result.data.role === 'panitia') {
            console.log('User is panitia, hiding admin-only features');
            
            // Hide Settings menu
            const settingsLink = document.querySelector('[data-section="settings"]');
            if (settingsLink) {
                settingsLink.style.display = 'none';
            }
            
            // Hide Hero Images menu
            const heroLink = document.querySelector('[data-section="hero-images"]');
            if (heroLink) {
                heroLink.style.display = 'none';
            }
            
            console.log('Admin-only features hidden for panitia');
        }
    } catch (error) {
        console.error('Auth check error:', error);
        window.location.href = '/admin/login';
    }
}

async function logout() {
    if (!confirm('Apakah Anda yakin ingin logout?')) return;
    
    try {
        await fetch('/api/auth/logout', { method: 'POST' });
        window.location.href = '/admin/login';
    } catch (error) {
        console.error('Logout error:', error);
        alert('Logout gagal. Silakan coba lagi.');
    }
}

// ========================================
// Navigation
// ========================================
function showSection(sectionName) {
    console.log('Switching to section:', sectionName);
    
    // Hide all sections
    document.querySelectorAll('.content-section').forEach(section => {
        section.classList.remove('active');
    });
    
    // Remove active from all nav links
    document.querySelectorAll('.nav-link').forEach(link => {
        link.classList.remove('active');
    });
    
    // Show selected section
    const targetSection = document.getElementById(`section-${sectionName}`);
    if (targetSection) {
        targetSection.classList.add('active');
        console.log('Section activated:', sectionName);
    } else {
        console.error('Section not found:', `section-${sectionName}`);
    }
    
    // Set active nav link
    const activeLink = document.querySelector(`a[href="#${sectionName}"]`);
    if (activeLink) {
        activeLink.classList.add('active');
    }
    
    // Load data for section
    if (sectionName === 'dashboard') {
        loadDashboardStats();
    } else if (sectionName === 'participants') {
        loadParticipants();
    } else if (sectionName === 'hero-images') {
        loadHeroImages();
    }
}

function toggleSidebar() {
    document.getElementById('sidebar').classList.toggle('active');
}

// ========================================
// Dashboard Statistics
// ========================================
async function loadDashboardStats() {
    try {
        const response = await fetch('/api/admin/dashboard/stats');
        const result = await response.json();
        
        if (result.success) {
            const stats = result.data;
            document.getElementById('totalPeserta').textContent = stats.total_peserta || 0;
            document.getElementById('totalPending').textContent = stats.pending || 0;
            document.getElementById('totalConfirmed').textContent = stats.confirmed || 0;
            document.getElementById('totalRejected').textContent = stats.rejected || 0;
            document.getElementById('totalSD').textContent = stats.total_sd || 0;
            document.getElementById('totalSMP').textContent = stats.total_smp || 0;
            document.getElementById('totalSMA').textContent = stats.total_sma || 0;
        }
    } catch (error) {
        console.error('Error loading dashboard stats:', error);
    }
}

// ========================================
// Participants Management
// ========================================
let allParticipantsData = [];

async function loadParticipants() {
    const tableBody = document.getElementById('participantsTableBody');
    tableBody.innerHTML = '<tr><td colspan="8" class="text-center"><i class="fas fa-spinner fa-spin"></i> Memuat data...</td></tr>';
    
    try {
        const response = await fetch('/api/admin/participants');
        const result = await response.json();
        
        if (result.success) {
            allParticipantsData = result.data;
            renderParticipantsTable(result.data);
        } else {
            throw new Error(result.message);
        }
    } catch (error) {
        console.error('Error loading participants:', error);
        tableBody.innerHTML = '<tr><td colspan="8" class="text-center">Gagal memuat data peserta</td></tr>';
    }
}

function renderParticipantsTable(participants) {
    const tableBody = document.getElementById('participantsTableBody');
    
    if (participants.length === 0) {
        tableBody.innerHTML = '<tr><td colspan="8" class="text-center">Tidak ada data peserta</td></tr>';
        return;
    }
    
    tableBody.innerHTML = participants.map(p => `
        <tr>
            <td>${p.id}</td>
            <td>${escapeHtml(p.nama_lengkap)}</td>
            <td>${escapeHtml(p.nisn)}</td>
            <td>${escapeHtml(p.sekolah)}</td>
            <td><strong>${p.kategori}</strong></td>
            <td><span class="status-badge status-${p.status}">${getStatusText(p.status)}</span></td>
            <td>${formatDate(p.created_at)}</td>
            <td>
                <button class="btn btn-primary btn-sm" onclick="viewParticipantDetail(${p.id})">
                    <i class="fas fa-eye"></i> Detail
                </button>
            </td>
        </tr>
    `).join('');
}

function filterParticipants() {
    const status = document.getElementById('filterStatus').value;
    const kategori = document.getElementById('filterKategori').value;
    const search = document.getElementById('searchPeserta').value.toLowerCase();
    
    let filtered = allParticipantsData;
    
    if (status) {
        filtered = filtered.filter(p => p.status === status);
    }
    
    if (kategori) {
        filtered = filtered.filter(p => p.kategori === kategori);
    }
    
    if (search) {
        filtered = filtered.filter(p => 
            p.nama_lengkap.toLowerCase().includes(search) ||
            p.sekolah.toLowerCase().includes(search) ||
            p.nisn.includes(search)
        );
    }
    
    renderParticipantsTable(filtered);
}

async function viewParticipantDetail(id) {
    try {
        const response = await fetch(`/api/admin/participants/${id}`);
        const result = await response.json();
        
        if (result.success) {
            showParticipantDetailModal(result.data);
        } else {
            throw new Error(result.message);
        }
    } catch (error) {
        console.error('Error loading participant detail:', error);
        alert('Gagal memuat detail peserta');
    }
}

function showParticipantDetailModal(peserta) {
    const modalBody = document.getElementById('participantDetailBody');
    
    modalBody.innerHTML = `
        <div class="participant-detail-grid">
            <div class="detail-item">
                <label>Nama Lengkap</label>
                <p>${escapeHtml(peserta.nama_lengkap)}</p>
            </div>
            <div class="detail-item">
                <label>NISN</label>
                <p>${escapeHtml(peserta.nisn)}</p>
            </div>
            <div class="detail-item">
                <label>Sekolah</label>
                <p>${escapeHtml(peserta.sekolah)}</p>
            </div>
            <div class="detail-item">
                <label>Kategori</label>
                <p><strong>${peserta.kategori}</strong></p>
            </div>
            <div class="detail-item">
                <label>Email</label>
                <p>${escapeHtml(peserta.email)}</p>
            </div>
            <div class="detail-item">
                <label>No. WhatsApp</label>
                <p>${escapeHtml(peserta.no_wa)}</p>
            </div>
            <div class="detail-item">
                <label>Status</label>
                <p><span class="status-badge status-${peserta.status}">${getStatusText(peserta.status)}</span></p>
            </div>
            <div class="detail-item">
                <label>Tanggal Daftar</label>
                <p>${formatDate(peserta.created_at)}</p>
            </div>
        </div>
        
        <h3>Dokumen Upload</h3>
        <div class="files-grid">
            <div class="file-preview">
                <img src="/${peserta.foto_path}" alt="Foto" onclick="window.open('/${peserta.foto_path}', '_blank')">
                <p>Foto Diri</p>
            </div>
            <div class="file-preview">
                <img src="/${peserta.kartu_pelajar_path}" alt="Kartu Pelajar" onclick="window.open('/${peserta.kartu_pelajar_path}', '_blank')">
                <p>Kartu Pelajar</p>
            </div>
            <div class="file-preview">
                <img src="/${peserta.bukti_bayar_path}" alt="Bukti Bayar" onclick="window.open('/${peserta.bukti_bayar_path}', '_blank')">
                <p>Bukti Pembayaran</p>
            </div>
        </div>
        
        ${peserta.alasan_penolakan ? `
            <div class="alert alert-error">
                <strong>Alasan Penolakan:</strong> ${escapeHtml(peserta.alasan_penolakan)}
            </div>
        ` : ''}
        
        ${peserta.status === 'pending' ? `
            <div class="verification-actions">
                <button class="btn btn-success" onclick="verifyParticipant(${peserta.id}, 'confirmed')">
                    <i class="fas fa-check"></i> Terima
                </button>
                <button class="btn btn-danger" onclick="showRejectModal(${peserta.id})">
                    <i class="fas fa-times"></i> Tolak
                </button>
            </div>
        ` : ''}
    `;
    
    openModal('participantModal');
}

async function verifyParticipant(id, status) {
    if (!confirm(`Apakah Anda yakin ingin ${status === 'confirmed' ? 'menerima' : 'menolak'} peserta ini?`)) {
        return;
    }
    
    try {
        const response = await fetch(`/api/admin/participants/${id}/verify`, {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ status })
        });
        
        const result = await response.json();
        
        if (result.success) {
            alert(result.message);
            closeModal('participantModal');
            loadParticipants();
            loadDashboardStats();
        } else {
            throw new Error(result.message);
        }
    } catch (error) {
        console.error('Error verifying participant:', error);
        alert('Gagal memverifikasi peserta: ' + error.message);
    }
}

function showRejectModal(id) {
    const alasan = prompt('Masukkan alasan penolakan:');
    if (!alasan || alasan.trim() === '') {
        alert('Alasan penolakan harus diisi');
        return;
    }
    
    verifyParticipantWithReason(id, 'rejected', alasan);
}

async function verifyParticipantWithReason(id, status, alasan) {
    try {
        const response = await fetch(`/api/admin/participants/${id}/verify`, {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ status, alasan_penolakan: alasan })
        });
        
        const result = await response.json();
        
        if (result.success) {
            alert(result.message);
            closeModal('participantModal');
            loadParticipants();
            loadDashboardStats();
        } else {
            throw new Error(result.message);
        }
    } catch (error) {
        console.error('Error verifying participant:', error);
        alert('Gagal memverifikasi peserta: ' + error.message);
    }
}

async function exportParticipants() {
    try {
        const status = document.getElementById('filterStatus').value;
        const kategori = document.getElementById('filterKategori').value;
        
        // Build URL with query parameters
        let url = '/api/admin/participants/export/csv';
        const params = new URLSearchParams();
        
        if (status) params.append('status', status);
        if (kategori) params.append('kategori', kategori);
        
        const queryString = params.toString();
        if (queryString) {
            url += '?' + queryString;
        }
        
        console.log('Exporting CSV from:', url);
        
        // Show loading notification
        showAlert('Mengekspor data peserta...', 'info', 'Export CSV');
        
        // Trigger download
        window.location.href = url;
        
        // Show success notification after a short delay
        setTimeout(() => {
            showAlert('Data berhasil diekspor ke file CSV!', 'success', 'Berhasil');
        }, 1000);
        
    } catch (error) {
        console.error('Export error:', error);
        showAlert('Gagal mengekspor data: ' + error.message, 'error', 'Error');
    }
}

// ========================================
// Hero Images Management
// ========================================
async function loadHeroImages() {
    const grid = document.getElementById('heroImagesGrid');
    grid.innerHTML = '<div class="text-center"><i class="fas fa-spinner fa-spin"></i> Memuat gambar...</div>';
    
    try {
        const response = await fetch('/api/admin/hero-images');
        const result = await response.json();
        
        if (result.success) {
            renderHeroImages(result.data);
        } else {
            throw new Error(result.message);
        }
    } catch (error) {
        console.error('Error loading hero images:', error);
        grid.innerHTML = '<div class="text-center">Gagal memuat gambar</div>';
    }
}

function renderHeroImages(images) {
    const grid = document.getElementById('heroImagesGrid');
    
    if (images.length === 0) {
        grid.innerHTML = '<div class="text-center">Belum ada gambar hero</div>';
        return;
    }
    
    grid.innerHTML = images.map(img => `
        <div class="hero-image-card">
            <img src="${img.gambar_path}" alt="${escapeHtml(img.judul)}">
            <div class="hero-image-info">
                <h3>${escapeHtml(img.judul)}</h3>
                <p>${escapeHtml(img.deskripsi || '')}</p>
                <p><small>Urutan: ${img.urutan} | ${img.aktif ? 'Aktif' : 'Nonaktif'}</small></p>
                <div class="hero-image-actions">
                    <button class="btn btn-danger btn-sm" onclick="deleteHeroImage(${img.id})">
                        <i class="fas fa-trash"></i> Hapus
                    </button>
                </div>
            </div>
        </div>
    `).join('');
}

function showAddHeroImageModal() {
    document.getElementById('addHeroImageForm').reset();
    openModal('addHeroImageModal');
}

document.getElementById('addHeroImageForm').addEventListener('submit', async function(e) {
    e.preventDefault();
    
    const formData = new FormData(this);
    
    try {
        const response = await fetch('/api/admin/hero-images', {
            method: 'POST',
            body: formData
        });
        
        const result = await response.json();
        
        if (result.success) {
            alert(result.message);
            closeModal('addHeroImageModal');
            loadHeroImages();
        } else {
            throw new Error(result.message);
        }
    } catch (error) {
        console.error('Error adding hero image:', error);
        alert('Gagal menambahkan gambar: ' + error.message);
    }
});

async function deleteHeroImage(id) {
    if (!confirm('Apakah Anda yakin ingin menghapus gambar ini?')) return;
    
    try {
        const response = await fetch(`/api/admin/hero-images/${id}`, {
            method: 'DELETE'
        });
        
        const result = await response.json();
        
        if (result.success) {
            alert(result.message);
            loadHeroImages();
        } else {
            throw new Error(result.message);
        }
    } catch (error) {
        console.error('Error deleting hero image:', error);
        alert('Gagal menghapus gambar: ' + error.message);
    }
}

// ========================================
// Settings - Change Password
// ========================================
document.getElementById('changePasswordForm').addEventListener('submit', async function(e) {
    e.preventDefault();
    
    const currentPassword = document.getElementById('currentPassword').value;
    const newPassword = document.getElementById('newPassword').value;
    const confirmPassword = document.getElementById('confirmPassword').value;
    
    if (newPassword !== confirmPassword) {
        alert('Password baru dan konfirmasi password tidak cocok');
        return;
    }
    
    try {
        const response = await fetch('/api/auth/change-password', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ currentPassword, newPassword })
        });
        
        const result = await response.json();
        
        if (result.success) {
            alert(result.message);
            this.reset();
        } else {
            throw new Error(result.message);
        }
    } catch (error) {
        console.error('Error changing password:', error);
        alert('Gagal mengganti password: ' + error.message);
    }
});

// ========================================
// Modal Functions
// ========================================
function openModal(modalId) {
    document.getElementById(modalId).classList.add('active');
    document.body.style.overflow = 'hidden';
}

function closeModal(modalId) {
    document.getElementById(modalId).classList.remove('active');
    document.body.style.overflow = 'auto';
}

// ========================================
// Utility Functions
// ========================================
function escapeHtml(text) {
    if (!text) return '';
    const map = {
        '&': '&amp;',
        '<': '&lt;',
        '>': '&gt;',
        '"': '&quot;',
        "'": '&#039;'
    };
    return text.toString().replace(/[&<>"']/g, m => map[m]);
}

function formatDate(dateString) {
    const date = new Date(dateString);
    return date.toLocaleDateString('id-ID', {
        year: 'numeric',
        month: 'long',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
    });
}

function getStatusText(status) {
    const statusMap = {
        'pending': 'Pending',
        'confirmed': 'Terkonfirmasi',
        'rejected': 'Ditolak'
    };
    return statusMap[status] || status;
}


// ========================================
// Settings Tabs Navigation
// ========================================
function showSettingsTab(tabName) {
    console.log('Switching to settings tab:', tabName);
    
    // Hide all tab contents
    document.querySelectorAll('.settings-tab-content').forEach(content => {
        content.classList.remove('active');
    });
    
    // Remove active from all tab buttons
    document.querySelectorAll('.settings-tab-btn').forEach(btn => {
        btn.classList.remove('active');
    });
    
    // Show selected tab
    const targetTab = document.getElementById(`tab-${tabName}`);
    if (targetTab) {
        targetTab.classList.add('active');
        console.log('Tab activated:', tabName);
    }
    
    // Set active tab button
    const activeBtn = document.querySelector(`[data-tab="${tabName}"]`);
    if (activeBtn) {
        activeBtn.classList.add('active');
    }
    
    // Load data for tab
    if (tabName === 'panitia') {
        loadPanitia();
    } else if (tabName === 'content') {
        loadContent();
    } else if (tabName === 'logos') {
        loadLogos();
    }
}

// Setup settings tabs event listeners
document.addEventListener('DOMContentLoaded', function() {
    document.querySelectorAll('.settings-tab-btn').forEach(btn => {
        btn.addEventListener('click', function() {
            const tabName = this.getAttribute('data-tab');
            showSettingsTab(tabName);
        });
    });
});

// ========================================
// Panitia Management
// ========================================
async function loadPanitia() {
    const tableBody = document.getElementById('panitiaTableBody');
    tableBody.innerHTML = '<tr><td colspan="5" class="text-center"><i class="fas fa-spinner fa-spin"></i> Memuat data...</td></tr>';
    
    try {
        const response = await fetch('/api/admin/panitia');
        const result = await response.json();
        
        if (result.success) {
            renderPanitiaTable(result.data);
        } else {
            throw new Error(result.message);
        }
    } catch (error) {
        console.error('Error loading panitia:', error);
        tableBody.innerHTML = '<tr><td colspan="5" class="text-center text-danger">Gagal memuat data panitia</td></tr>';
    }
}

function renderPanitiaTable(panitiaList) {
    const tableBody = document.getElementById('panitiaTableBody');
    
    if (panitiaList.length === 0) {
        tableBody.innerHTML = '<tr><td colspan="5" class="text-center">Belum ada akun panitia</td></tr>';
        return;
    }
    
    tableBody.innerHTML = panitiaList.map(p => `
        <tr>
            <td>${escapeHtml(p.username)}</td>
            <td>${escapeHtml(p.nama_lengkap)}</td>
            <td>${escapeHtml(p.email || '-')}</td>
            <td><span class="status-badge ${p.status === 'active' ? 'status-confirmed' : 'status-rejected'}">${p.status === 'active' ? 'Aktif' : 'Nonaktif'}</span></td>
            <td>
                <button class="btn btn-primary btn-sm" onclick="editPanitia(${p.id})">
                    <i class="fas fa-edit"></i> Edit
                </button>
                <button class="btn btn-warning btn-sm" onclick="togglePanitiaStatus(${p.id})">
                    <i class="fas fa-toggle-on"></i> Toggle
                </button>
                <button class="btn btn-danger btn-sm" onclick="deletePanitia(${p.id}, '${escapeHtml(p.username)}')">
                    <i class="fas fa-trash"></i> Hapus
                </button>
            </td>
        </tr>
    `).join('');
}

// Add Panitia button handler
document.addEventListener('DOMContentLoaded', function() {
    const addPanitiaBtn = document.getElementById('addPanitiaBtn');
    if (addPanitiaBtn) {
        addPanitiaBtn.addEventListener('click', showAddPanitiaModal);
    }
    
    // Panitia form submit handler
    const panitiaForm = document.getElementById('panitiaForm');
    if (panitiaForm) {
        panitiaForm.addEventListener('submit', handlePanitiaFormSubmit);
    }
});

function showAddPanitiaModal() {
    document.getElementById('panitiaModalTitle').textContent = 'Tambah Panitia';
    document.getElementById('panitiaForm').reset();
    document.getElementById('panitiaId').value = '';
    document.getElementById('panitiaUsername').disabled = false;
    document.getElementById('panitiaPassword').required = true;
    document.getElementById('passwordRequired').style.display = 'inline';
    document.getElementById('passwordNote').textContent = 'Minimal 6 karakter';
    openModal('panitiaModal');
}

async function handlePanitiaFormSubmit(e) {
    e.preventDefault();
    
    const id = document.getElementById('panitiaId').value;
    const username = document.getElementById('panitiaUsername').value;
    const nama_lengkap = document.getElementById('panitiaNamaLengkap').value;
    const email = document.getElementById('panitiaEmail').value;
    const password = document.getElementById('panitiaPassword').value;
    const status = document.getElementById('panitiaAktif').checked ? 'active' : 'inactive';
    
    const data = { username, nama_lengkap, email, status };
    if (password) data.password = password;
    
    try {
        const url = id ? `/api/admin/panitia/${id}` : '/api/admin/panitia';
        const method = id ? 'PUT' : 'POST';
        
        const response = await fetch(url, {
            method,
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(data)
        });
        
        const result = await response.json();
        
        if (result.success) {
            alert(result.message);
            closeModal('panitiaModal');
            loadPanitia();
        } else {
            throw new Error(result.message);
        }
    } catch (error) {
        console.error('Error saving panitia:', error);
        alert('Gagal menyimpan data panitia: ' + error.message);
    }
}

async function editPanitia(id) {
    try {
        const response = await fetch('/api/admin/panitia');
        const result = await response.json();
        
        if (result.success) {
            const panitia = result.data.find(p => p.id === id);
            if (panitia) {
                document.getElementById('panitiaModalTitle').textContent = 'Edit Panitia';
                document.getElementById('panitiaId').value = panitia.id;
                document.getElementById('panitiaUsername').value = panitia.username;
                document.getElementById('panitiaUsername').disabled = true;
                document.getElementById('panitiaNamaLengkap').value = panitia.nama_lengkap;
                document.getElementById('panitiaEmail').value = panitia.email || '';
                document.getElementById('panitiaPassword').value = '';
                document.getElementById('panitiaPassword').required = false;
                document.getElementById('passwordRequired').style.display = 'none';
                document.getElementById('passwordNote').textContent = 'Kosongkan jika tidak ingin mengubah password';
                document.getElementById('panitiaAktif').checked = panitia.status === 'active';
                openModal('panitiaModal');
            }
        }
    } catch (error) {
        console.error('Error loading panitia detail:', error);
        alert('Gagal memuat data panitia');
    }
}

async function togglePanitiaStatus(id) {
    if (!confirm('Apakah Anda yakin ingin mengubah status panitia ini?')) return;
    
    try {
        const response = await fetch(`/api/admin/panitia/${id}/toggle`, {
            method: 'PUT'
        });
        
        const result = await response.json();
        
        if (result.success) {
            alert(result.message);
            loadPanitia();
        } else {
            throw new Error(result.message);
        }
    } catch (error) {
        console.error('Error toggling panitia status:', error);
        alert('Gagal mengubah status: ' + error.message);
    }
}

async function deletePanitia(id, username) {
    if (!confirm(`Apakah Anda yakin ingin menghapus akun panitia "${username}"?`)) return;
    
    try {
        const response = await fetch(`/api/admin/panitia/${id}`, {
            method: 'DELETE'
        });
        
        const result = await response.json();
        
        if (result.success) {
            alert(result.message);
            loadPanitia();
        } else {
            throw new Error(result.message);
        }
    } catch (error) {
        console.error('Error deleting panitia:', error);
        alert('Gagal menghapus panitia: ' + error.message);
    }
}

// ========================================
// Content Management
// ========================================
async function loadContent() {
    const contentArea = document.getElementById('contentManagementArea');
    contentArea.innerHTML = '<div class="text-center"><i class="fas fa-spinner fa-spin"></i> Memuat konten...</div>';
    
    try {
        const response = await fetch('/api/admin/content');
        const result = await response.json();
        
        if (result.success) {
            renderContentManagement(result.data);
        } else {
            throw new Error(result.message);
        }
    } catch (error) {
        console.error('Error loading content:', error);
        contentArea.innerHTML = '<div class="text-center text-danger">Gagal memuat konten</div>';
    }
}

function renderContentManagement(contentList) {
    const contentArea = document.getElementById('contentManagementArea');
    
    if (contentList.length === 0) {
        contentArea.innerHTML = '<div class="text-center">Belum ada konten</div>';
        return;
    }
    
    contentArea.innerHTML = contentList.map(content => `
        <div class="content-section-group" style="margin-bottom: 30px; padding: 20px; background: #f8f9fa; border-radius: 8px;">
            <h3 style="margin-bottom: 15px; color: #333;">${getSectionTitle(content.section)}</h3>
            <div class="content-items">
                <div class="form-group">
                    <label>Judul</label>
                    <input type="text" class="form-control" id="content-judul-${content.id}" value="${escapeHtml(content.judul || '')}">
                </div>
                <div class="form-group">
                    <label>Subjudul</label>
                    <input type="text" class="form-control" id="content-subjudul-${content.id}" value="${escapeHtml(content.subjudul || '')}">
                </div>
                <div class="form-group">
                    <label>Deskripsi</label>
                    <textarea class="form-control" id="content-deskripsi-${content.id}" rows="3">${escapeHtml(content.deskripsi || '')}</textarea>
                </div>
                <button class="btn btn-primary" onclick="updateContent(${content.id})">
                    <i class="fas fa-save"></i> Simpan
                </button>
            </div>
        </div>
    `).join('');
}

function getSectionTitle(section) {
    const titles = {
        'hero': 'Hero Section',
        'pendaftaran': 'Pendaftaran Section',
        'peserta': 'Peserta Section'
    };
    return titles[section] || section;
}

async function updateContent(id) {
    const judul = document.getElementById(`content-judul-${id}`).value;
    const subjudul = document.getElementById(`content-subjudul-${id}`).value;
    const deskripsi = document.getElementById(`content-deskripsi-${id}`).value;
    
    try {
        const response = await fetch(`/api/admin/content/${id}`, {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ judul, subjudul, deskripsi })
        });
        
        const result = await response.json();
        
        if (result.success) {
            alert(result.message);
        } else {
            throw new Error(result.message);
        }
    } catch (error) {
        console.error('Error updating content:', error);
        alert('Gagal mengupdate konten: ' + error.message);
    }
}

// ========================================
// Logo Management
// ========================================
async function loadLogos() {
    const grid = document.getElementById('logosGrid');
    grid.innerHTML = '<div class="text-center"><i class="fas fa-spinner fa-spin"></i> Memuat logo...</div>';
    
    try {
        const response = await fetch('/api/admin/logos');
        const result = await response.json();
        
        if (result.success) {
            renderLogos(result.data);
        } else {
            throw new Error(result.message);
        }
    } catch (error) {
        console.error('Error loading logos:', error);
        grid.innerHTML = '<div class="text-center text-danger">Gagal memuat logo</div>';
    }
}

function renderLogos(logos) {
    const grid = document.getElementById('logosGrid');
    
    if (logos.length === 0) {
        grid.innerHTML = '<div class="text-center">Belum ada logo</div>';
        return;
    }
    
    grid.innerHTML = `
        <div style="display: grid; grid-template-columns: repeat(auto-fill, minmax(250px, 1fr)); gap: 20px;">
            ${logos.map(logo => `
                <div class="logo-card" style="border: 1px solid #ddd; border-radius: 8px; padding: 15px; background: white;">
                    <img src="${logo.logo_path}" alt="${escapeHtml(logo.nama)}" style="width: 100%; height: 150px; object-fit: contain; margin-bottom: 10px;">
                    <div class="logo-info">
                        <h4 style="margin: 10px 0; font-size: 16px;">${escapeHtml(logo.nama)}</h4>
                        <p style="color: #666; font-size: 14px; margin: 5px 0;">${escapeHtml(logo.deskripsi || '')}</p>
                        <p style="font-size: 12px; color: #999;">
                            <small>Tipe: ${logo.tipe.toUpperCase()} | ${logo.aktif ? 'Aktif' : 'Nonaktif'}</small>
                        </p>
                        <div class="logo-actions" style="margin-top: 10px;">
                            <button class="btn btn-warning btn-sm" onclick="toggleLogoStatus(${logo.id})" style="margin-right: 5px;">
                                <i class="fas fa-toggle-on"></i> Toggle
                            </button>
                            <button class="btn btn-danger btn-sm" onclick="deleteLogo(${logo.id}, '${escapeHtml(logo.nama)}')">
                                <i class="fas fa-trash"></i> Hapus
                            </button>
                        </div>
                    </div>
                </div>
            `).join('')}
        </div>
    `;
}

// Add Logo button handler
document.addEventListener('DOMContentLoaded', function() {
    const addLogoBtn = document.getElementById('addLogoBtn');
    if (addLogoBtn) {
        addLogoBtn.addEventListener('click', showAddLogoModal);
    }
    
    // Logo form submit handler
    const logoForm = document.getElementById('logoForm');
    if (logoForm) {
        logoForm.addEventListener('submit', handleLogoFormSubmit);
    }
});

function showAddLogoModal() {
    document.getElementById('logoModalTitle').textContent = 'Tambah Logo';
    document.getElementById('logoForm').reset();
    document.getElementById('logoId').value = '';
    document.getElementById('logoImage').required = true;
    document.getElementById('logoImageRequired').style.display = 'inline';
    openModal('logoModal');
}

async function handleLogoFormSubmit(e) {
    e.preventDefault();
    
    const id = document.getElementById('logoId').value;
    const formData = new FormData();
    
    formData.append('nama', document.getElementById('logoName').value);
    formData.append('deskripsi', document.getElementById('logoTitle').value);
    formData.append('tipe', document.getElementById('logoPosition').value);
    formData.append('aktif', document.getElementById('logoAktif').checked);
    
    const logoFile = document.getElementById('logoImage').files[0];
    if (logoFile) {
        formData.append('logo_image', logoFile);
    }
    
    try {
        const url = id ? `/api/admin/logos/${id}` : '/api/admin/logos';
        const method = id ? 'PUT' : 'POST';
        
        const response = await fetch(url, {
            method,
            body: formData
        });
        
        const result = await response.json();
        
        if (result.success) {
            alert(result.message);
            closeModal('logoModal');
            loadLogos();
        } else {
            throw new Error(result.message);
        }
    } catch (error) {
        console.error('Error saving logo:', error);
        alert('Gagal menyimpan logo: ' + error.message);
    }
}

async function toggleLogoStatus(id) {
    try {
        // Get current logo data
        const response = await fetch('/api/admin/logos');
        const result = await response.json();
        
        if (result.success) {
            const logo = result.data.find(l => l.id === id);
            if (logo) {
                const newStatus = !logo.aktif;
                
                const updateResponse = await fetch(`/api/admin/logos/${id}`, {
                    method: 'PUT',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ aktif: newStatus })
                });
                
                const updateResult = await updateResponse.json();
                
                if (updateResult.success) {
                    alert(`Logo berhasil diubah menjadi ${newStatus ? 'aktif' : 'nonaktif'}`);
                    loadLogos();
                } else {
                    throw new Error(updateResult.message);
                }
            }
        }
    } catch (error) {
        console.error('Error toggling logo status:', error);
        alert('Gagal mengubah status logo: ' + error.message);
    }
}

async function deleteLogo(id, nama) {
    if (!confirm(`Apakah Anda yakin ingin menghapus logo "${nama}"?`)) return;
    
    try {
        const response = await fetch(`/api/admin/logos/${id}`, {
            method: 'DELETE'
        });
        
        const result = await response.json();
        
        if (result.success) {
            alert(result.message);
            loadLogos();
        } else {
            throw new Error(result.message);
        }
    } catch (error) {
        console.error('Error deleting logo:', error);
        alert('Gagal menghapus logo: ' + error.message);
    }
}
