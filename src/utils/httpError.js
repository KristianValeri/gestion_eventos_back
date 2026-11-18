// Error con código HTTP: los controladores lo lanzan y el errorHandler lo traduce a respuesta
class HttpError extends Error {
  constructor(status, message) {
    super(message)
    this.status = status
  }
}

module.exports = { HttpError }
