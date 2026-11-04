const express = require('express')
const userRouter = express.Router()
const { User } = require('../models/user')
const {
  registerUser,
  loginUser,
  getUserById,
  getUsers,
  deleteUser,
  putUser
} = require('../controllers/user')
const { isAuth, isOwner } = require('../../middlewares/auth')

userRouter.get('/', getUsers)
userRouter.get('/:id', isAuth, isOwner, getUserById)
userRouter.post('/', registerUser)
userRouter.post('/register', registerUser)
userRouter.post('/login', loginUser)
userRouter.put('/:id', isAuth, isOwner, putUser)
userRouter.delete('/:id', isAuth, isOwner, deleteUser)

module.exports = { userRouter }
