const Joi = require('joi');

// Validation schemas
const schemas = {
  register: Joi.object({
    username: Joi.string().min(3).max(50).required(),
    password: Joi.string().min(6).max(100).required()
  }),

  login: Joi.object({
    username: Joi.string().required(),
    password: Joi.string().required()
  }),

  pageConfig: Joi.object({
    text_1: Joi.string().max(24).default('Hello!'),
    text_2: Joi.string().max(24).default('相册'),
    text_3: Joi.string().max(24).default('欢迎'),
    text_4: Joi.string().max(24).default('感谢'),
    text_5: Joi.string().max(24).default('I LOVE YOU'),
    opacity: Joi.number().integer().min(1).max(100).default(80)
  }),

  createToken: Joi.object({
    expires_at: Joi.date().iso().allow(null),
    max_visits: Joi.number().integer().positive().allow(null)
  })
};

// Validation middleware factory
function validate(schemaName) {
  return (req, res, next) => {
    const schema = schemas[schemaName];
    if (!schema) {
      return res.status(500).json({ error: 'Invalid validation schema' });
    }

    const { error, value } = schema.validate(req.body, {
      abortEarly: false,
      stripUnknown: true
    });

    if (error) {
      const messages = error.details.map(d => d.message);
      return res.status(400).json({
        error: 'Validation Error',
        messages
      });
    }

    req.validatedBody = value;
    next();
  };
}

module.exports = {
  validate,
  schemas
};
