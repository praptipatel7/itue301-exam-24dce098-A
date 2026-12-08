function notFound(req, res) {
  res.status(404).json({ success: false, message: `Route not found: ${req.originalUrl}` });
}

function errorHandler(err, req, res, next) {
  // Mongoose validation error -> 400 with list of messages
  if (err.name === "ValidationError") {
    const errors = Object.values(err.errors).map((e) => e.message);
    return res.status(400).json({ success: false, message: "Validation failed", errors });
  }
  // Duplicate key (e.g. email already registered) -> 409
  if (err.code === 11000) {
    const field = Object.keys(err.keyPattern || {})[0] || "value";
    return res.status(409).json({ success: false, message: `${field} already exists` });
  }
  // Invalid ObjectId -> 400
  if (err.name === "CastError") {
    return res.status(400).json({ success: false, message: `Invalid ${err.path}` });
  }
  console.error(err);
  res.status(err.status || 500).json({ success: false, message: "Internal server error" });
}

module.exports = { notFound, errorHandler };