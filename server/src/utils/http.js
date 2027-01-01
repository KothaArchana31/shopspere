/**
 * Wraps an async route handler so rejected promises reach the error middleware.
 * (Express 5 does this natively, but being explicit keeps behaviour obvious and version-independent.)
 */
const asyncHandler = (handler) => (req, res, next) =>
  Promise.resolve(handler(req, res, next)).catch(next);

/**
 * Sends the standard success envelope: { success: true, message?, data }.
 */
function sendSuccess(res, { status = 200, data = null, message } = {}) {
  const body = { success: true };
  if (message) body.message = message;
  body.data = data;
  return res.status(status).json(body);
}

module.exports = { asyncHandler, sendSuccess };
