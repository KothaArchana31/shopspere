const ApiError = require('../utils/ApiError');

/**
 * Validates and replaces req[source] with the parsed (trimmed/coerced) Zod output.
 * Usage: validate(schema) for the body, validate(schema, 'query') for query strings.
 */
const validate =
  (schema, source = 'body') =>
  (req, _res, next) => {
    const result = schema.safeParse(req[source]);
    if (!result.success) {
      return next(result.error);
    }
    // req.query is a getter in Express 5, so store parsed values on a dedicated property.
    if (source === 'query') {
      req.validatedQuery = result.data;
    } else {
      req[source] = result.data;
    }
    return next();
  };

const validateObjectId =
  (param = 'id') =>
  (req, _res, next) => {
    if (!/^[a-f\d]{24}$/i.test(req.params[param])) {
      return next(ApiError.badRequest(`Invalid ${param}`));
    }
    return next();
  };

module.exports = { validate, validateObjectId };
