# 🎓 Olimpiade Sains FST Unpatti 2026

Sistem Pendaftaran Online untuk Olimpiade Sains Fakultas Sains dan Teknologi Universitas Pattimura 2026.

## 📋 Deskripsi

Aplikasi web untuk mengelola pendaftaran peserta Olimpiade Sains FST Unpatti 2026. Sistem ini memungkinkan peserta untuk mendaftar secara online, mengunggah dokumen persyaratan, dan memantau status pendaftaran mereka. Admin dan panitia dapat mengelola peserta, memverifikasi dokumen, dan mengelola konten website.

## ✨ Fitur Utama

### 🌐 Frontend Publik
- **Homepage Dinamis**: Hero slider dengan gambar yang dapat dikelola dari admin
- **Pendaftaran Online**: Form pendaftaran peserta dengan validasi lengkap
- **Upload Dokumen**: Upload foto, kartu pelajar, dan bukti pembayaran
- **Daftar Peserta**: Menampilkan peserta yang telah terkonfirmasi
- **Informasi Lengkap**: Halaman cara mendaftar dan syarat & ketentuan
- **Responsive Design**: Tampilan optimal di semua perangkat

### 👨‍💼 Dashboard Admin
- **Manajemen Peserta**: Verifikasi, konfirmasi, atau tolak pendaftaran peserta
- **Kelola Panitia**: Buat dan kelola akun panitia
- **Kelola Konten**: Edit konten homepage secara dinamis
- **Kelola Logo**: Upload dan kelola logo Unpatti & FST
- **Hero Images**: Kelola gambar slider homepage
- **Statistik Dashboard**: Lihat statistik peserta secara real-time
- **Export Data**: Export data peserta ke CSV

### 👥 Dashboard Panitia
- **Manajemen Peserta**: Verifikasi dan kelola pendaftaran peserta
- **Akses Terbatas**: Hanya dapat mengelola peserta (tidak dapat mengakses pengaturan)

### 🔒 Keamanan
- **Autentikasi**: Login terpisah untuk Admin dan Panitia
- **Password Hashing**: Menggunakan bcrypt untuk enkripsi password
- **Session Management**: Express session dengan cookie secure
- **Input Sanitization**: Validasi dan sanitasi input untuk mencegah XSS dan SQL Injection
- **Rate Limiting**: Pembatasan request untuk mencegah abuse
- **File Upload Security**: Validasi tipe dan ukuran file

### 🎨 UI/UX
- **Custom Notifications**: Sistem notifikasi kustom yang indah (menggantikan alert browser)
- **Modal Forms**: Form input menggunakan modal yang elegan
- **Smooth Animations**: Transisi dan animasi yang halus
- **Modern Design**: Desain modern dengan gradient dan efek visual menarik

## 🛠️ Teknologi yang Digunakan

### Backend
- **Node.js** (v14+): Runtime JavaScript
- **Express.js** (v4.18.2): Web framework
- **MySQL** (v8.0+): Database relational
- **mysql2** (v3.6.5): MySQL client untuk Node.js

### Security & Validation
- **bcrypt** (v5.1.1): Password hashing
- **express-session** (v1.17.3): Session management
- **express-validator** (v7.0.1): Input validation
- **express-mongo-sanitize** (v2.2.0): Input sanitization
- **express-rate-limit** (v7.1.5): Rate limiting
- **helmet** (v7.1.0): Security headers
- **hpp** (v0.2.3): HTTP Parameter Pollution protection
- **cors** (v2.8.5): Cross-Origin Resource Sharing

### File Handling
- **multer** (v2.0.0-rc.4): File upload middleware
- **uuid** (v9.0.1): Unique identifier generator

### Utilities
- **dotenv** (v16.3.1): Environment variables
- **json2csv** (v6.0.0-alpha.2): CSV export
- **dompurify** (v3.0.8): HTML sanitization
- **jsdom** (v24.0.0): DOM manipulation

### Development
- **nodemon** (v3.0.2): Auto-restart server saat development

## 📦 Instalasi

### Prasyarat
- Node.js v14 atau lebih tinggi
- MySQL v8.0 atau lebih tinggi
- npm atau yarn

### Langkah Instalasi

1. **Clone atau Download Repository**
   ```bash
   # Jika menggunakan Git
   git clone <repository-url>
   cd webformpendaftaran
   ```

2. **Install Dependencies**
   ```bash
   npm install
   ```

3. **Konfigurasi Environment**
   
   Buat file `.env` di root folder dengan isi:
   ```env
   # Database Configuration
   DB_HOST=localhost
   DB_USER=root
   DB_PASSWORD=your_mysql_password
   DB_NAME=olimpiade_fst_unpatti
   DB_PORT=3306

   # Server Configuration
   PORT=3000
   NODE_ENV=development

   # Session Secret
   SESSION_SECRET=your_secret_key_here_change_in_production
   ```

4. **Setup Database**
   
   Jalankan script SQL untuk membuat database dan tabel:
   ```bash
   mysql -u root -p < schema.sql
   ```
   
   Atau import manual melalui phpMyAdmin/MySQL Workbench.

5. **Buat Folder Upload**
   ```bash
   mkdir uploads
   mkdir uploads\peserta
   mkdir uploads\hero_images
   mkdir uploads\logos
   ```

6. **Jalankan Aplikasi**
   
   Development mode (auto-restart):
   ```bash
   npm run dev
   ```
   
   Production mode:
   ```bash
   npm start
   ```

7. **Akses Aplikasi**
   
   Buka browser dan akses:
   - Frontend: `http://localhost:3000`
   - Admin Login: `http://localhost:3000/admin/login`

## 👤 Akun Default

### Admin
- **Username**: `admin`
- **Password**: `admin123`
- **Akses**: Full access ke semua fitur

### Panitia
Akun panitia dibuat oleh admin melalui dashboard admin.
- **Akses**: Hanya manajemen peserta (verifikasi/tolak)

> ⚠️ **PENTING**: Segera ubah password default setelah login pertama kali!

## 📁 Struktur Project

```
webformpendaftaran/
├── config/
│   └── database.js          # Konfigurasi koneksi database
├── controllers/
│   ├── adminController.js   # Logic untuk admin dashboard
│   ├── authController.js    # Logic untuk autentikasi
│   ├── contentController.js # Logic untuk kelola konten & logo
│   ├── panitiaController.js # Logic untuk kelola panitia
│   └── pesertaController.js # Logic untuk kelola peserta
├── middleware/
│   ├── auth.js              # Middleware autentikasi
│   ├── rateLimiter.js       # Middleware rate limiting
│   ├── sanitize.js          # Middleware sanitasi input
│   ├── upload.js            # Middleware upload file peserta
│   ├── upload-simple.js     # Middleware upload file admin
│   └── validation.js        # Middleware validasi input
├── routes/
│   ├── admin.js             # Routes untuk admin
│   ├── auth.js              # Routes untuk autentikasi
│   ├── peserta.js           # Routes untuk peserta
│   └── public.js            # Routes untuk public API
├── public/
│   ├── css/
│   │   ├── style.css        # Stylesheet frontend publik
│   │   └── admin.css        # Stylesheet admin dashboard
│   ├── js/
│   │   ├── main.js          # JavaScript frontend publik
│   │   ├── admin.js         # JavaScript admin dashboard
│   │   └── notification.js  # Custom notification system
│   ├── images/              # Gambar statis (logo, dll)
│   ├── index.html           # Homepage
│   ├── cara-mendaftar.html  # Halaman cara mendaftar
│   ├── daftar-peserta.html  # Halaman daftar peserta
│   └── syarat-ketentuan.html # Halaman syarat & ketentuan
├── views/
│   ├── admin.html           # Dashboard admin
│   └── login.html           # Halaman login
├── uploads/                 # Folder untuk file upload
│   ├── peserta/             # Upload dokumen peserta
│   ├── hero_images/         # Upload hero slider images
│   └── logos/               # Upload logo
├── .env                     # Environment variables (buat manual)
├── .gitignore               # Git ignore file
├── package.json             # Dependencies dan scripts
├── schema.sql               # Database schema lengkap
├── server.js                # Entry point aplikasi
└── README.md                # Dokumentasi (file ini)
```

## 🔌 API Endpoints

### Authentication
- `POST /api/auth/login` - Login admin/panitia
- `POST /api/auth/logout` - Logout
- `GET /api/auth/check` - Check session status

### Peserta (Public)
- `POST /api/peserta/register` - Daftar peserta baru
- `GET /api/peserta/confirmed` - Get daftar peserta terkonfirmasi

### Admin - Peserta Management
- `GET /api/admin/peserta` - Get semua peserta
- `GET /api/admin/peserta/:id` - Get detail peserta
- `PUT /api/admin/peserta/:id/verify` - Verifikasi peserta
- `PUT /api/admin/peserta/:id/reject` - Tolak peserta
- `DELETE /api/admin/peserta/:id` - Hapus peserta
- `GET /api/admin/peserta/export/csv` - Export peserta ke CSV

### Admin - Panitia Management
- `GET /api/admin/panitia` - Get semua panitia
- `POST /api/admin/panitia` - Buat akun panitia baru
- `PUT /api/admin/panitia/:id` - Update akun panitia
- `DELETE /api/admin/panitia/:id` - Hapus akun panitia
- `PUT /api/admin/panitia/:id/toggle-status` - Toggle status panitia

### Admin - Content Management
- `GET /api/admin/content` - Get semua konten
- `PUT /api/admin/content/:id` - Update konten

### Admin - Logo Management
- `GET /api/admin/logos` - Get semua logo
- `POST /api/admin/logos` - Upload logo baru
- `PUT /api/admin/logos/:id` - Update logo
- `DELETE /api/admin/logos/:id` - Hapus logo

### Admin - Hero Images
- `GET /api/admin/hero-images` - Get semua hero images
- `POST /api/admin/hero-images` - Upload hero image baru
- `PUT /api/admin/hero-images/:id` - Update hero image
- `DELETE /api/admin/hero-images/:id` - Hapus hero image

### Public API
- `GET /api/public/hero-images` - Get hero images aktif
- `GET /api/public/logos` - Get logo aktif
- `GET /api/public/content/:section` - Get konten section tertentu

## 🎯 Cara Penggunaan

### Untuk Admin

1. **Login**
   - Akses `/admin/login`
   - Pilih role "Admin"
   - Masukkan username dan password
   - Klik "Masuk"

2. **Dashboard**
   - Lihat statistik peserta secara real-time
   - Grafik kategori peserta (SD, SMP, SMA)
   - Status verifikasi (Pending, Confirmed, Rejected)

3. **Kelola Peserta**
   - Lihat daftar semua peserta
   - Filter berdasarkan status dan kategori
   - Verifikasi atau tolak pendaftaran
   - Lihat detail dan dokumen peserta
   - Export data ke CSV

4. **Kelola Panitia**
   - Buat akun panitia baru
   - Edit informasi panitia
   - Nonaktifkan/aktifkan akun panitia
   - Hapus akun panitia

5. **Kelola Konten**
   - Edit judul dan deskripsi homepage
   - Update konten section tertentu

6. **Kelola Logo**
   - Upload logo Unpatti dan FST
   - Update logo yang sudah ada
   - Hapus logo

7. **Kelola Hero Images**
   - Upload gambar slider homepage
   - Atur urutan tampilan
   - Aktifkan/nonaktifkan gambar
   - Hapus gambar

### Untuk Panitia

1. **Login**
   - Akses `/admin/login`
   - Pilih role "Panitia"
   - Masukkan username dan password yang diberikan admin
   - Klik "Masuk"

2. **Kelola Peserta**
   - Lihat daftar peserta
   - Verifikasi atau tolak pendaftaran
   - Lihat detail dan dokumen peserta
   - **Tidak dapat mengakses**: Pengaturan, Hero Images, Kelola Panitia

### Untuk Peserta

1. **Pendaftaran**
   - Akses homepage
   - Klik "Daftar Sekarang" atau pilih kategori (SD/SMP/SMA)
   - Isi form pendaftaran lengkap
   - Upload dokumen:
     - Foto diri (JPG/PNG, max 2MB)
     - Kartu pelajar (JPG/PNG, max 2MB)
     - Bukti pembayaran (JPG/PNG, max 2MB)
   - Klik "Daftar"

2. **Cek Status**
   - Akses halaman "Daftar Peserta"
   - Cari nama Anda di daftar peserta terkonfirmasi

## 🔧 Troubleshooting

### Database Connection Error
- Pastikan MySQL service berjalan
- Cek konfigurasi di file `.env`
- Pastikan database sudah dibuat dengan menjalankan `schema.sql`

### File Upload Error
- Pastikan folder `uploads/` dan subfoldernya sudah dibuat
- Cek permission folder (harus writable)
- Pastikan ukuran file tidak melebihi 2MB

### Session/Login Error
- Pastikan `SESSION_SECRET` sudah diset di `.env`
- Clear browser cookies dan coba login lagi
- Restart server

### Port Already in Use
- Ubah `PORT` di file `.env`
- Atau stop aplikasi yang menggunakan port 3000

## 📝 Catatan Pengembangan

### Database Schema
- Database menggunakan MySQL 8.0+ dengan charset `utf8mb4`
- Semua tabel menggunakan engine InnoDB untuk mendukung foreign key
- Terdapat views untuk query yang sering digunakan
- Stored procedures untuk operasi kompleks
- Triggers untuk auto-update timestamp

### Security Best Practices
- Password di-hash menggunakan bcrypt (10 rounds)
- Session menggunakan secure cookie (httpOnly)
- Input validation menggunakan express-validator
- Input sanitization untuk mencegah XSS
- Rate limiting untuk mencegah brute force
- Helmet untuk security headers
- CORS configuration

### File Upload
- Menggunakan multer untuk handle file upload
- File disimpan dengan UUID untuk menghindari collision
- Validasi tipe file (hanya JPG, PNG)
- Validasi ukuran file (max 2MB untuk peserta, 5MB untuk admin)

## 📄 Lisensi

MIT License - Fakultas Sains dan Teknologi Universitas Pattimura

## 👨‍💻 Developer

Dikembangkan untuk Olimpiade Sains FST Unpatti 2026

## 📞 Kontak

Untuk pertanyaan atau bantuan, hubungi:
- Email: admin@fst.unpatti.ac.id
- Website: https://fst.unpatti.ac.id

---

**© 2026 FST Unpatti - Olimpiade Sains**
#   w e b f o r m p e n d a f t a r a n  
 