/**
 * Custom Notification System
 * Replace default alert() and confirm() with beautiful modals
 */

// ========================================
// NOTIFICATION STYLES
// ========================================
const notificationStyles = `
<style id="notification-styles">
    /* Notification Overlay */
    .notification-overlay {
        position: fixed;
        top: 0;
        left: 0;
        width: 100%;
        height: 100%;
        background: rgba(0, 0, 0, 0.5);
        display: flex;
        align-items: center;
        justify-content: center;
        z-index: 10000;
        opacity: 0;
        visibility: hidden;
        transition: all 0.3s ease;
    }
    
    .notification-overlay.active {
        opacity: 1;
        visibility: visible;
    }
    
    /* Notification Box */
    .notification-box {
        background: white;
        border-radius: 16px;
        padding: 40px 30px 30px;
        max-width: 400px;
        width: 90%;
        text-align: center;
        box-shadow: 0 10px 40px rgba(0, 0, 0, 0.2);
        transform: scale(0.8);
        transition: transform 0.3s ease;
    }
    
    .notification-overlay.active .notification-box {
        transform: scale(1);
    }
    
    /* Icon Container */
    .notification-icon {
        width: 80px;
        height: 80px;
        margin: 0 auto 20px;
        border-radius: 50%;
        display: flex;
        align-items: center;
        justify-content: center;
        font-size: 40px;
        animation: iconPop 0.5s ease;
    }
    
    @keyframes iconPop {
        0% { transform: scale(0); }
        50% { transform: scale(1.1); }
        100% { transform: scale(1); }
    }
    
    .notification-icon.success {
        background: linear-gradient(135deg, #a8e063 0%, #56ab2f 100%);
        color: white;
    }
    
    .notification-icon.error {
        background: linear-gradient(135deg, #ff6b6b 0%, #ee5a6f 100%);
        color: white;
    }
    
    .notification-icon.warning {
        background: linear-gradient(135deg, #ffa726 0%, #fb8c00 100%);
        color: white;
    }
    
    .notification-icon.info {
        background: linear-gradient(135deg, #4fc3f7 0%, #29b6f6 100%);
        color: white;
    }
    
    .notification-icon.question {
        background: linear-gradient(135deg, #9575cd 0%, #7e57c2 100%);
        color: white;
    }
    
    /* Title */
    .notification-title {
        font-size: 24px;
        font-weight: 700;
        color: #333;
        margin-bottom: 12px;
    }
    
    /* Message */
    .notification-message {
        font-size: 15px;
        color: #666;
        line-height: 1.6;
        margin-bottom: 25px;
    }
    
    /* Buttons */
    .notification-buttons {
        display: flex;
        gap: 10px;
        justify-content: center;
    }
    
    .notification-btn {
        padding: 12px 30px;
        border: none;
        border-radius: 8px;
        font-size: 15px;
        font-weight: 600;
        cursor: pointer;
        transition: all 0.3s ease;
        min-width: 120px;
    }
    
    .notification-btn:hover {
        transform: translateY(-2px);
        box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
    }
    
    .notification-btn.primary {
        background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
        color: white;
    }
    
    .notification-btn.success {
        background: linear-gradient(135deg, #56ab2f 0%, #a8e063 100%);
        color: white;
    }
    
    .notification-btn.danger {
        background: linear-gradient(135deg, #ee5a6f 0%, #ff6b6b 100%);
        color: white;
    }
    
    .notification-btn.secondary {
        background: #f0f0f0;
        color: #666;
    }
    
    .notification-btn.secondary:hover {
        background: #e0e0e0;
    }
</style>
`;

// Inject styles
if (!document.getElementById('notification-styles')) {
    document.head.insertAdjacentHTML('beforeend', notificationStyles);
}

// ========================================
// NOTIFICATION FUNCTIONS
// ========================================

/**
 * Show custom alert
 */
function showAlert(message, type = 'info', title = null) {
    return new Promise((resolve) => {
        // Remove existing notification
        const existing = document.querySelector('.notification-overlay');
        if (existing) existing.remove();
        
        // Set default titles
        const titles = {
            success: 'Berhasil!',
            error: 'Oops!',
            warning: 'Perhatian!',
            info: 'Informasi',
            question: 'Konfirmasi'
        };
        
        const icons = {
            success: '✓',
            error: '✕',
            warning: '!',
            info: 'i',
            question: '?'
        };
        
        const finalTitle = title || titles[type] || 'Notifikasi';
        const icon = icons[type] || 'i';
        
        // Create notification HTML
        const html = `
            <div class="notification-overlay">
                <div class="notification-box">
                    <div class="notification-icon ${type}">
                        ${icon}
                    </div>
                    <div class="notification-title">${finalTitle}</div>
                    <div class="notification-message">${message}</div>
                    <div class="notification-buttons">
                        <button class="notification-btn ${type === 'error' ? 'danger' : 'success'}" onclick="closeNotification()">
                            OK
                        </button>
                    </div>
                </div>
            </div>
        `;
        
        // Add to body
        document.body.insertAdjacentHTML('beforeend', html);
        
        // Show with animation
        setTimeout(() => {
            document.querySelector('.notification-overlay').classList.add('active');
        }, 10);
        
        // Store resolve function
        window._notificationResolve = resolve;
    });
}

/**
 * Show custom confirm
 */
function showConfirm(message, title = 'Konfirmasi') {
    return new Promise((resolve) => {
        // Remove existing notification
        const existing = document.querySelector('.notification-overlay');
        if (existing) existing.remove();
        
        // Create notification HTML
        const html = `
            <div class="notification-overlay">
                <div class="notification-box">
                    <div class="notification-icon question">
                        ?
                    </div>
                    <div class="notification-title">${title}</div>
                    <div class="notification-message">${message}</div>
                    <div class="notification-buttons">
                        <button class="notification-btn secondary" onclick="closeNotification(false)">
                            Batal
                        </button>
                        <button class="notification-btn primary" onclick="closeNotification(true)">
                            Ya, Lanjutkan
                        </button>
                    </div>
                </div>
            </div>
        `;
        
        // Add to body
        document.body.insertAdjacentHTML('beforeend', html);
        
        // Show with animation
        setTimeout(() => {
            document.querySelector('.notification-overlay').classList.add('active');
        }, 10);
        
        // Store resolve function
        window._notificationResolve = resolve;
    });
}

/**
 * Show custom prompt
 */
function showPrompt(message, defaultValue = '', title = 'Input') {
    return new Promise((resolve) => {
        // Remove existing notification
        const existing = document.querySelector('.notification-overlay');
        if (existing) existing.remove();
        
        // Create notification HTML
        const html = `
            <div class="notification-overlay">
                <div class="notification-box">
                    <div class="notification-icon info">
                        i
                    </div>
                    <div class="notification-title">${title}</div>
                    <div class="notification-message">${message}</div>
                    <input type="text" id="promptInput" class="form-control" value="${defaultValue}" 
                           style="margin: 20px 0; padding: 12px; border: 2px solid #ddd; border-radius: 8px; width: 100%; font-size: 14px;">
                    <div class="notification-buttons">
                        <button class="notification-btn secondary" onclick="closeNotification(null)">
                            Batal
                        </button>
                        <button class="notification-btn primary" onclick="closeNotification(document.getElementById('promptInput').value)">
                            OK
                        </button>
                    </div>
                </div>
            </div>
        `;
        
        // Add to body
        document.body.insertAdjacentHTML('beforeend', html);
        
        // Show with animation
        setTimeout(() => {
            document.querySelector('.notification-overlay').classList.add('active');
            document.getElementById('promptInput').focus();
        }, 10);
        
        // Handle Enter key
        document.getElementById('promptInput').addEventListener('keypress', (e) => {
            if (e.key === 'Enter') {
                closeNotification(e.target.value);
            }
        });
        
        // Store resolve function
        window._notificationResolve = resolve;
    });
}

/**
 * Close notification
 */
function closeNotification(result = true) {
    const overlay = document.querySelector('.notification-overlay');
    if (overlay) {
        overlay.classList.remove('active');
        setTimeout(() => {
            overlay.remove();
            if (window._notificationResolve) {
                window._notificationResolve(result);
                window._notificationResolve = null;
            }
        }, 300);
    }
}

// Make functions global
window.showAlert = showAlert;
window.showConfirm = showConfirm;
window.showPrompt = showPrompt;
window.closeNotification = closeNotification;

// Override default alert and confirm
window.alert = (message) => showAlert(message, 'info');
window.confirm = (message) => showConfirm(message);
window.prompt = (message, defaultValue) => showPrompt(message, defaultValue);

console.log('✅ Custom notification system loaded');
