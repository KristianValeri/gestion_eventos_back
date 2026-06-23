const mongoose = require('mongoose');

const { Event } = require('../models/event')
const { isAuth } = require('../../middlewares/auth');

const getEvents = async (req, res) => {
  try {
    const events = await Event.find().populate('users', '-password')
    res.json(events)
  } catch (error) {
    res.status(500).json({ message: 'Error al obtener eventos', error: error.message })
  }
}

const getEventById = async (req, res) => {
  try {
    const { id } = req.params
    const event = await Event.findById(id).populate('users', '-password')
    if (!event) {
      return res.status(404).json({ message: 'Evento no encontrado' })
    }
    res.json(event)
  } catch (error) {
    res.status(500).json({ message: 'Error al obtener evento', error: error.message })
  }
}

const createEvent = async (req, res) => {
  try {
    const { title, description, date, location, users } = req.body
    const newEvent = new Event({ title, description, date, location, users: users || [] })
    await newEvent.save()
    res.status(201).json(newEvent)
  } catch (error) {
    res.status(500).json({ message: 'Error al crear evento', error: error.message })
  }
}

const updateEvent = async (req, res) => {
  try {
    const { id } = req.params
    const { title, description, date, location, users } = req.body
    const updatedEvent = await Event.findByIdAndUpdate(id, { title, description, date, location, users }, { new: true })
    res.json(updatedEvent)
  } catch (error) {
    res.status(500).json({ message: 'Error al actualizar evento', error: error.message })
  }
}

const deleteEvent = async (req, res) => {
  try {
    const { id } = req.params
    const deletedEvent = await Event.findByIdAndDelete(id)
    res.json(deletedEvent)
  } catch (error) {
    res.status(500).json({ message: 'Error al eliminar evento', error: error.message })
  }
}


module.exports = { getEvents, createEvent, updateEvent, deleteEvent, getEventById }