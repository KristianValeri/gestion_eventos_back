require('dotenv').config({ path: './src/utils/.env' })
const express = require('express')
const cors = require('cors')
const { connectDB } = require('./src/config/db')
const { userRouter } = require('./src/api/routes/user')
const { eventRouter } = require('./src/api/routes/event')
const { UPLOADS_DIR } = require('./src/middlewares/upload')
const { notFound, errorHandler } = require('./src/middlewares/errorHandler')

const app = express()
const PORT = process.env.PORT || 3000

connectDB()

app.use(cors())
app.use(express.json())
app.use('/uploads', express.static(UPLOADS_DIR))

app.use('/api/v1/users', userRouter)
app.use('/api/v1/events', eventRouter)

app.use(notFound)
app.use(errorHandler)

app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`)
})
