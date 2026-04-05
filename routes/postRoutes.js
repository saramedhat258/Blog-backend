const express = require('express');
const {
  getAllPosts,
  getMyPosts,
  getPost,
  createPost,
  updatePost,
  deletePost,
} = require('../controllers/postController');
const { protect } = require('../middleware/auth');
const validate = require('../middleware/validate');
const { multerUpload, uploadOnImageKit } = require('../middleware/upload');

const router = express.Router();
router.use(protect);
router.get('/my-posts', getMyPosts);
router.get('/', getAllPosts);
router.get('/:id', getPost);
router.post(
  '/',
  validate('createPost'),
  multerUpload,
  uploadOnImageKit,
  createPost
);
router.patch('/:id', validate('updatePost'), updatePost);
router.delete('/:id', deletePost);

module.exports = router;
