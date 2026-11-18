const multer = require('multer')
const { MAX_SIZE_MB } = require('./upload')

const notFound = (req, res) => {
  res.status(404).json({ message: `Ruta no encontrada: ${req.method} ${req.originalUrl}` })
}

// Punto único donde cualquier error (lanzado en un controlador o middleware) se convierte en respuesta JSON
// eslint-disable-next-line no-unused-vars
const errorHandler = (err, req, res, next) => {
  if (err.type === 'entity.parse.failed') {
    return res.status(400).json({ message: 'El cuerpo de la petición no es JSON válido' })
  }

  if (err.status) return res.status(err.status).json({ message: err.message })

  if (err instanceof multer.MulterError) {
    const message =
      err.code === 'LIMIT_FILE_SIZE'
        ? `La imagen no puede superar ${MAX_SIZE_MB} MB`
        : `Error al subir el fichero: ${err.message}`
    return res.status(400).json({ message })
  }

  if (err.name === 'CastError') {
    return res.status(400).json({ message: `Identificador no válido: ${err.value}` })
  }

  if (err.name === 'ValidationError') {
    const message = Object.values(err.errors).map((e) => e.message).join('. ')
    return res.status(400).json({ message })
  }

  if (err.code === 11000) {
    const field = Object.keys(err.keyValue || {})[0] || 'campo'
    return res.status(409).json({ message: `Ya existe un usuario con ese ${field}` })
  }

  console.error(err)
  res.status(500).json({ message: 'Error interno del servidor' })
}

module.exports = { notFound, errorHandler }
