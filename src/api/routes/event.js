const express = require('express')
const {
  getEvents,
  getEventById,
  createEvent,
  updateEvent,
  deleteEvent,
  attendEvent,
  leaveEvent
} = require('../controllers/event')
const { isAuth } = require('../../middlewares/auth')
const { upload } = require('../../middlewares/upload')

const eventRouter = express.Router()

eventRouter.get('/', getEvents)
eventRouter.get('/:id', getEventById)
eventRouter.post('/', isAuth, upload.single('img'), createEvent)
eventRouter.put('/:id', isAuth, upload.single('img'), updateEvent)
eventRouter.delete('/:id', isAuth, deleteEvent)
eventRouter.post('/:id/participate', isAuth, attendEvent)
eventRouter.delete('/:id/participate', isAuth, leaveEvent)

module.exports = { eventRouter }
