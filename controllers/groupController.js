const Group = require('../models/Group');
const User = require('../models/User');
const AppError = require('../utils/AppError');

const createGroup = async (req, res, next) => {
  try {
    const { name, description, permissions } = req.body;
    const group = await Group.create({
      name,
      description,
      admins: [req.user._id], 
      members: [],
      permissions: permissions || { canPost: true },
    });

    await group.populate('admins', 'username email');

    res.status(201).json({
      status: 'success',
      data: { group },
    });
  } catch (error) {
    next(error);
  }
};

const getAllGroups = async (req, res, next) => {
  try {
    const groups = await Group.find({})
      .populate('admins', 'username email')
      .populate('members', 'username email');

    res.status(200).json({
      status: 'success',
      results: groups.length,
      data: { groups },
    });
  } catch (error) {
    next(error);
  }
};

const getGroup = async (req, res, next) => {
  try {
    const group = await Group.findById(req.params.id)
      .populate('admins', 'username email')
      .populate('members', 'username email');

    if (!group) {
      return next(new AppError('No group found with this ID', 404));
    }

    res.status(200).json({
      status: 'success',
      data: { group },
    });
  } catch (error) {
    next(error);
  }
};

const addMember = async (req, res, next) => {
  try {
    const { userId } = req.body;

    if (!userId) {
      return next(new AppError('Please provide userId', 400));
    }

    const group = await Group.findById(req.params.id);
    if (!group) {
      return next(new AppError('Group not found', 404));
    }

    
    if (
      req.user.role !== 'super-admin' &&
      !group.isAdmin(req.user._id)
    ) {
      return next(new AppError('Only group admins can add members', 403));
    }

    
    const userToAdd = await User.findById(userId);
    if (!userToAdd) {
      return next(new AppError('User not found', 404));
    }

    
    if (group.isMember(userId)) {
      return next(new AppError('User is already a member of this group', 400));
    }

    const updatedGroup = await Group.findByIdAndUpdate(
      req.params.id,
      { $push: { members: userId } }, 
      { new: true }
    )
      .populate('admins', 'username email')
      .populate('members', 'username email');

    res.status(200).json({
      status: 'success',
      message: 'Member added successfully',
      data: { group: updatedGroup },
    });
  } catch (error) {
    next(error);
  }
};

const removeMember = async (req, res, next) => {
  try {
    const { userId } = req.body;

    if (!userId) {
      return next(new AppError('Please provide userId', 400));
    }

    const group = await Group.findById(req.params.id);
    if (!group) {
      return next(new AppError('Group not found', 404));
    }

    if (
      req.user.role !== 'super-admin' &&
      !group.isAdmin(req.user._id)
    ) {
      return next(new AppError('Only group admins can remove members', 403));
    }

    if (!group.isMember(userId)) {
      return next(new AppError('User is not a member of this group', 400));
    }

    
    const updatedGroup = await Group.findByIdAndUpdate(
      req.params.id,
      { $pull: { members: userId } }, 
      { new: true }
    )
      .populate('admins', 'username email')
      .populate('members', 'username email');

    res.status(200).json({
      status: 'success',
      message: 'Member removed successfully',
      data: { group: updatedGroup },
    });
  } catch (error) {
    next(error);
  }
};

const updatePermissions = async (req, res, next) => {
  try {
    const group = await Group.findById(req.params.id);
    if (!group) {
      return next(new AppError('Group not found', 404));
    }

    if (
      req.user.role !== 'super-admin' &&
      !group.isAdmin(req.user._id)
    ) {
      return next(new AppError('Only group admins can update permissions', 403));
    }

    const { canPost } = req.body;

    const updatedGroup = await Group.findByIdAndUpdate(
      req.params.id,
      { 'permissions.canPost': canPost }, 
      { new: true, runValidators: true }
    ).populate('admins', 'username email');

    res.status(200).json({
      status: 'success',
      data: { group: updatedGroup },
    });
  } catch (error) {
    next(error);
  }
};

const addAdmin = async (req, res, next) => {
  try {
    const { userId } = req.body;
    const group = await Group.findById(req.params.id);

    if (!group) return next(new AppError('Group not found', 404));

    if (req.user.role !== 'super-admin' && !group.isAdmin(req.user._id)) {
      return next(new AppError('Only group admins can add other admins', 403));
    }

    const userToAdd = await User.findById(userId);
    if (!userToAdd) return next(new AppError('User not found', 404));

    if (group.isAdmin(userId)) {
      return next(new AppError('User is already an admin', 400));
    }

    
    const updatedGroup = await Group.findByIdAndUpdate(
      req.params.id,
      {
        $push: { admins: userId },
        $addToSet: { members: userId }, 
      },
      { new: true }
    ).populate('admins', 'username email').populate('members', 'username email');

    res.status(200).json({
      status: 'success',
      data: { group: updatedGroup },
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  createGroup,
  getAllGroups,
  getGroup,
  addMember,
  removeMember,
  updatePermissions,
  addAdmin,
};
