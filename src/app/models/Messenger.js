const mongoose = require('mongoose');
const Schema = mongoose.Schema;

const messageSchema = new Schema({
    roomId: {
        type: String,
        require: true
    },

    nguoiGui: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
    },
    nguoiNhan: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        default: null
    },

    isGroup: {
        type: Boolean,
        default: false
    },

    noiDung: String,

    daDoc: {
        type: Boolean,
        default: false   
    },

    deletedBy: [{
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User'
    }]

}, {
        timestamps: true
    });
module.exports = mongoose.model('Messenger', messageSchema, "messenger")

