const mongoose = require('mongoose');
const Schema = mongoose.Schema;

const groupSchema = new Schema({
  name: {
    type: String,
    required: true
  },

  avatar: {
    type: String,
    default: null
  },

  members: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  }],

  createdBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  unreadBy: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  }],

  deletedBy: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Group'
  }]  


}, { timestamps: true });

module.exports = mongoose.model('Group', groupSchema);
