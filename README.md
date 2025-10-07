# User Management Cloud Application

Aplikasi manajemen pengguna sederhana dengan fitur upload foto profil, menggunakan **Node.js + Express**, **PostgreSQL**, dan **persistent file storage**.

---

## Fitur Aplikasi

✅ **CRUD Pengguna** - Create, Read, Update, Delete data pengguna  
✅ **Upload Foto Profil** - Menyimpan foto di persistent storage  
✅ **PostgreSQL Database** - Penyimpanan data relasional  
✅ **Environment Variables** - Konfigurasi aman dengan .env  
✅ **Responsive UI** - Interface modern dan mobile-friendly  
✅ **Real-time Status** - Monitoring koneksi database  

---

## Teknologi yang Digunakan

- **Backend**: Node.js, Express.js
- **Database**: PostgreSQL
- **File Upload**: Multer
- **Environment**: dotenv
- **Platform**: Railway

---

## Struktur Proyek

```
user-management-app/
├── app.js                  # Main application file
├── package.json            # Dependencies
├── .env                    # Environment variables 
├── .gitignore              # Git ignore rules
├── README.md               # Dokumentasi ini
├── public/              
│   └── index.html
|   └── edit.html     
|                           # Frontend UI
└── uploads/                # Folder untuk file upload (auto-generated)
```

---

## LANGKAH 1: Setup Database PostgreSQL di Railway

### 1.1 Buat Akun Railway
1. Buka [railway.app](https://railway.app)
2. Klik **"Start a New Project"**
3. Login dengan GitHub

### 1.2 Deploy PostgreSQL Database
1. Klik **"+ New"** → **"Database"** → **"Add PostgreSQL"**
2. Tunggu hingga database selesai di-provision
3. Klik pada PostgreSQL service
4. Buka tab **"Connect"**
5. Copy **DATABASE_URL** (format: `postgresql://user:pass@host:port/db`)

### 1.3 Catat Connection String
```bash
# Contoh format DATABASE_URL dari Railway:
postgresql://postgres:password123@containers-us-west-123.railway.app:5432/railway
```

**PENTING**: Simpan connection string ini dengan aman!

---

## LANGKAH 2: Setup Project Lokal

### 2.1 Clone atau Buat Project Baru
```bash
# Buat folder project
mkdir user-management-app
cd user-management-app

# Inisialisasi Git
git init

# Inisialisasi npm
npm init -y
```

### 2.2 Install Dependencies
```bash
npm install express pg multer dotenv
npm install --save-dev nodemon
```

### 2.3 Buat File-file Project
Buat semua file sesuai dengan artifact yang telah disediakan:
- `app.js` - Main application
- `package.json` - Dependencies
- `.env` - Environment variables
- `.env.example` - Template env
- `.gitignore` - Git ignore
- `public/index.html` - Frontend UI

### 2.4 Konfigurasi Environment Variables
```bash
# Buat file .env
touch .env

# Edit .env dan isi dengan:
DATABASE_URL=postgresql://your_railway_connection_string
PORT=3000
NODE_ENV=development
STORAGE_PATH=./uploads
```

**Ganti** `your_railway_connection_string` dengan DATABASE_URL dari Railway!

---

## LANGKAH 3: Test Aplikasi Lokal

### 3.1 Jalankan Aplikasi
```bash
# Development mode (dengan auto-reload)
npm run dev

# Production mode
npm start
```

### 3.2 Buka di Browser
```
http://localhost:3000
```

### 3.3 Verifikasi Koneksi
1. Periksa status koneksi database di header (harus **"✅ Database Connected"**)
2. Coba tambah pengguna baru dengan form
3. Upload foto profil
4. Lihat data tampil di daftar pengguna

---

## LANGKAH 4: Deploy ke Railway

### 4.1 Push Code ke GitHub
```bash
# Tambahkan remote repository (buat dulu repo di GitHub)
git remote add origin https://github.com/username/your-repo.git

# Commit semua file
git add .
git commit -m "Initial commit: User Management App"

# Push ke GitHub
git push -u origin main
```

### 4.2 Deploy di Railway
1. Buka [railway.app](https://railway.app)
2. Klik **"+ New"** → **"GitHub Repo"**
3. Pilih repository yang baru dibuat
4. Railway akan otomatis detect Node.js dan deploy

### 4.3 Konfigurasi Environment Variables di Railway
1. Klik pada service yang baru di-deploy
2. Buka tab **"Variables"**
3. Tambahkan variable:
   - `DATABASE_URL` → (Railway akan auto-inject jika database sudah ada)
   - `NODE_ENV` → `production`
   - `STORAGE_PATH` → `./uploads`

### 4.4 Connect Database ke App
1. Klik pada PostgreSQL database di dashboard
2. Klik **"Connect"** atau icon link
3. Pilih application service Anda
4. Railway akan otomatis connect keduanya

### 4.5 Generate Public URL
1. Klik pada application service
2. Buka tab **"Settings"**
3. Scroll ke **"Networking"**
4. Klik **"Generate Domain"**
5. Railway akan memberikan URL seperti: `your-app.up.railway.app`

---

## LANGKAH 5: Test Aplikasi Production

### 5.1 Akses URL Production
```
https://your-app.up.railway.app
```

---

## API Endpoints

### Health Check
```http
GET /api/health
Response: {
  "status": "success",
  "message": "Database connected successfully",
  "timestamp": "2025-10-07T10:30:00.000Z"
}
```

### Create User
```http
POST /api/users
Content-Type: multipart/form-data

Body:
- nama: string (required)
- email: string (required)
- foto_profil: file (optional)

Response: {
  "status": "success",
  "message": "Pengguna berhasil ditambahkan",
  "data": { ... }
}
```

### Get All Users
```http
GET /api/users

Response: {
  "status": "success",
  "count": 5,
  "data": [ ... ]
}
```

### Get User by ID
```http
GET /api/users/:id

Response: {
  "status": "success",
  "data": { ... }
}
```

### Update User
```http
PUT /api/users/:id
Content-Type: multipart/form-data

Body:
- nama: string
- email: string
- foto_profil: file (optional)
```

### Delete User
```http
DELETE /api/users/:id

Response: {
  "status": "success",
  "message": "Pengguna berhasil dihapus"
}
```

## 🔧 Konfigurasi Persistent Storage

### Lokal Development
```javascript
// File akan disimpan di folder ./uploads
STORAGE_PATH=./uploads
```

### Railway Production
Railway menyediakan **ephemeral storage** (file hilang saat restart). Untuk production, pertimbangkan:

---

## 📝 Environment Variables Reference

| Variable | Description | Example | Required |
|----------|-------------|---------|----------|
| `DATABASE_URL` | PostgreSQL connection string | `postgresql://user:pass@host:5432/db` | ✅ Yes |
| `PORT` | Server port | `3000` | ❌ No (default: 3000) |
| `NODE_ENV` | Environment mode | `production` / `development` | ❌ No |
| `STORAGE_PATH` | Upload folder path | `./uploads` | ❌ No (default: ./uploads) |

## 📚 Referensi

- [Railway Documentation](https://docs.railway.app/)
- [Express.js Guide](https://expressjs.com/)
- [PostgreSQL Documentation](https://www.postgresql.org/docs/)
- [Multer Documentation](https://github.com/expressjs/multer)

---

## 👨‍💻 Author

**Your Name**  
- GitHub: [@yourusername](https://github.com/yourusername)
- Email: your.email@example.com

## 🎉 Selesai!

Aplikasi Anda sekarang sudah running di production dengan:
- ✅ PostgreSQL database
- ✅ File upload dengan persistent storage
- ✅ Environment variables
- ✅ RESTful API
- ✅ Modern UI

**Happy Coding! 🚀**