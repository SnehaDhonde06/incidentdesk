import User from '../models/User.js';
import AppError from '../utils/AppError.js';
import asyncHandler from '../utils/asyncHandler.js';

// GET /api/users          -> assignee dropdown (admins + engineers)
// GET /api/users?all=true -> Team page (admin only, everyone)
export const getUsers = asyncHandler(async (req, res) => {
  const wantsAll = req.query.all === 'true' && req.user.role === 'admin';
  const filter = wantsAll ? {} : { role: { $in: ['admin', 'engineer'] } };

  const users = await User.find(filter).select('name email role createdAt').sort('name');
  res.json({ success: true, data: users });
});

// PATCH /api/users/:id/role  (admin only)
export const updateUserRole = asyncHandler(async (req, res) => {
  if (req.params.id === req.user._id.toString()) {
    throw new AppError('You cannot change your own role', 400); // prevents locking yourself out
  }
  const user = await User.findById(req.params.id);
  if (!user) throw new AppError('User not found', 404);

  user.role = req.body.role;
  await user.save();
  res.json({ success: true, data: { _id: user._id, name: user.name, role: user.role } });
});