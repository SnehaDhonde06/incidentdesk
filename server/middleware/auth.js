import jwt from 'jsonwebtoken';
import User from '../models/User.js';
import AppError from '../utils/AppError.js';
import asyncHandler from '../utils/asyncHandler.js';

// AUTHENTICATION: who are you?
export const protect = asyncHandler(async (req, res, next) => {
  const header = req.headers.authorization;
  if (!header || !header.startsWith('Bearer ')) {
    throw new AppError('Not logged in. Token missing.', 401);
  }

  const token = header.split(' ')[1];
  const decoded = jwt.verify(token, process.env.JWT_SECRET); // throws if invalid/expired

  const user = await User.findById(decoded.id);
  if (!user) throw new AppError('User no longer exists.', 401);

  req.user = user; // available to every next function
  next();
});

// AUTHORIZATION: are you allowed? Usage: authorize('admin', 'engineer')
export const authorize = (...roles) => (req, res, next) => {
  if (!roles.includes(req.user.role)) {
    throw new AppError(`Role "${req.user.role}" is not allowed to do this.`, 403);
  }
  next();
};