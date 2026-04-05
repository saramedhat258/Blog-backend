const mongoose = require('mongoose');

const groupSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Group name is required'],
      trim: true,
      unique: true,
      minlength: [3, 'Group name must be at least 3 characters'],
      maxlength: [100, 'Group name cannot exceed 100 characters'],
    },

    description: {
      type: String,
      trim: true,
      maxlength: [500, 'Description cannot exceed 500 characters'],
    },

    admins: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
      },
    ],

    members: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
      },
    ],

    permissions: {
      canPost: {
        type: Boolean,
        default: true, 
      },
    },
  },
  {
    timestamps: true,
  }
);

groupSchema.virtual('memberCount').get(function () {
  return this.members.length;
});

groupSchema.methods.isAdmin = function (userId) {
  return this.admins.some((adminId) => adminId.toString() === userId.toString());
};


groupSchema.methods.isMember = function (userId) {
  return this.members.some((memberId) => memberId.toString() === userId.toString());
};


groupSchema.methods.canUserPost = function (userId) {
  if (this.isAdmin(userId)) return true;
  if (this.isMember(userId) && this.permissions.canPost) return true;
  return false;
};

const Group = mongoose.model('Group', groupSchema);

module.exports = Group;
