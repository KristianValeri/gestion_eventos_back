const mongoose = require('mongoose')

const eventSchema = new mongoose.Schema(
  {
    title: { type: String, required: [true, 'El título es obligatorio'], trim: true },
    description: { type: String, required: [true, 'La descripción es obligatoria'], trim: true },
    date: { type: Date, required: [true, 'La fecha es obligatoria'] },
    location: { type: String, required: [true, 'La ubicación es obligatoria'], trim: true },
    img: { type: String },
    createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'users' },
    // Asistentes: ids de usuarios
    participants: [{ type: mongoose.Schema.Types.ObjectId, ref: 'users' }]
  },
  { timestamps: true, collection: 'events' }
)

const Event = mongoose.model('events', eventSchema, 'events')
module.exports = { Event }
