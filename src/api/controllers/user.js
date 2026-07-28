const bcrypt = require('bcrypt')

const { User } = require('../models/user')
const { generateToken } = require('../../config/jwt')
const { isAuth } = require('../../middlewares/auth')

const getUsers = async (req, res) => {
  try {
    const users = await User.find().select('-password').populate('events')
    res.json(users)
  } catch (error) {
    res
      .status(500)
      .json({ message: 'Error al obtener usuarios', error: error.message })
  }
}
const getUserById = async (req, res) => {
  try {
    const { id } = req.params
    const user = await User.findById(id).select('-password').populate('events')
    if (!user) {
      return res.status(404).json({ message: 'Usuario no encontrado' })
    }
    res.json(user)
  } catch (error) {
    res
      .status(500)
      .json({ message: 'Error al obtener usuario', error: error.message })
  }
}
const registerUser = async (req, res) => {
  try {
    const { username, email, password } = req.body

    const existingUser = await User.findOne({ email })
    if (existingUser) {
      return res
        .status(409)
        .json({ message: 'El correo electrónico ya está en uso' })
    }

    const hashedPassword = await bcrypt.hash(password, 10)
    const newUser = await User.create({
      username: username,
      email,
      password: hashedPassword
    })
    res.status(201).json(newUser)
  } catch (error) {
    console.error(error)
    res
      .status(500)
      .json({ message: 'Error al registrar usuario', error: error.message })
  }
}

const loginUser = async (req, res, next) => {
  try {
    const user = await User.findOne({ email: req.body.email })
    if (!user) return res.status(404).json({ message: 'Usuario no encontrado' })

    if (user) {
      if (bcrypt.compareSync(req.body.password, user.password)) {
        const token = generateToken(user._id)
        return res
          .status(200)
          .json({ message: 'Inicio de sesión exitoso', token })
      } else {
        return res
          .status(400)
          .json({ message: 'Contraseña o usuario incorrectos' })
      }
    }
  } catch (error) {
    return res
      .status(500)
      .json({ message: 'Error al iniciar sesión', error: error.message })
  }
}

const deleteUser = async (req, res) => {
  try {
    const { id } = req.params
    const deletedUser = await User.findByIdAndDelete(id)
    res.json(deletedUser)
  } catch (error) {
    res
      .status(500)
      .json({ message: 'Error al eliminar usuario', error: error.message })
  }
}
const putUser = async (req, res) => {
  try {
    const { id } = req.params
    const { username, email, password, events } = req.body
    const updateData = {}

    if (username !== undefined) updateData.username = username
    if (email !== undefined) updateData.email = email
    if (password !== undefined)
      updateData.password = bcrypt.hashSync(password, 10)
    if (events !== undefined) updateData.events = events

    const updatedUser = await User.findByIdAndUpdate(id, updateData, {
      new: true
    }).populate('events')
    res.json(updatedUser)
  } catch (error) {
    res
      .status(500)
      .json({ message: 'Error al actualizar usuario', error: error.message })
  }
}
module.exports = {
  getUsers,
  getUserById,
  loginUser,
  registerUser,
  deleteUser,
  putUser
}
