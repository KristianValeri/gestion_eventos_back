const fs = require('fs/promises')
const path = require('path')
const { Event } = require('../models/event')
const { User } = require('../models/user')
const { HttpError } = require('../../utils/httpError')
const { UPLOADS_DIR } = require('../../middlewares/upload')

// Criterios de orden permitidos en GET /events?sort=...
const SORTS = {
  date: { date: 1 },
  '-date': { date: -1 },
  title: { title: 1 },
  '-title': { title: -1 },
  recent: { createdAt: -1 }
}

// Solo el nombre: la lista de asistentes es pública y no debe exponer emails
const PARTICIPANTS_FIELDS = 'username'

const imgPath = (file) => (file ? `/uploads/${file.filename}` : undefined)

const removeImage = async (img) => {
  if (!img?.startsWith('/uploads/')) return
  await fs.unlink(path.join(UPLOADS_DIR, path.basename(img))).catch(() => {})
}

const findEventOr404 = async (id) => {
  const event = await Event.findById(id)
  if (!event) throw new HttpError(404, 'Evento no encontrado')
  return event
}

const assertOwnerOrAdmin = (event, user) => {
  const isOwner = event.createdBy?.equals(user._id)
  if (!isOwner && user.role !== 'admin') {
    throw new HttpError(403, 'Solo el creador del evento o un admin puede modificarlo')
  }
}

const getEvents = async (req, res) => {
  const sort = SORTS[req.query.sort] || SORTS.date
  const events = await Event.find().sort(sort)
  res.json(events)
}

const getEventById = async (req, res) => {
  const event = await Event.findById(req.params.id)
    .populate({ path: 'participants', select: PARTICIPANTS_FIELDS, options: { sort: { username: 1 } } })
    .populate('createdBy', 'username')
  if (!event) throw new HttpError(404, 'Evento no encontrado')
  res.json(event)
}

const createEvent = async (req, res) => {
  const { title, description, date, location } = req.body
  try {
    const event = await Event.create({
      title,
      description,
      date,
      location,
      img: imgPath(req.file),
      createdBy: req.user._id
    })
    res.status(201).json(event)
  } catch (error) {
    await removeImage(imgPath(req.file)) // no dejamos ficheros huérfanos si falla la validación
    throw error
  }
}

const updateEvent = async (req, res) => {
  const event = await findEventOr404(req.params.id)
  assertOwnerOrAdmin(event, req.user)

  const { title, description, date, location } = req.body
  const oldImg = event.img
  Object.assign(
    event,
    Object.fromEntries(
      Object.entries({ title, description, date, location, img: imgPath(req.file) }).filter(
        ([, v]) => v !== undefined
      )
    )
  )
  await event.save()
  if (req.file) await removeImage(oldImg)
  res.json(event)
}

const deleteEvent = async (req, res) => {
  const event = await findEventOr404(req.params.id)
  assertOwnerOrAdmin(event, req.user)

  await event.deleteOne()
  await User.updateMany({ events: event._id }, { $pull: { events: event._id } })
  await removeImage(event.img)
  res.json(event)
}

// Inserta el usuario en event.participants y el evento en user.events (y al revés para salir)
const setAttendance = (attending) => async (req, res) => {
  const op = attending ? '$addToSet' : '$pull'
  const event = await Event.findByIdAndUpdate(
    req.params.id,
    { [op]: { participants: req.user._id } },
    { returnDocument: 'after' }
  ).populate({ path: 'participants', select: PARTICIPANTS_FIELDS, options: { sort: { username: 1 } } })
  if (!event) throw new HttpError(404, 'Evento no encontrado')

  await User.findByIdAndUpdate(req.user._id, { [op]: { events: event._id } })
  res.json(event)
}

module.exports = {
  getEvents,
  getEventById,
  createEvent,
  updateEvent,
  deleteEvent,
  attendEvent: setAttendance(true),
  leaveEvent: setAttendance(false)
}
