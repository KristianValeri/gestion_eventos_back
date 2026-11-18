const path = require('path')
const crypto = require('crypto')
const multer = require('multer')
const { HttpError } = require('../utils/httpError')

const UPLOADS_DIR = path.join(__dirname, '../../uploads')
const ALLOWED_TYPES = ['image/jpeg', 'image/png', 'image/webp', 'image/gif']
const MAX_SIZE_MB = 5

const storage = multer.diskStorage({
  destination: UPLOADS_DIR,
  filename: (req, file, cb) => {
    const ext = path.extname(file.originalname).toLowerCase()
    cb(null, `${Date.now()}-${crypto.randomUUID()}${ext}`)
  }
})

const upload = multer({
  storage,
  limits: { fileSize: MAX_SIZE_MB * 1024 * 1024 },
  fileFilter: (req, file, cb) => {
    if (ALLOWED_TYPES.includes(file.mimetype)) return cb(null, true)
    cb(new HttpError(400, 'Solo se permiten imágenes JPG, PNG, WEBP o GIF'))
  }
})

module.exports = { upload, UPLOADS_DIR, MAX_SIZE_MB }
