const express = require('express');
const {
  getAllUsers,
  getUser,
  updateUser,
  deleteUser,
} = require('../controllers/userController');
const { protect, restrictTo } = require('../middleware/auth');
const validate = require('../middleware/validate');

const router = express.Router();

router.use(protect);
router.get('/',restrictTo('admin', 'super-admin'), getAllUsers);
router.get('/:id', getUser);
router.patch('/:id', validate('updateUser'), updateUser);
router.delete('/:id', deleteUser);

module.exports = router;
