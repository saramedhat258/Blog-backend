const Post = require('../models/Post');
const Group = require('../models/Group');
const AppError = require('../utils/AppError');

const getAllPosts = async (req, res, next) => {
  try {
    
    const userGroups = await Group.find({
      $or: [
        { members: req.user._id }, 
        { admins: req.user._id },  
      ],
    }).select('_id'); 
    const groupIds = userGroups.map((g) => g._id);

    let query;
    if (req.user.role === 'super-admin') {
      query = Post.find({});
    } else {
      query = Post.find({
        $or: [
          { group: null },           
          { group: { $in: groupIds } }, 
        ],
      });
    }

    const page = parseInt(req.query.page) || 1;   
    const limit = parseInt(req.query.limit) || 10; 
    const skip = (page - 1) * limit; 

    const posts = await query
      .populate('author', 'username email')  
      .populate('group', 'name')             
      .sort('-createdAt')                    
      .skip(skip)
      .limit(limit);

    const total = await Post.countDocuments(query.getFilter());

    res.status(200).json({
      status: 'success',
      results: posts.length,
      pagination: {
        page,
        limit,
        total,
        pages: Math.ceil(total / limit),
      },
      data: { posts },
    });
  } catch (error) {
    next(error);
  }
};

const getMyPosts = async (req, res, next) => {
  try {
    const posts = await Post.find({ author: req.user._id })
      .populate('group', 'name')
      .sort('-createdAt');

    res.status(200).json({
      status: 'success',
      results: posts.length,
      data: { posts },
    });
  } catch (error) {
    next(error);
  }
};

const getPost = async (req, res, next) => {
  try {
    const post = await Post.findById(req.params.id)
      .populate('author', 'username email')
      .populate('group', 'name admins members');

    if (!post) {
      return next(new AppError('No post found with this ID', 404));
    }

    
    if (post.group && req.user.role !== 'super-admin') {
      const group = post.group; 
      const hasAccess =
        group.isAdmin(req.user._id) || group.isMember(req.user._id);

      if (!hasAccess) {
        return next(
          new AppError('You do not have access to this group post', 403)
        );
      }
    }

    res.status(200).json({
      status: 'success',
      data: { post },
    });
  } catch (error) {
    next(error);
  }
};

const createPost = async (req, res, next) => {
  try {
    const { title, content, group: groupId } = req.body;

    
    if (groupId) {
      const group = await Group.findById(groupId);

      if (!group) {
        return next(new AppError('Group not found', 404));
      }

      
      if (req.user.role !== 'super-admin') {
        if (!group.canUserPost(req.user._id)) {
          return next(
            new AppError(
              'You do not have permission to post in this group',
              403
            )
          );
        }
      }
    }

    const images = req.uploadedImages;

    const post = await Post.create({
      title,
      content,
      images,
      author: req.user._id, 
      group: groupId || null,
    });

    
    await post.populate('author', 'username email');

    res.status(201).json({
      status: 'success',
      data: { post },
    });
  } catch (error) {
    next(error);
  }
};

const updatePost = async (req, res, next) => {
  try {
    const post = await Post.findById(req.params.id);

    if (!post) {
      return next(new AppError('No post found with this ID', 404));
    }

    
    
    const isOwner = post.author.toString() === req.user._id.toString();
    const isSuperAdmin = req.user.role === 'super-admin';

    if (!isOwner && !isSuperAdmin) {
      return next(new AppError('You can only update your own posts', 403));
    }

    
    const { title, content } = req.body;
    const updateData = {};
    if (title) updateData.title = title;
    if (content) updateData.content = content;

    const updatedPost = await Post.findByIdAndUpdate(
      req.params.id,
      updateData,
      { new: true, runValidators: true }
    ).populate('author', 'username email');

    res.status(200).json({
      status: 'success',
      data: { post: updatedPost },
    });
  } catch (error) {
    next(error);
  }
};

const deletePost = async (req, res, next) => {
  try {
    const post = await Post.findById(req.params.id);

    if (!post) {
      return next(new AppError('No post found with this ID', 404));
    }

    const isOwner = post.author.toString() === req.user._id.toString();
    const isSuperAdmin = req.user.role === 'super-admin';

    if (!isOwner && !isSuperAdmin) {
      return next(new AppError('You can only delete your own posts', 403));
    }

    await Post.findByIdAndDelete(req.params.id);

    res.status(204).json({
      status: 'success',
      data: null,
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getAllPosts,
  getMyPosts,
  getPost,
  createPost,
  updatePost,
  deletePost,
};
