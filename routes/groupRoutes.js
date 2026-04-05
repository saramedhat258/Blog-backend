const express = require('express');
const {
  createGroup,
  getAllGroups,
  getGroup,
  addMember,
  removeMember,
  updatePermissions,
  addAdmin,
} = require('../controllers/groupController');
const { protect } = require('../middleware/auth');
const validate = require('../middleware/validate');

const router = express.Router();
router.use(protect);
router.get('/', getAllGroups);
router.post('/', validate('createGroup'), createGroup);
router.get('/:id', getGroup);
router.post('/:id/add-member', addMember);
router.delete('/:id/remove-member', removeMember);
router.patch('/:id/permissions', updatePermissions);
router.post('/:id/add-admin', addAdmin);

module.exports = router;
