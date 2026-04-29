export function notFound(req, res, next) {
  res.status(404).json({ error: 'Not found', path: req.originalUrl });
}

export function errorHandler(err, req, res, next) {
  const status = err.response?.status || err.status || 500;
  const upstream = err.response?.data;
  res.status(status).json({
    error: err.message || 'Internal server error',
    ...(upstream ? { upstream } : {}),
  });
}
