


const axios = require('axios');

const API_URL = 'http://localhost:3300';

class GroupController {
  
  async create(req, res) {
    try {
      let { name, members } = req.body;
      

      if (!name) {
        return res.redirect('/messenger/group/new');
      }

      // đảm bảo members là array
      if (!Array.isArray(members)) {
        members = members ? [members] : [];
      }

      const response = await axios.post(
        `${API_URL}/messenger/group`,
        {
          name,
          members
        },
        {
          headers: {
            Cookie: req.headers.cookie
          }
        }
      );
      
      const group = response.data;

      return res.redirect(`/messenger/group/${group._id}`);

    } catch (err) {
      console.error('Create group error:', err.message);
      return res.redirect('/messenger');
    }
  }
}

module.exports = new GroupController();
