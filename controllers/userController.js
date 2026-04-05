const User = require('../models/User');
const AppError = require('../utils/AppError');

// GET ALL USERS - GET /users (admin, super-admin only)
const getAllUsers = async (req, res, next) => {
  try {
    const users = await User.find({}).select('-password');
    res.status(200).json({
      status: 'success',
      results: users.length,
      data: { users },
    });
  } catch (error) {
    next(error);
  }
};

// GET ONE USER - GET /users/:id
const getUser = async (req, res, next) => {
  try {
    const user = await User.findById(req.params.id).select('-password');
    if (!user) return next(new AppError('No user found with this ID', 404));

    res.status(200).json({ status: 'success', data: { user } });
  } catch (error) {
    next(error);
  }
};

// UPDATE USER - PATCH /users/:id
const updateUser = async (req, res, next) => {
  try {
    const { id } = req.params;

    // Users can only update their own account; super-admins can update anyone
    if (req.user.role !== 'super-admin' && req.user._id.toString() !== id) {
      return next(new AppError('You can only update your own account', 403));
    }

    // Only allow safe fields - never allow role or password here
    const allowedFields = {};
    if (req.body.username) allowedFields.username = req.body.username;
    if (req.body.email) allowedFields.email = req.body.email;

    const user = await User.findByIdAndUpdate(id, allowedFields, {
      new: true,
      runValidators: true,
    }).select('-password');

    if (!user) return next(new AppError('No user found with this ID', 404));

    res.status(200).json({ status: 'success', data: { user } });
  } catch (error) {
    next(error);
  }
};

// DELETE USER - DELETE /users/:id
const deleteUser = async (req, res, next) => {
  try {
    const { id } = req.params;

    if (req.user.role !== 'super-admin' && req.user._id.toString() !== id) {
      return next(new AppError('You can only delete your own account', 403));
    }

    const user = await User.findByIdAndDelete(id);
    if (!user) return next(new AppError('No user found with this ID', 404));

    res.status(204).send();
  } catch (error) {
    next(error);
  }
};

module.exports = { getAllUsers, getUser, updateUser, deleteUser };
