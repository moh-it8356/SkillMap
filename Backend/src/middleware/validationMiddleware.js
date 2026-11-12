const apiResponse = require('../utils/apiResponse');

function validate(schema) {
  return (req, res, next) => {
    if (typeof schema === 'function') {
      const errorMsg = schema(req.body, req);
      if (errorMsg) {
        return apiResponse.badRequest(res, errorMsg);
      }
    } else if (schema && typeof schema.validate === 'function') {
      const { error } = schema.validate(req.body);
      if (error) {
        return apiResponse.badRequest(res, error.details[0].message);
      }
    }
    next();
  };
}

module.exports = {
  validate,
};
