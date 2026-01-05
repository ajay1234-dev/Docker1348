const Joi = require("joi");

const createNotificationValidation = (data) => {
  const schema = Joi.object({
    userId: Joi.string().required(),
    type: Joi.string()
      .valid(
        "order_created",
        "order_updated",
        "order_delivered",
        "low_stock",
        "product_added",
        "payment_success",
        "payment_failed"
      )
      .required(),
    message: Joi.string().required(),
    data: Joi.object().optional(),
  });
  return schema.validate(data);
};

module.exports = {
  createNotificationValidation,
};
