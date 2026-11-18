const { User } = require('../api/models/user')
const { verifyToken } = require('../config/jwt')
const { HttpError } = require('../utils/httpError')

// Verifica presencia y validez del token y deja el usuario en req.user
const isAuth = async (req, res, next) => {
  const header = req.headers.authorization
  if (!header?.startsWith('Bearer ')) {
    throw new HttpError(401, 'Token no proporcionado')
  }

  let payload
  try {
    payload = verifyToken(header.slice('Bearer '.length))
  } catch {
    throw new HttpError(401, 'Token inválido o caducado')
  }

  const user = await User.findById(payload.id)
  if (!user) throw new HttpError(401, 'El usuario del token ya no existe')

  req.user = user
  next()
}

module.exports = { isAuth }
