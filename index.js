require ('dotenv').config()
const express = require('express')
const cors = require('cors')
const { connectDB } = require('./src/config/db')
const { userRouter } = require('./src/api/routes/user')
const { eventRouter } = require('./src/api/routes/event')
const app = express()
app.use(cors())
const PORT = process.env.PORT || 3000

// Conectar a la base de datos
connectDB()

app.use(express.json())

// Rutas
app.use('/api/v1/users', userRouter)
app.use('/api/v1/events', eventRouter)

app.listen(PORT, () => {
  console.log(`Server running on port http://localhost:${PORT}`)
})