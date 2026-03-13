const express = require('express');
const router = express.Router();
const LoginController = require('../app/controllers/LoginController')
const MessengerController = require('../app/controllers/MessengerController');
const GroupController = require('../app/controllers/GroupController')

router.get('/', LoginController.checkLogin, MessengerController.index);

router.get('/user/:id', LoginController.checkLogin, MessengerController.index);

router.get('/unread/count', LoginController.checkLogin, MessengerController.getUnreadCount);

router.post('/group/new', LoginController.checkLogin, GroupController.create);

router.get('/group/:id', LoginController.checkLogin, MessengerController.index);

router.delete('/user/:id', LoginController.checkLogin, MessengerController.deleteUser);

router.delete('/group/:id', LoginController.checkLogin, MessengerController.deleteGroup);

module.exports = router;
