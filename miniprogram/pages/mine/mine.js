const api = require('../../utils/api');
const { formatTime } = require('../../utils/format');

Page({
  data: {
    userInfo: null,
    myPosts: [],
    stats: {
      posts: 0,
      likes: 0,
      comments: 0,
      favs: 0,
    },
  },

  onLoad() {
    const school = wx.getStorageSync('school');
    if (school) wx.setNavigationBarTitle({ title: school.name });
  },

  onShow() {
    if (typeof this.getTabBar === 'function') {
      this.getTabBar().setData({ selected: 4 });
    }
    const app = getApp();
    if (app.globalData.token) {
      if (!app.globalData.userInfo) {
        app.globalData.userInfo = wx.getStorageSync('userInfo') || {};
      }
      this.setData({ userInfo: app.globalData.userInfo || {} });
      this.loadMyPosts();
    }
  },

  onEditProfile() {
    wx.navigateTo({ url: '/pages/profile/profile' });
  },

  loadMyPosts() {
    api.get('/posts', { page: 1, pageSize: 50, my: 1 }).then(data => {
      const list = data.list || [];
      const posts = list.map(p => ({ ...p, timeText: formatTime(p.createdAt) }));

      const likes = list.reduce((sum, p) => sum + (p.likeCount || 0), 0);
      const comments = list.reduce((sum, p) => sum + (p.commentCount || 0), 0);

      this.setData({
        myPosts: posts,
        stats: {
          posts: list.length,
          likes,
          comments,
          favs: wx.getStorageSync('fav_count') || 0,
        },
      });
    }).catch(() => {});
  },

  onStatTap(e) {
    const type = e.currentTarget.dataset.type;
    wx.navigateTo({ url: '/pages/mylist/mylist?type=' + type });
  },

  filterPosts(type) {
    const posts = this.data.myPosts;
    let filtered = [];
    switch (type) {
      case 'posts':
        filtered = posts;
        break;
      case 'likes':
        filtered = posts.filter(p => (p.likeCount || 0) > 0);
        break;
      case 'comments':
        filtered = posts.filter(p => (p.commentCount || 0) > 0);
        break;
      case 'favs':
        const ids = wx.getStorageSync('fav_posts') || [];
        filtered = posts.filter(p => ids.includes(p.id));
        break;
    }
    this.setData({ displayPosts: filtered });
  },

  onVerifyTap() {
    wx.showToast({ title: '校园认证功能即将上线', icon: 'none' });
  },

  onMenuTap(e) {
    const type = e.currentTarget.dataset.type;
    switch (type) {
      case 'rules':
        wx.showToast({ title: '社区规范', icon: 'none' });
        break;
      case 'share':
        wx.showToast({ title: '分享给好友', icon: 'none' });
        break;
      case 'business':
        wx.showToast({ title: '商务联系', icon: 'none' });
        break;
      case 'contact':
        wx.showToast({ title: '联系墙墙', icon: 'none' });
        break;
      case 'feedback':
        wx.showToast({ title: '问题反馈', icon: 'none' });
        break;
      case 'clear-cache':
        wx.removeStorageSync('search_history');
        wx.removeStorageSync('banner_dismissed');
        wx.showToast({ title: '缓存已清除', icon: 'success' });
        break;
      case 'relogin':
        wx.removeStorageSync('token');
        getApp().globalData.token = '';
        this.setData({ userInfo: null, myPosts: [], stats: { posts: 0, likes: 0, comments: 0, favs: 0 } });
        wx.reLaunch({ url: '/pages/school/school' });
        break;
    }
  },

  onPostTap(e) {
    const id = e.currentTarget.dataset.id;
    wx.navigateTo({ url: '/pages/post/post?id=' + id });
  },

  onGoAdmin() {
    wx.navigateTo({ url: '/pages/admin/admin' });
  },
});
