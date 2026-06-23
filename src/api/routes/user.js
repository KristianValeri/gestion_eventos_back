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
const { isAuth } = require('../../middlewares/auth')

userRouter.get('/', getUsers)
userRouter.get('/:id', getUserById)
userRouter.post('/', registerUser)
userRouter.post('/register', registerUser)
userRouter.post('/login', loginUser)
userRouter.put('/:id',  putUser)
userRouter.delete('/:id', isAuth, deleteUser)

module.exports = { userRouter }
