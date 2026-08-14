/**
 * Main JavaScript - FIXED VERSION
 * Simplified and guaranteed to work
 */

console.log('=== MAIN.JS LOADING ===');

// Global variables
let currentCategory = 'ALL';

// ========================================
// WAIT FOR DOM TO BE READY
// ========================================
document.addEventListener('DOMContentLoaded', function() {
    console.log('=== DOM READY ===');
    console.log('Starting initialization...');
    
    // Initialize AOS if available
    if (typeof AOS !== 'undefined') {
        AOS.init({
            duration: 800,
            easing: 'ease-in-out',
            once: true,
            offset: 100
        });
        console.log('✅ AOS initialized');
    } else {
        console.warn('⚠️ AOS not loaded, continuing without animations');
    }
    
    // Setup all functionality
    setupMobileMenu();
    setupHeroSlider();
    setupRegistrationModal();
    setupParticipantsTable();
    setupFormSubmission();
    
    console.log('=== INITIALIZATION COMPLETE ===');
});

// ========================================
// MOBILE MENU TOGGLE
// ========================================
function setupMobileMenu() {
    console.log('Setting up mobile menu...');
    
    const mobileMenuToggle = document.getElementById('mobileMenuToggle');
    const mobileMenu = document.getElementById('mobileMenu');
    
    if (!mobileMenuToggle || !mobileMenu) {
        console.log('⚠️ Mobile menu elements not found');
        return;
    }
    
    mobileMenuToggle.addEventListener('click', function() {
        mobileMenu.classList.toggle('active');
        const icon = this.querySelector('i');
        if (mobileMenu.classList.contains('active')) {
            icon.classList.remove('fa-bars');
            icon.classList.add('fa-times');
        } else {
            icon.classList.remove('fa-times');
            icon.classList.add('fa-bars');
        }
    });
    
    // Close mobile menu when clicking a link
    const mobileLinks = mobileMenu.querySelectorAll('.mobile-nav-link');
    mobileLinks.forEach(link => {
        link.addEventListener('click', function() {
            mobileMenu.classList.remove('active');
            const icon = mobileMenuToggle.querySelector('i');
            icon.classList.remove('fa-times');
            icon.classList.add('fa-bars');
        });
    });
    
    console.log('✅ Mobile menu initialized');
}

// ========================================
// HERO SLIDER
// ========================================
async function setupHeroSlider() {
    console.log('Setting up hero slider...');
    
    const heroSlider = document.getElementById('heroSlider');
    if (!heroSlider) {
        console.error('❌ Hero slider not found');
        return;
    }
    
    try {
        // Load hero images from database
        const response = await fetch('/api/public/hero-images');
        const result = await response.json();
        
        if (result.success && result.data.length > 0) {
            console.log('✅ Loaded', result.data.length, 'hero images');
            
            // Render hero slides with HD image loading
            heroSlider.innerHTML = result.data.map((img, index) => `
                <div class="hero-slide ${index === 0 ? 'active' : ''}">
                    <img src="${img.gambar_path}" 
                         alt="${escapeHtml(img.judul || 'Hero Image')}"
                         loading="${index === 0 ? 'eager' : 'lazy'}"
                         decoding="async"
                         fetchpriority="${index === 0 ? 'high' : 'auto'}"
                         onerror="this.src='https://via.placeholder.com/1920x1080/FF6B35/FFFFFF?text=Image+Not+Found'">
                    ${img.judul || img.deskripsi ? `
                        <div class="hero-content">
                            ${img.judul ? `<h1>${escapeHtml(img.judul)}</h1>` : ''}
                            ${img.deskripsi ? `<p>${escapeHtml(img.deskripsi)}</p>` : ''}
                        </div>
                    ` : ''}
                </div>
            `).join('');
            
            // Start auto-slide if multiple images
            if (result.data.length > 1) {
                startHeroSlider();
            }
        } else {
            // Fallback to placeholder
            console.warn('⚠️ No hero images found, using placeholder');
            heroSlider.innerHTML = `
                <div class="hero-slide active">
                    <img src="https://via.placeholder.com/1920x1080/FF6B35/FFFFFF?text=Olimpiade+Sains+FST+Unpatti+2026" alt="Hero">
                    <div class="hero-content">
                        <h1>Olimpiade Sains FST Unpatti 2026</h1>
                        <p>Wujudkan Prestasi, Raih Masa Depan Gemilang</p>
                    </div>
                </div>
            `;
        }
    } catch (error) {
        console.error('❌ Error loading hero images:', error);
        // Fallback to placeholder
        heroSlider.innerHTML = `
            <div class="hero-slide active">
                <img src="https://via.placeholder.com/1920x1080/FF6B35/FFFFFF?text=Olimpiade+Sains+FST+Unpatti+2026" alt="Hero">
                <div class="hero-content">
                    <h1>Olimpiade Sains FST Unpatti 2026</h1>
                    <p>Wujudkan Prestasi, Raih Masa Depan Gemilang</p>
                </div>
            </div>
        `;
    }
    
    console.log('✅ Hero slider setup complete');
}

function startHeroSlider() {
    let currentSlide = 0;
    const slides = document.querySelectorAll('.hero-slide');
    
    if (slides.length <= 1) return;
    
    setInterval(() => {
        // Remove active from current
        slides[currentSlide].classList.remove('active');
        
        // Move to next
        currentSlide = (currentSlide + 1) % slides.length;
        
        // Add active to next
        slides[currentSlide].classList.add('active');
    }, 5000); // Change every 5 seconds
}

// ========================================
// REGISTRATION MODAL
// ========================================
function setupRegistrationModal() {
    console.log('Setting up registration modal...');
    
    // Find all category cards
    const categoryCards = document.querySelectorAll('.category-card');
    console.log('Found category cards:', categoryCards.length);
    
    if (categoryCards.length === 0) {
        console.error('❌ NO CATEGORY CARDS FOUND!');
        console.log('HTML structure might be wrong');
        return;
    }
    
    // Add click listener to each card
    categoryCards.forEach((card, index) => {
        const kategori = card.getAttribute('data-kategori');
        console.log(`  Card ${index + 1}: kategori="${kategori}"`);
        
        // Add click event
        card.addEventListener('click', function(e) {
            console.log('=== CARD CLICKED ===');
            console.log('Kategori:', kategori);
            console.log('Target:', e.target.tagName);
            openModal(kategori);
        });
    });
    
    // Setup close button
    const closeBtn = document.getElementById('closeModalBtn');
    if (closeBtn) {
        closeBtn.addEventListener('click', closeModal);
        console.log('✅ Close button listener added');
    } else {
        console.error('❌ Close button not found');
    }
    
    // Close on background click
    const modal = document.getElementById('registrationModal');
    if (modal) {
        modal.addEventListener('click', function(e) {
            if (e.target === modal) {
                closeModal();
            }
        });
        console.log('✅ Background click listener added');
    }
    
    console.log('✅ Registration modal setup complete');
}

function openModal(kategori) {
    console.log('openModal called with:', kategori);
    
    const modal = document.getElementById('registrationModal');
    const modalTitle = document.getElementById('modalTitle');
    const kategoriInput = document.getElementById('kategori');
    
    if (!modal) {
        console.error('❌ Modal not found!');
        alert('Error: Modal tidak ditemukan!');
        return;
    }
    
    if (!modalTitle) {
        console.error('❌ Modal title not found!');
    }
    
    if (!kategoriInput) {
        console.error('❌ Kategori input not found!');
    }
    
    // Set title
    let kategoriText = '';
    switch(kategori) {
        case 'SD': kategoriText = 'Sekolah Dasar'; break;
        case 'SMP': kategoriText = 'Sekolah Menengah Pertama'; break;
        case 'SMA': kategoriText = 'Sekolah Menengah Atas'; break;
        default: kategoriText = kategori;
    }
    
    if (modalTitle) {
        modalTitle.textContent = `Pendaftaran ${kategoriText}`;
    }
    
    if (kategoriInput) {
        kategoriInput.value = kategori;
    }
    
    // Reset form
    const form = document.getElementById('registrationForm');
    if (form) {
        form.reset();
    }
    
    // Clear alerts
    const alertContainer = document.getElementById('alertContainer');
    if (alertContainer) {
        alertContainer.innerHTML = '';
    }
    
    // Clear file names
    document.querySelectorAll('.file-name').forEach(el => el.textContent = '');
    
    // Show modal
    modal.classList.add('active');
    document.body.style.overflow = 'hidden';
    
    console.log('✅ Modal opened successfully');
}

function closeModal() {
    console.log('Closing modal...');
    
    const modal = document.getElementById('registrationModal');
    if (modal) {
        modal.classList.remove('active');
        document.body.style.overflow = 'auto';
        console.log('✅ Modal closed');
    }
}

// ========================================
// PARTICIPANTS TABLE
// ========================================
function setupParticipantsTable() {
    console.log('Setting up participants table...');
    
    // Load initial data
    loadParticipants();
    
    // Setup tab buttons
    const tabButtons = document.querySelectorAll('.tab-btn');
    console.log('Found tab buttons:', tabButtons.length);
    
    tabButtons.forEach(btn => {
        btn.addEventListener('click', function() {
            const kategori = this.getAttribute('data-kategori');
            console.log('Tab clicked:', kategori);
            filterByCategory(kategori);
        });
    });
    
    // Setup search
    const searchBtn = document.getElementById('searchBtn');
    if (searchBtn) {
        searchBtn.addEventListener('click', searchParticipants);
    }
    
    const searchInput = document.getElementById('searchInput');
    if (searchInput) {
        searchInput.addEventListener('keypress', function(e) {
            if (e.key === 'Enter') {
                searchParticipants();
            }
        });
    }
    
    console.log('✅ Participants table setup complete');
}

async function loadParticipants(kategori = null, search = null) {
    const tableBody = document.getElementById('participantsTableBody');
    if (!tableBody) return;
    
    tableBody.innerHTML = '<tr><td colspan="5" class="empty-state"><i class="fas fa-spinner fa-spin"></i> Memuat data...</td></tr>';
    
    try {
        let url = '/api/peserta/confirmed?';
        if (kategori && kategori !== 'ALL') {
            url += `kategori=${kategori}&`;
        }
        if (search) {
            url += `search=${encodeURIComponent(search)}`;
        }
        
        const response = await fetch(url);
        const result = await response.json();
        
        if (result.success) {
            renderParticipantsTable(result.data);
        } else {
            throw new Error(result.message);
        }
    } catch (error) {
        console.error('Error loading participants:', error);
        tableBody.innerHTML = `
            <tr>
                <td colspan="5" class="empty-state">
                    <i class="fas fa-exclamation-triangle"></i> Gagal memuat data peserta
                </td>
            </tr>
        `;
    }
}

function renderParticipantsTable(participants) {
    const tableBody = document.getElementById('participantsTableBody');
    if (!tableBody) return;
    
    if (participants.length === 0) {
        tableBody.innerHTML = `
            <tr>
                <td colspan="5" class="empty-state">
                    <i class="fas fa-inbox"></i> Belum ada peserta terkonfirmasi
                </td>
            </tr>
        `;
        return;
    }
    
    tableBody.innerHTML = participants.map((peserta, index) => `
        <tr>
            <td>${index + 1}</td>
            <td>${escapeHtml(peserta.nama_lengkap)}</td>
            <td>${escapeHtml(peserta.sekolah)}</td>
            <td><strong>${peserta.kategori}</strong></td>
            <td><span class="status-badge status-confirmed">Terkonfirmasi</span></td>
        </tr>
    `).join('');
}

function filterByCategory(kategori) {
    currentCategory = kategori;
    
    // Update active tab
    document.querySelectorAll('.tab-btn').forEach(btn => {
        btn.classList.remove('active');
        if (btn.getAttribute('data-kategori') === kategori) {
            btn.classList.add('active');
        }
    });
    
    // Clear search
    const searchInput = document.getElementById('searchInput');
    if (searchInput) {
        searchInput.value = '';
    }
    
    // Load participants
    loadParticipants(kategori === 'ALL' ? null : kategori);
}

function searchParticipants() {
    const searchInput = document.getElementById('searchInput');
    if (!searchInput) return;
    
    const searchTerm = searchInput.value.trim();
    loadParticipants(
        currentCategory === 'ALL' ? null : currentCategory,
        searchTerm || null
    );
}

// ========================================
// FORM SUBMISSION
// ========================================
function setupFormSubmission() {
    console.log('Setting up form submission...');
    
    const form = document.getElementById('registrationForm');
    if (!form) {
        console.error('❌ Registration form not found!');
        return;
    }
    
    form.addEventListener('submit', async function(e) {
        e.preventDefault();
        console.log('=== FORM SUBMITTED ===');
        
        const submitBtn = document.getElementById('submitBtn');
        const alertContainer = document.getElementById('alertContainer');
        
        // Disable submit button
        if (submitBtn) {
            submitBtn.disabled = true;
            submitBtn.innerHTML = '<span class="loading"></span> Mengirim...';
        }
        
        // Clear previous alerts
        if (alertContainer) {
            alertContainer.innerHTML = '';
        }
        
        try {
            // Validate files
            const foto = document.getElementById('foto').files[0];
            const kartuPelajar = document.getElementById('kartu_pelajar').files[0];
            const buktiBayar = document.getElementById('bukti_bayar').files[0];
            
            if (!foto || !kartuPelajar || !buktiBayar) {
                throw new Error('Semua file harus diupload');
            }
            
            if (foto.size > 2097152 || kartuPelajar.size > 2097152 || buktiBayar.size > 2097152) {
                throw new Error('Ukuran file tidak boleh lebih dari 2MB');
            }
            
            // Create FormData
            const formData = new FormData(this);
            
            console.log('Sending registration data...');
            
            // Send request
            const response = await fetch('/api/peserta/register', {
                method: 'POST',
                body: formData
            });
            
            const result = await response.json();
            console.log('Server response:', result);
            
            if (result.success) {
                if (alertContainer) {
                    alertContainer.innerHTML = `
                        <div class="alert alert-success">
                            <strong>✓ Berhasil!</strong> ${result.message}
                        </div>
                    `;
                }
                
                // Reset form
                this.reset();
                document.querySelectorAll('.file-name').forEach(el => el.textContent = '');
                
                // Reload participants table
                setTimeout(() => {
                    closeModal();
                    loadParticipants();
                }, 3000);
            } else {
                throw new Error(result.message || 'Pendaftaran gagal');
            }
            
        } catch (error) {
            console.error('Registration error:', error);
            if (alertContainer) {
                alertContainer.innerHTML = `
                    <div class="alert alert-error">
                        <strong>✗ Error!</strong> ${error.message}
                    </div>
                `;
            }
        } finally {
            if (submitBtn) {
                submitBtn.disabled = false;
                submitBtn.innerHTML = '<i class="fas fa-paper-plane"></i> Kirim Pendaftaran';
            }
        }
    });
    
    // Setup file inputs
    setupFileInputs();
    
    console.log('✅ Form submission setup complete');
}

function setupFileInputs() {
    const fileInputs = [
        { input: 'foto', display: 'fotoName' },
        { input: 'kartu_pelajar', display: 'kartuName' },
        { input: 'bukti_bayar', display: 'buktiName' }
    ];
    
    fileInputs.forEach(({ input, display }) => {
        const inputEl = document.getElementById(input);
        if (inputEl) {
            inputEl.addEventListener('change', function() {
                displayFileName(this, display);
            });
        }
    });
}

function displayFileName(input, targetId) {
    const target = document.getElementById(targetId);
    if (!target) return;
    
    if (input.files && input.files[0]) {
        const file = input.files[0];
        const fileSize = (file.size / 1024 / 1024).toFixed(2);
        
        if (file.size > 2097152) {
            target.innerHTML = `<span style="color: #DC3545;">❌ File terlalu besar (${fileSize} MB). Maksimal 2MB</span>`;
            input.value = '';
        } else {
            target.innerHTML = `<span style="color: #28A745;">✓ ${file.name} (${fileSize} MB)</span>`;
        }
    }
}

// ========================================
// UTILITY FUNCTIONS
// ========================================
function escapeHtml(text) {
    const map = {
        '&': '&amp;',
        '<': '&lt;',
        '>': '&gt;',
        '"': '&quot;',
        "'": '&#039;'
    };
    return text.replace(/[&<>"']/g, m => map[m]);
}

console.log('=== MAIN.JS LOADED ===');


// ========================================
// LOAD LOGOS FROM DATABASE
// ========================================
async function loadLogos() {
    try {
        const response = await fetch('/api/public/logos');
        const result = await response.json();
        
        if (result.success && result.data.length > 0) {
            // Update logo Unpatti
            const logoUnpatti = result.data.find(logo => logo.tipe === 'unpatti' && logo.aktif);
            if (logoUnpatti) {
                const unpattiImgs = document.querySelectorAll('img[alt*="Universitas Pattimura"], img[alt*="Logo Unpatti"], .logo-left');
                unpattiImgs.forEach(img => {
                    img.src = logoUnpatti.logo_path;
                    img.alt = logoUnpatti.nama;
                });
                console.log('✅ Logo Unpatti loaded:', logoUnpatti.logo_path);
            }
            
            // Update logo FST
            const logoFST = result.data.find(logo => logo.tipe === 'fst' && logo.aktif);
            if (logoFST) {
                const fstImgs = document.querySelectorAll('img[alt*="FST"], .logo-right');
                fstImgs.forEach(img => {
                    img.src = logoFST.logo_path;
                    img.alt = logoFST.nama;
                });
                console.log('✅ Logo FST loaded:', logoFST.logo_path);
            }
        }
    } catch (error) {
        console.error('Error loading logos:', error);
        // Fallback to default logos if API fails
        console.log('Using default logos');
    }
}

// Load logos when page loads
document.addEventListener('DOMContentLoaded', function() {
    loadLogos();
});
