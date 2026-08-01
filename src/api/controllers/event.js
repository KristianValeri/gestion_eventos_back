const mongoose = require('mongoose');

const { Event } = require('../models/event')
const { isAuth } = require('../../middlewares/auth');
const { request } = require('express');

const getEvents = async (req, res) => {
  try {
   
    
   
     const events = await Event.find()
    res.json(events)
  } catch (error) {
    res.status(500).json({ message: 'Error al obtener eventos', error: error.message })
  }
}

const getEventById = async (req, res) => {
  try {
    const { id } = req.params
    const event = await Event.findById(id).populate('participants', '-password')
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
    const { title, description, date, location, users, img } = req.body
    const newEvent = new Event({ title, description, date, location, img, users: users || [] })
    await newEvent.save()
    res.status(201).json(newEvent)
  } catch (error) {
    res.status(500).json({ message: 'Error al crear evento', error: error.message })
  }
}

const updateEvent = async (req, res) => {
  try {
    const { id } = req.params
    const { title, description, date, location, users, img } = req.body
    const updatedEvent = await Event.findByIdAndUpdate(id, { title, description, date, location, img,users }, { new: true })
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
const participateInEvent = async (req, res) => {
  try {
    const { id } = req.params
    const userId = req.user._id

    const event = await Event.findById(id)
    if (!event) {
      return res.status(404).json({ message: 'Evento no encontrado' })
    }
    if (event.participants.includes(userId)) {
      return res.status(400).json({ message: 'El usuario ya está participando en este evento' })
    }

    event.participants.push(userId)
    await event.save()

    res.json(event)
  } catch (error) {
    res.status(500).json({ message: 'Error al participar en el evento', error: error.message })
  }
}
const addParticipant = async (req, res) => {
  try {
    const { id } = req.params
    const userId = req.user._id

    const event = await Event.findById(id)
    if (!event) {
      return res.status(404).json({ message: 'Evento no encontrado' })
    }

    if (!event.participants.some((p) => p.equals(userId))) {
      event.participants.push(userId)
      await event.save()
    }

    const populated = await Event.findById(id).populate('participants', '-password')
    res.status(201).json(populated)
  } catch (error) {
    res.status(500).json({ message: 'Error al participar en el evento', error: error.message })
  }
}

const removeParticipant = async (req, res) => {
  try {
    const { id } = req.params
    const userId = req.user._id

    const event = await Event.findById(id)
    if (!event) {
      return res.status(404).json({ message: 'Evento no encontrado' })
    }

    event.participants = event.participants.filter((p) => !p.equals(userId))
    await event.save()

    const populated = await Event.findById(id).populate('participants', '-password')
    res.json(populated)
  } catch (error) {
    res.status(500).json({ message: 'Error al cancelar la participación', error: error.message })
  }
}

module.exports = { getEvents, createEvent, updateEvent, deleteEvent, getEventById, participateInEvent, addParticipant, removeParticipant }
