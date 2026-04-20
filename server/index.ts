import { createServer } from 'node:http'

const port = Number(process.env.PORT ?? 3001)

const server = createServer((_request, response) => {
  response.statusCode = 200
  response.setHeader('content-type', 'text/plain; charset=utf-8')
  response.end('Travel itinerary API placeholder')
})

server.listen(port, () => {
  console.log(`API placeholder listening on http://localhost:${port}`)
})
