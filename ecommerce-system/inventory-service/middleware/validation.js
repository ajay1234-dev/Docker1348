const Joi = require("joi");

const createProductValidation = (data) => {
  const schema = Joi.object({
    name: Joi.string().min(1).max(100).required(),
    description: Joi.string().max(1000).required(),
    price: Joi.number().positive().required(),
    category: Joi.string().required(),
    quantity: Joi.number().integer().min(0).required(),
    sku: Joi.string().required(),
    images: Joi.array().items(Joi.string().uri()).optional(),
    minStockLevel: Joi.number().integer().min(0).optional(),
  });
  return schema.validate(data);
};

const updateProductValidation = (data) => {
  const schema = Joi.object({
    name: Joi.string().min(1).max(100),
    description: Joi.string().max(1000),
    price: Joi.number().positive(),
    category: Joi.string(),
    quantity: Joi.number().integer().min(0),
    sku: Joi.string(),
    images: Joi.array().items(Joi.string().uri()),
    isActive: Joi.boolean(),
    minStockLevel: Joi.number().integer().min(0),
  }).min(1); // At least one field must be provided
  return schema.validate(data);
};

const updateQuantityValidation = (data) => {
  const schema = Joi.object({
    quantity: Joi.number().integer().min(0).required(),
  });
  return schema.validate(data);
};

module.exports = {
  createProductValidation,
  updateProductValidation,
  updateQuantityValidation,
};
