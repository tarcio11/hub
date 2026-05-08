import * as Joi from 'joi';

export const envValidationSchema = Joi.object({
  NODE_ENV: Joi.string()
    .valid('development', 'production', 'test')
    .default('development'),
  PORT: Joi.number().default(3000),
  API_PREFIX: Joi.string().default('api'),
  API_VERSION: Joi.string().default('1'),
  DB_HOST: Joi.string().default('localhost'),
  DB_PORT: Joi.number().default(5432),
  DB_USERNAME: Joi.string().default('integra_hub'),
  DB_PASSWORD: Joi.string().default('integra_hub'),
  DB_NAME: Joi.string().default('integra_hub'),
  DB_SSL: Joi.boolean().truthy('true').falsy('false').default(false),
  DB_POOL_SIZE: Joi.number().integer().min(1).default(10),
  DB_MIGRATIONS_RUN: Joi.boolean().truthy('true').falsy('false').default(false),
});
