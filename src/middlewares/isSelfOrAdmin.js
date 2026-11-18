const { HttpError } = require('../utils/httpError')

// Un usuario solo puede actuar sobre su propia cuenta (/users/:id), salvo que sea admin
const isSelfOrAdmin = (req, res, next) => {
  const isSelf = req.user._id.equals(req.params.id)
  if (!isSelf && req.user.role !== 'admin') {
    throw new HttpError(403, 'Solo puedes modificar tu propia cuenta')
  }
  next()
}

module.exports = { isSelfOrAdmin }
