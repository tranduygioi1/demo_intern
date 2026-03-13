

const axios = require('axios');

const API_URL = 'http://localhost:3300';

class MessengerController {


  //LOAD CHAT PAGE
  async index(req, res) {
    try {
      const selectedId = req.params.id || req.query.selectedId || null;
      const isGroup = req.path.includes('/group/');

      const response = await axios.get(
        `${API_URL}/messenger`,
        {
          params: { selectedId, isGroup },
          headers: {
            Cookie: req.headers.cookie
          }
        }
      );

      return res.render('home/chat', response.data);

    } catch (err) {
      console.error(err);
      return res.redirect('/');
    }
  }

  //UNREAD COUNT
  async getUnreadCount(req, res) {
    try {
      const response = await axios.get(
        `${API_URL}/messenger/unread-count`,   
        {
          headers: {
            Cookie: req.headers.cookie
          }
        }
      );

      return res.json(response.data);

    } catch (err) {
      console.error('Unread count error:', err.message);
      return res.json({ count: 0 });
    }
  }

  //DELETE PRIVATE CHAT

  async deleteUser(req, res) {
    try {
      await axios.delete(
        `${API_URL}/messenger/user/${req.params.id}`,   
        {
          headers: {
            Cookie: req.headers.cookie
          }
        }
      );

      return res.json({ success: true });

    } catch (err) {
      console.error('Delete user error:', err.message);
      return res.json({ success: false });
    }
  }

    //DELETE GROUP CHAT
  async deleteGroup(req, res) {
    try {
      await axios.delete(
        `${API_URL}/messenger/group/${req.params.id}`,   
        {
          headers: {
            Cookie: req.headers.cookie
          }
        }
      );

      return res.json({ success: true });

    } catch (err) {
      console.error('Delete group error:', err.message);
      return res.json({ success: false });
    }
  }
}

module.exports = new MessengerController();



// const mongoose = require('mongoose');
// const Message = require('../models/Messenger');
// const User = require('../models/User');
// const Group = require('../models/Group');

// class MessengerController {
//   async index(req, res) {
//     const isGroup = req.path.includes('/group/');
//     const selectedId = req.params.id || null;

//         /* ===============================
//           1. CHAT LIST (LEFT)
//         =============================== */
//       const conversations = await Message.aggregate([
//       {
//         $match: {
//           $and: [
//             {
//               $or: [
//                 { isGroup: false },
//                 { isGroup: { $exists: false } }
//               ]
//             },
//             {
//               $or: [
//                 { nguoiGui: req.user._id },
//                 { nguoiNhan: req.user._id }
//               ]
//             },
//             {
//               deletedBy: { $ne: req.user._id }
//             }
//           ]
//         }
//       },
//       {
//         $project: {
//           otherUser: {
//             $cond: [
//               { $eq: ['$nguoiGui', req.user._id] },
//               '$nguoiNhan',
//               '$nguoiGui'
//             ]
//           },
//           noiDung: 1,
//           createdAt: 1,
//           isUnread: {
//             $cond: [
//               {
//                 $and: [
//                   { $eq: ['$nguoiNhan', req.user._id] },
//                   { $eq: ['$daDoc', false] }
//                 ]
//               },
//               1,
//               0
//             ]
//           }
//         }
//       },
//       { $sort: { createdAt: -1 } },
//       {
//         $group: {
//           _id: '$otherUser',
//           lastMessage: { $first: '$noiDung' },
//           hasUnread: { $max: '$isUnread' }
//         }
//       }
//     ]);

//     const users = await User.find({
//       _id: { $in: conversations.map(c => c._id) }
//     }).select('name avatar');

//     const userMap = {};
//     users.forEach(u => {
//       userMap[u._id.toString()] = u;
//     });

//     const privateChats = conversations.map(c => ({
//       _id: c._id.toString(),
//       name: userMap[c._id.toString()]?.name || 'Unknown',
//       avatar: userMap[c._id.toString()]?.avatar,
//       lastMessage: c.lastMessage,
//       hasUnread: c.hasUnread === 1,
//       isGroup: false
//     }));

//     /* ===============================
//       GROUP CHAT LIST
//     =============================== */
//     const groups = await Group.find({
//       members: req.user._id,
//       $or: [
//         { deletedBy: { $exists: false } },
//         { deletedBy: { $nin: [req.user._id] } }
//       ]
//     }).select('name avatar unreadBy');


//     const groupChats = groups.map(g => ({
//       _id: g._id.toString(),
//       name: g.name,
//       avatar: g.avatar,
//       lastMessage: 'Nhóm chat',
//       hasUnread: g.unreadBy.some(
//         u => u.toString() === req.user._id.toString()
//       ),
//       isGroup: true
//     }));

//     const chatList = [...groupChats, ...privateChats];

//     /* ===============================
//       CHAT CONTENT (RIGHT)
//     =============================== */
//     let messages = [];
//     let selectedChat = null;

//     if (selectedId) {
//       if (isGroup) {
//         messages = await Message.find({
//           roomId: selectedId,
//           isGroup: true,
//           $or: [
//             { deletedBy: { $exists: false } },
//             { deletedBy: { $nin: [req.user._id] } }
//           ]
//         }).sort({ createdAt: 1 });


//         selectedChat = await Group.findById(selectedId)
//           .select('name avatar');

//       } else {
//         await Message.updateMany(
//           {
//             nguoiGui: new mongoose.Types.ObjectId(selectedId),
//             nguoiNhan: req.user._id,
//             daDoc: false
//           },
//           { daDoc: true }
//         );

//         messages = await Message.find({
//           $or: [
//             { nguoiGui: req.user._id, nguoiNhan: selectedId },
//             { nguoiGui: selectedId, nguoiNhan: req.user._id }
//           ],
//           deletedBy: { $ne: req.user._id } 
//         }).sort({ createdAt: 1 });

//         selectedChat = await User.findById(selectedId)
//           .select('name avatar');
//       }
//     }

//     /* ===============================
//       FRIEND LIST
//     =============================== */
//     const me = await User.findById(req.user._id)
//       .populate('friends', 'name avatar');

//     const friends = me.friends.map(f => ({
//       _id: f._id,
//       name: f.name,
//       avatar: f.avatar
//     }));

//     res.render('home/chat', {
//       chatList,
//       messages: messages.map(m => ({
//         noiDung: m.noiDung,
//         nguoiGui: m.nguoiGui.toString()
//       })),
//       selectedChat,
//       selectedUserId: selectedId,
//       selectedId,
//       isGroup,
//       userId: req.user._id.toString(),
//       friends
//     });
//   }
  

//   async getUnreadCount(req, res) {
//     const userId = req.user._id;

//     // ===== 1–1: đếm SỐ NGƯỜI gửi chưa đọc =====
//     const privateSenders = await Message.distinct('nguoiGui', {
//       nguoiNhan: userId,
//       daDoc: false,
//       isGroup: { $ne: true }
//     });

//     // ===== GROUP: đếm SỐ GROUP chưa đọc =====
//     const groupCount = await Group.countDocuments({
//       unreadBy: userId
//     });

//     res.json({
//       count: privateSenders.length + groupCount
//     });
//   }

//   async deleteUser(req, res, next) {
//     try {
//       const myId = req.user._id;
//       const otherId = req.params.id;


//       const result = await Message.updateMany(
//         {
//           $or: [
//             { nguoiGui: myId, nguoiNhan: otherId },
//             { nguoiGui: otherId, nguoiNhan: myId }
//           ]
//         },
//         {
//           $addToSet: { deletedBy: myId }
//         }
//       );

//       return res.json({success: true});

//     } catch (error) {
//       next(error);
//     }
//   }


//   async deleteGroup(req, res, next) {
//     try {
//       const myId = req.user._id;
//       const groupId = req.params.id;
//       await Message.updateMany(
//         {
//           roomId: groupId.toString(),
//           isGroup: true
//         },
//         {
//           $addToSet: { deletedBy: myId }
//         }
//       );

//       await Group.updateOne(
//         { _id: groupId },
//         {
//           $addToSet: { deletedBy: myId }
//         }
//       );

//       res.json({ success: true });

//     } catch (error) {
//         next(error);
//     }
//   }
// } 

// module.exports = new MessengerController();
