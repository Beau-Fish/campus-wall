const api = require('../../utils/api');
const { formatTime } = require('../../utils/format');

Page({
  data: {
    likeCount: 0,
    commentCount: 0,
    notifications: [],
  },

  onLoad() {
    const school = wx.getStorageSync('school');
    if (school) wx.setNavigationBarTitle({ title: school.name });
  },

  onShow() {
    if (typeof this.getTabBar === 'function') {
      this.getTabBar().setData({ selected: 3 });
    }
    this.loadNotifications();
  },

  loadNotifications() {
    api.get('/notifications', { pageSize: 50 }).then(data => {
      const list = (data.list || []).map(n => ({
        ...n,
        timeText: formatTime(n.createdAt),
      }));
      const likes = list.filter(n => n.type === 'like').length;
      const comments = list.filter(n => n.type === 'comment').length;
      this.setData({
        notifications: list,
        likeCount: likes,
        commentCount: comments,
      });
    }).catch(() => {});
  },

  onNotiTap(e) {
    const noti = e.currentTarget.dataset.noti;
    if (noti.postId) {
      wx.navigateTo({ url: '/pages/post/post?id=' + noti.postId });
    }
  },

  onTapLike() {
    const list = this.data.notifications.filter(n => n.type === 'like');
    if (list.length === 0) {
      wx.showToast({ title: '暂无点赞', icon: 'none' });
      return;
    }
  },

  onTapComment() {
    const list = this.data.notifications.filter(n => n.type === 'comment');
    if (list.length === 0) {
      wx.showToast({ title: '暂无评论', icon: 'none' });
      return;
    }
  },
});
