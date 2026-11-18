const bcrypt = require('bcrypt')
const { User } = require('../models/user')
const { Event } = require('../models/event')
const { generateToken } = require('../../config/jwt')
const { HttpError } = require('../../utils/httpError')

const MIN_PASSWORD = 6

const validatePassword = (password) => {
  if (typeof password !== 'string' || password.length < MIN_PASSWORD) {
    throw new HttpError(400, `La contraseña debe tener al menos ${MIN_PASSWORD} caracteres`)
  }
}

// Respuesta común de login y registro: el front guarda token + usuario
const sendSession = (res, status, user) =>
  res.status(status).json({ token: generateToken(user._id), user })

const getUsers = async (req, res) => {
  const users = await User.find().sort({ username: 1 }).populate('events', 'title date')
  res.json(users)
}

const getMe = async (req, res) => {
  await req.user.populate('events', 'title date location img')
  res.json(req.user)
}

const getUserById = async (req, res) => {
  const user = await User.findById(req.params.id).populate('events', 'title date location img')
  if (!user) throw new HttpError(404, 'Usuario no encontrado')
  res.json(user)
}

const registerUser = async (req, res) => {
  const { username, email, password } = req.body
  validatePassword(password)

  if (await User.exists({ email: email?.toLowerCase().trim() })) {
    throw new HttpError(409, 'El correo electrónico ya está en uso')
  }

  const user = await User.create({ username, email, password: await bcrypt.hash(password, 10) })
  // Login automático: el registro devuelve ya el token
  sendSession(res, 201, user)
}

const loginUser = async (req, res) => {
  const { email, password } = req.body
  if (!email || !password) throw new HttpError(400, 'Email y contraseña son obligatorios')

  const user = await User.findOne({ email: email.toLowerCase().trim() })
  // Mismo mensaje si no existe el usuario o falla la contraseña: no revelamos qué emails están registrados
  if (!user || !(await bcrypt.compare(password, user.password))) {
    throw new HttpError(401, 'Email o contraseña incorrectos')
  }
  sendSession(res, 200, user)
}

const putUser = async (req, res) => {
  const { username, email, password, role } = req.body
  const isAdmin = req.user.role === 'admin'

  if (role !== undefined && !isAdmin) {
    throw new HttpError(403, 'Solo un administrador puede cambiar el rol')
  }

  const updateData = {}
  if (username !== undefined) updateData.username = username
  if (email !== undefined) updateData.email = email
  if (role !== undefined) updateData.role = role
  if (password !== undefined) {
    validatePassword(password)
    updateData.password = await bcrypt.hash(password, 10)
  }
  // "events" no se edita aquí: solo cambia al apuntarse/desapuntarse de un evento

  const user = await User.findByIdAndUpdate(req.params.id, updateData, {
    returnDocument: 'after',
    runValidators: true
  })
  if (!user) throw new HttpError(404, 'Usuario no encontrado')
  res.json(user)
}

const deleteUser = async (req, res) => {
  const user = await User.findByIdAndDelete(req.params.id)
  if (!user) throw new HttpError(404, 'Usuario no encontrado')
  // Que no quede como asistente fantasma en ningún evento
  await Event.updateMany({ participants: user._id }, { $pull: { participants: user._id } })
  res.json(user)
}

module.exports = { getUsers, getMe, getUserById, registerUser, loginUser, putUser, deleteUser }
