const Joi = require('joi');
const AppError = require('../utils/AppError');

const schemas = {
  register: Joi.object({
    username: Joi.string().min(3).max(30).required().messages({
      'string.min': 'Username must be at least 3 characters',
      'string.max': 'Username cannot exceed 30 characters',
      'any.required': 'Username is required',
    }),
    email: Joi.string().email().required().messages({
      'string.email': 'Please provide a valid email address',
      'any.required': 'Email is required',
    }),
    password: Joi.string().min(6).required().messages({
      'string.min': 'Password must be at least 6 characters',
      'any.required': 'Password is required',
    }),
  }),

  login: Joi.object({
    email: Joi.string().email().required(),
    password: Joi.string().required(),
  }),

  createPost: Joi.object({
    title: Joi.string().min(3).max(200).required(),
    content: Joi.string().min(10).required(),
    
    group: Joi.string()
      .pattern(/^[0-9a-fA-F]{24}$/) 
      .optional()
      .allow(null, ''),
  }),

  updatePost: Joi.object({
    title: Joi.string().min(3).max(200).optional(),
    content: Joi.string().min(10).optional(),
  }).min(1), 

  
  createGroup: Joi.object({
    name: Joi.string().min(3).max(100).required(),
    description: Joi.string().max(500).optional().allow(''),
    permissions: Joi.object({
      canPost: Joi.boolean().optional(),
    }).optional(),
  }),

  
  updateUser: Joi.object({
    username: Joi.string().min(3).max(30).optional(),
    email: Joi.string().email().optional(),
  }).min(1),
};

const validate = (schemaName) => {
  return (req, res, next) => {
    const schema = schemas[schemaName];

    if (!schema) {
      return next(new AppError(`Validation schema '${schemaName}' not found`, 500));
    }

    const { error } = schema.validate(req.body, { abortEarly: false });
    if (error) {
      const message = error.details.map((detail) => detail.message).join('. ');
      return next(new AppError(message, 400));
    }
    next();
  };
};

module.exports = validate;
