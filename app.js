require('dotenv').config();
const express = require('express');
const multer = require('multer');
const path = require('path');
const { Pool } = require('pg');
const fs = require('fs');

const app = express();
const PORT = process.env.PORT || 3000;

// Konfigurasi PostgreSQL Connection Pool
const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
  ssl: process.env.NODE_ENV === 'production' ? { rejectUnauthorized: false } : false
});

// Pastikan folder uploads ada
const uploadDir = process.env.STORAGE_PATH || './uploads';
if (!fs.existsSync(uploadDir)) {
  fs.mkdirSync(uploadDir, { recursive: true });
}

// Konfigurasi Multer untuk upload file
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, uploadDir);
  },
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    cb(null, 'profile-' + uniqueSuffix + path.extname(file.originalname));
  }
});

const upload = multer({
  storage: storage,
  limits: { fileSize: 5 * 1024 * 1024 }, // 5MB max
  fileFilter: (req, file, cb) => {
    const allowedTypes = /jpeg|jpg|png|gif/;
    const extname = allowedTypes.test(path.extname(file.originalname).toLowerCase());
    const mimetype = allowedTypes.test(file.mimetype);
    
    if (mimetype && extname) {
      return cb(null, true);
    } else {
      cb(new Error('Hanya file gambar (JPEG, PNG, GIF) yang diperbolehkan!'));
    }
  }
});

// Middleware
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use('/uploads', express.static(uploadDir));
app.use(express.static('public'));

// Inisialisasi Database Table
async function initDatabase() {
  try {
    await pool.query(`
      CREATE TABLE IF NOT EXISTS users (
        id SERIAL PRIMARY KEY,
        nama VARCHAR(100) NOT NULL,
        email VARCHAR(100) UNIQUE NOT NULL,
        foto_profil VARCHAR(255),
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      )
    `);
    console.log('✅ Database table initialized');
  } catch (err) {
    console.error('❌ Error initializing database:', err);
  }
}

// Test koneksi database
app.get('/api/health', async (req, res) => {
  try {
    const result = await pool.query('SELECT NOW()');
    res.json({
      status: 'success',
      message: 'Database connected successfully',
      timestamp: result.rows[0].now,
      database: 'PostgreSQL'
    });
  } catch (err) {
    res.status(500).json({
      status: 'error',
      message: 'Database connection failed',
      error: err.message
    });
  }
});

// CREATE - Tambah pengguna baru
app.post('/api/users', upload.single('foto_profil'), async (req, res) => {
  const { nama, email } = req.body;
  const foto_profil = req.file ? `/uploads/${req.file.filename}` : null;

  try {
    const result = await pool.query(
      'INSERT INTO users (nama, email, foto_profil) VALUES ($1, $2, $3) RETURNING *',
      [nama, email, foto_profil]
    );
    
    res.json({
      status: 'success',
      message: 'Pengguna berhasil ditambahkan',
      data: result.rows[0]
    });
  } catch (err) {
    // Hapus file jika ada error
    if (req.file) {
      fs.unlinkSync(req.file.path);
    }
    
    if (err.code === '23505') { // Unique violation
      res.status(400).json({
        status: 'error',
        message: 'Email sudah terdaftar'
      });
    } else {
      res.status(500).json({
        status: 'error',
        message: 'Gagal menambahkan pengguna',
        error: err.message
      });
    }
  }
});

// READ - Ambil semua pengguna
app.get('/api/users', async (req, res) => {
  try {
    const result = await pool.query(
      'SELECT * FROM users ORDER BY created_at DESC'
    );
    
    res.json({
      status: 'success',
      count: result.rows.length,
      data: result.rows
    });
  } catch (err) {
    res.status(500).json({
      status: 'error',
      message: 'Gagal mengambil data pengguna',
      error: err.message
    });
  }
});

// READ - Ambil satu pengguna
app.get('/api/users/:id', async (req, res) => {
  const { id } = req.params;
  
  try {
    const result = await pool.query(
      'SELECT * FROM users WHERE id = $1',
      [id]
    );
    
    if (result.rows.length === 0) {
      return res.status(404).json({
        status: 'error',
        message: 'Pengguna tidak ditemukan'
      });
    }
    
    res.json({
      status: 'success',
      data: result.rows[0]
    });
  } catch (err) {
    res.status(500).json({
      status: 'error',
      message: 'Gagal mengambil data pengguna',
      error: err.message
    });
  }
});

// UPDATE - Update pengguna
app.put('/api/users/:id', upload.single('foto_profil'), async (req, res) => {
  const { id } = req.params;
  const { nama, email } = req.body;
  
  try {
    // Ambil data lama
    const oldData = await pool.query('SELECT * FROM users WHERE id = $1', [id]);
    
    if (oldData.rows.length === 0) {
      return res.status(404).json({
        status: 'error',
        message: 'Pengguna tidak ditemukan'
      });
    }
    
    const foto_profil = req.file 
      ? `/uploads/${req.file.filename}` 
      : oldData.rows[0].foto_profil;
    
    const result = await pool.query(
      'UPDATE users SET nama = $1, email = $2, foto_profil = $3 WHERE id = $4 RETURNING *',
      [nama, email, foto_profil, id]
    );
    
    // Hapus foto lama jika ada foto baru
    if (req.file && oldData.rows[0].foto_profil) {
      const oldPath = path.join(__dirname, oldData.rows[0].foto_profil);
      if (fs.existsSync(oldPath)) {
        fs.unlinkSync(oldPath);
      }
    }
    
    res.json({
      status: 'success',
      message: 'Pengguna berhasil diupdate',
      data: result.rows[0]
    });
  } catch (err) {
    res.status(500).json({
      status: 'error',
      message: 'Gagal mengupdate pengguna',
      error: err.message
    });
  }
});

// DELETE - Hapus pengguna
app.delete('/api/users/:id', async (req, res) => {
  const { id } = req.params;
  
  try {
    const userData = await pool.query('SELECT * FROM users WHERE id = $1', [id]);
    
    if (userData.rows.length === 0) {
      return res.status(404).json({
        status: 'error',
        message: 'Pengguna tidak ditemukan'
      });
    }
    
    await pool.query('DELETE FROM users WHERE id = $1', [id]);
    
    // Hapus foto profil
    if (userData.rows[0].foto_profil) {
      const filePath = path.join(__dirname, userData.rows[0].foto_profil);
      if (fs.existsSync(filePath)) {
        fs.unlinkSync(filePath);
      }
    }
    
    res.json({
      status: 'success',
      message: 'Pengguna berhasil dihapus'
    });
  } catch (err) {
    res.status(500).json({
      status: 'error',
      message: 'Gagal menghapus pengguna',
      error: err.message
    });
  }
});

// Error handling middleware
app.use((err, req, res, next) => {
  if (err instanceof multer.MulterError) {
    return res.status(400).json({
      status: 'error',
      message: err.message
    });
  }
  
  res.status(500).json({
    status: 'error',
    message: err.message || 'Internal server error'
  });
});

// Start server
app.listen(PORT, async () => {
  console.log(`🚀 Server running on port ${PORT}`);
  console.log(`📁 Storage path: ${uploadDir}`);
  await initDatabase();
});

// Graceful shutdown
process.on('SIGTERM', async () => {
  console.log('SIGTERM received, closing server...');
  await pool.end();
  process.exit(0);
});