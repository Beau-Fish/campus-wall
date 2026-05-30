const api = require('../../utils/api');
const { formatTime } = require('../../utils/format');

const TITLES = {
  posts: '我的帖子',
  likes: '收到的赞',
  comments: '收到的评论',
  favs: '我的收藏',
};

Page({
  data: {
    type: '',
    posts: [],
  },

  onLoad(options) {
    const type = options.type || 'posts';
    this.setData({ type });
    wx.setNavigationBarTitle({ title: TITLES[type] || '列表' });
    this.loadPosts(type);
  },

  loadPosts(type) {
    const params = { page: 1, pageSize: 50, my: 1 };
    api.get('/posts', params).then(data => {
      let list = (data.list || []).map(p => ({ ...p, timeText: formatTime(p.createdAt) }));

      switch (type) {
        case 'posts':
          break;
        case 'likes':
          list = list.filter(p => (p.likeCount || 0) > 0);
          break;
        case 'comments':
          list = list.filter(p => (p.commentCount || 0) > 0);
          break;
        case 'favs':
          const ids = wx.getStorageSync('fav_posts') || [];
          list = list.filter(p => ids.includes(p.id));
          break;
      }

      this.setData({ posts: list });
    }).catch(() => {});
  },

  onPostTap(e) {
    const id = e.currentTarget.dataset.id;
    wx.navigateTo({ url: '/pages/post/post?id=' + id });
  },
});
