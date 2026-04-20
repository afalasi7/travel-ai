import cors from 'cors'
import express from 'express'

import { tripsRouter } from './routes/trips.js'

const app = express()
const port = Number(process.env.PORT ?? 8787)

app.use(cors())
app.use(express.json())
app.use('/trips', tripsRouter)

app.listen(port, () => {
  console.log(`Travel itinerary API listening on http://localhost:${port}`)
})
