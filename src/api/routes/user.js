const express = require('express')
const { getUsers, getMe, getUserById, registerUser, loginUser, putUser, deleteUser } = require('../controllers/user')
const { isAuth } = require('../../middlewares/auth')
const { isAdmin } = require('../../middlewares/isAdmin')
const { isSelfOrAdmin } = require('../../middlewares/isSelfOrAdmin')

const userRouter = express.Router()

userRouter.post('/register', registerUser)
userRouter.post('/login', loginUser)
userRouter.get('/me', isAuth, getMe)
userRouter.get('/', isAuth, isAdmin, getUsers)
userRouter.get('/:id', isAuth, getUserById)
userRouter.put('/:id', isAuth, isSelfOrAdmin, putUser)
userRouter.delete('/:id', isAuth, isSelfOrAdmin, deleteUser)

module.exports = { userRouter }
