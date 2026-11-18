const mongoose = require('mongoose')

const userSchema = new mongoose.Schema(
  {
    username: { type: String, required: [true, 'El nombre es obligatorio'], unique: true, trim: true },
    email: {
      type: String,
      required: [true, 'El email es obligatorio'],
      unique: true,
      trim: true,
      lowercase: true,
      match: [/^\S+@\S+\.\S+$/, 'El email no es válido']
    },
    password: { type: String, required: true },
    role: { type: String, enum: ['admin', 'user'], default: 'user' },
    events: [{ type: mongoose.Schema.Types.ObjectId, ref: 'events' }]
  },
  {
    timestamps: true,
    collection: 'users',
    // La contraseña (hasheada) nunca sale en una respuesta, se pida como se pida
    toJSON: {
      transform: (doc, ret) => {
        delete ret.password
        return ret
      }
    }
  }
)

const User = mongoose.model('users', userSchema, 'users')
module.exports = { User }
