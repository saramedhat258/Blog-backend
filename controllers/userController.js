

const User = require('../models/User');
const AppError = require('../utils/AppError');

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

const getUser = async (req, res, next) => {
  try {

    const user = await User.findById(req.params.id).select('-password');

    
    if (!user) {
      return next(new AppError('No user found with this ID', 404));
    }

    res.status(200).json({
      status: 'success',
      data: { user },
    });
  } catch (error) {
    next(error);
  }
};

const updateUser = async (req, res, next) => {
  try {
    const { id } = req.params;

    if (req.user.role !== 'super-admin' && req.user._id.toString() !== id) {
      return next(new AppError('You can only update your own account', 403));
    }

    const allowedFields = { username: req.body.username, email: req.body.email };

    const updateData = Object.fromEntries(
      Object.entries(allowedFields).filter(([_, value]) => value !== undefined)
    );

    const user = await User.findByIdAndUpdate(id, updateData, {
      new: true,
      runValidators: true,
    }).select('-password');

    if (!user) {
      return next(new AppError('No user found with this ID', 404));
    }

    res.status(200).json({
      status: 'success',
      data: { user },
    });
  } catch (error) {
    next(error);
  }
};

const deleteUser = async (req, res, next) => {
  try {
    const { id } = req.params;

    if (req.user.role !== 'super-admin' && req.user._id.toString() !== id) {
      return next(new AppError('You can only delete your own account', 403));
    }

    const user = await User.findByIdAndDelete(id);

    if (!user) {
      return next(new AppError('No user found with this ID', 404));
    }

    
    res.status(204).json({
      status: 'success',
      data: null,
    });
  } catch (error) {
    next(error);
  }
};

module.exports = { getAllUsers, getUser, updateUser, deleteUser };
