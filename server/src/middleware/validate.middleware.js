import { AppError } from '../utils/appError.js';

export function validate(schema) {
  return (req, _res, next) => {
    const result = schema.safeParse(req.body);

    if (!result.success) {
      return next(new AppError(400, result.error.issues[0]?.message || 'Invalid request body'));
    }

    req.body = result.data;
    return next();
  };
}