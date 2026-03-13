// const Message = require('../../app/models/Messenger');
// const Group = require('../../app/models/Group');
// const cookie = require('cookie');
// const jwt = require('jsonwebtoken');

// const SECRET_KEY = 'My_VNPT';

// module.exports = function socketServer(io) {

//   /* ========== AUTH ========== */
//   io.use((socket, next) => {
//     try {
//       const cookies = cookie.parse(socket.request.headers.cookie || '');
//       const token = cookies.token;
//       if (!token) return next(new Error('No token'));

//       const decoded = jwt.verify(token, SECRET_KEY);
//       socket.userId = decoded.id;
//       next();
//     } catch (err) {
//       next(new Error('Auth error'));
//     }
//   });

//   io.on('connection', socket => {
//     const userId = socket.userId;
//     console.log('Connected:', userId, 'Socket Id:', socket.id );

//     socket.join(userId.toString());

//     /* ================== 1–1 ================== */
//     socket.on('gui_tin_nhan', async ({ nguoiNhan, noiDung }) => {
//       if (!nguoiNhan || !noiDung) return;

//       const msg = await Message.create({
//         nguoiGui: userId,
//         nguoiNhan,
//         noiDung,
//         daDoc: false
//       });

//       const payload = {
//         nguoiGuiId: userId.toString(),
//         nguoiNhanId: nguoiNhan.toString(),
//         noiDung,
//         thoiGian: msg.createdAt
//       };

//       socket.emit('nhan_tin_nhan', payload);
//       io.to(nguoiNhan.toString()).emit('nhan_tin_nhan', payload);

//       // notify unread
//       io.to(nguoiNhan.toString()).emit('unread_message', {
//         type: 'private',
//         from: userId.toString()
//       });
//     });

//     /* ================== GROUP ================== */
//     socket.on('join_group', async groupId => {
//       socket.join(groupId);

//       await Group.findByIdAndUpdate(groupId, {
//         $pull: { unreadBy: socket.userId }
//       });
//     });

    
//     socket.on('gui_tin_nhan_group', async ({ groupId, noiDung }) => {
//       if (!groupId || !noiDung) return;

//       const group = await Group.findById(groupId);
//       if (!group) return;

//       socket.join(groupId);
//       const msg = await Message.create({
//         nguoiGui: userId,
//         roomId: groupId,
//         noiDung,
//         isGroup: true
//       });

//       io.to(groupId).emit('nhan_tin_nhan_group', {
//         groupId,
//         nguoiGuiId: userId.toString(),
//         noiDung,
//         thoiGian: msg.createdAt
//       });

//         //CẬP NHẬT unreadBy
//       group.members.forEach(memberId => {
//         if (
//           memberId.toString() !== userId &&
//           !group.unreadBy.includes(memberId)
//         ) {
//           group.unreadBy.push(memberId);
//         }
//       });

//       await group.save();

//       //báo unread cho từng member
//       group.members.forEach(memberId => {
//         if (memberId.toString() !== userId) {
//           io.to(memberId.toString()).emit('unread_message', {
//             type: 'group',
//             groupId
//           });
//         }
//       });
//     });

//     /* ================== LOAD HISTORY 1–1 ================== */
//     socket.on('load_history', async ({ nguoiNhan }) => {
//       if (!nguoiNhan) return;

//       await Message.updateMany(
//         {
//           nguoiGui: nguoiNhan,
//           nguoiNhan: userId,
//           daDoc: false
//         },
//         { daDoc: true }
//       );

//       const tinNhan = await Message.find({
//         $or: [
//           { nguoiGui: userId, nguoiNhan },
//           { nguoiGui: nguoiNhan, nguoiNhan: userId }
//         ]
//       }).sort({ createdAt: 1 });

//       socket.emit('chat_history', tinNhan.map(tn => ({
//         nguoiGuiId: tn.nguoiGui.toString(),
//         noiDung: tn.noiDung,
//         thoiGian: tn.createdAt
//       })));
//     });

//     /* ================== LOAD HISTORY GROUP ================== */
//     socket.on('_group', async ({ groupId }) => {
//       if (!groupId) return;

//       await Group.findByIdAndUpdate(groupId, {
//         $pull: { unreadBy: socket.userId }
//       });

//       const messages = await Message.find({
//         roomId: groupId,
//         isGroup: true
//       })
//         .populate('nguoiGui', 'name')
//         .sort({ createdAt: 1 });

//       socket.emit('chat_history_group', messages.map(m => ({
//         groupId,
//         nguoiGuiId: m.nguoiGui._id.toString(),
//         nguoiGuiName: m.nguoiGui.name,
//         noiDung: m.noiDung,
//         thoiGian: m.createdAt
//       })));
//     });


//     socket.on('disconnect', () => {
//       console.log('Disconnected:', userId);
//     });
//   });
// };
