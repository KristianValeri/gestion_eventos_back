const { HttpError } = require('../utils/httpError')

const isAdmin = (req, res, next) => {
  if (req.user?.role !== 'admin') {
    throw new HttpError(403, 'Solo un administrador puede hacer esto')
  }
  next()
}

module.exports = { isAdmin }
