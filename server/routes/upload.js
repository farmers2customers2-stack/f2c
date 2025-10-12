const express = require('express');
const multer = require('multer');
const path = require('path');
const fs = require('fs');
const { v4: uuidv4 } = require('uuid');
const { authenticateToken, requireAdmin } = require('../middleware/auth');

const router = express.Router();

// Create uploads directory if it doesn't exist
const uploadDir = path.join(__dirname, '../uploads');
if (!fs.existsSync(uploadDir)) {
  fs.mkdirSync(uploadDir, { recursive: true });
}

// Configure multer for file upload
const storage = multer.diskStorage({
  destination: (/** @type {any} */ req, /** @type {any} */ file, /** @type {any} */ cb) => {
    const folder = req.body.folder || 'general';
    const dir = path.join(uploadDir, folder);
    
    if (!fs.existsSync(dir)) {
      fs.mkdirSync(dir, { recursive: true });
    }
    
    cb(null, dir);
  },
  filename: (/** @type {any} */ req, /** @type {any} */ file, /** @type {any} */ cb) => {
    const ext = path.extname(file.originalname);
    cb(null, `${uuidv4()}${ext}`);
  }
});

// File filter
const fileFilter = (/** @type {any} */ req, /** @type {any} */ file, /** @type {any} */ cb) => {
  const allowedTypes = ['image/jpeg', 'image/png', 'image/gif', 'image/webp'];
  if (allowedTypes.includes(file.mimetype)) {
    cb(null, true);
  } else {
    cb(new Error('Invalid file type. Only images are allowed.'), false);
  }
};

const upload = multer({
  storage,
  fileFilter,
  limits: { fileSize: 5 * 1024 * 1024 } // 5MB limit
});

// @route   POST /api/upload
// @desc    Upload a single file
// @access  Private
router.post('/', authenticateToken, upload.single('file'), (req, res) => {
  try {
    console.log('Upload request received:', {
      file: req.file ? 'present' : 'missing',
      body: req.body,
      headers: req.headers.authorization ? 'has auth' : 'no auth'
    });

    if (!req.file) {
      console.log('No file in request');
      return res.status(400).json({
        success: false,
        message: 'No file uploaded'
      });
    }

    const filePath = `/uploads/${req.body.folder || 'general'}/${req.file.filename}`;
    console.log('File uploaded successfully:', filePath);

    res.json({
      success: true,
      data: {
        url: filePath,
        name: req.file.originalname,
        size: req.file.size,
        mimetype: req.file.mimetype
      }
    });
  } catch (/** @type {any} */ error) {
    console.error('File upload error:', error);
    res.status(500).json({
      success: false,
      message: /** @type {Error} */ (error).message || 'Error uploading file'
    });
  }
});

// @route   POST /api/upload/multiple
// @desc    Upload multiple files
// @access  Private
router.post('/multiple', authenticateToken, upload.array('files', 10), (req, res) => {
  try {
    if (!req.files || /** @type {any[]} */ (req.files).length === 0) {
      return res.status(400).json({
        success: false,
        message: 'No files uploaded'
      });
    }

    const /** @type {any} */ filesArray = req.files;
    const /** @type {any[]} */ files = filesArray.map((/** @type {any} */ file) => ({
      url: `/uploads/${req.body.folder || 'general'}/${file.filename}`,
      name: file.originalname,
      size: file.size,
      mimetype: file.mimetype
    }));
    
    res.json({
      success: true,
      data: files
    });
  } catch (/** @type {any} */ error) {
    console.error('Multiple files upload error:', error);
    res.status(500).json({
      success: false,
      message: /** @type {Error} */ (error).message || 'Error uploading files'
    });
  }
});

// @route   DELETE /api/upload
// @desc    Delete a file
// @access  Private
router.delete('/', authenticateToken, (req, res) => {
  try {
    const { url } = req.body;
    
    if (!url) {
      return res.status(400).json({
        success: false,
        message: 'File URL is required'
      });
    }
    
    const filePath = path.join(__dirname, '..', url);
    
    if (fs.existsSync(filePath)) {
      fs.unlinkSync(filePath);
      return res.json({
        success: true,
        message: 'File deleted successfully'
      });
    }
    
    res.status(404).json({
      success: false,
      message: 'File not found'
    });
  } catch (error) {
    console.error('File delete error:', error);
    res.status(500).json({
      success: false,
      message: 'Error deleting file'
    });
  }
});

module.exports = router;
