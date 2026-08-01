const express = require('express');
const eventRouter = express.Router();
const { Event } = require('../models/event');
const { getEvents, createEvent, updateEvent, deleteEvent, getEventById, participateInEvent, addParticipant, removeParticipant } = require('../controllers/event');
const { isAuth } = require('../../middlewares/auth');

eventRouter.get('/',  getEvents)
eventRouter.get('/:id', getEventById)
eventRouter.post("/:id/participate", isAuth, participateInEvent);
eventRouter.post('/:id/participants', isAuth, addParticipant)
eventRouter.delete('/:id/participants', isAuth, removeParticipant)
eventRouter.post('/', isAuth, createEvent)
eventRouter.put('/:id', isAuth, updateEvent)
eventRouter.delete('/:id', isAuth, deleteEvent)         

module.exports = { eventRouter }
