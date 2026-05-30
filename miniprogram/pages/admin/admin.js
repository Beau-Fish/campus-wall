const api = require('../../utils/api');

Page({
  data: {
    posts: [],
    tab: 'pending',
  },

  onShow() {
    this.loadPosts();
  },

  loadPosts() {
    const status = this.data.tab;
    api.get('/admin/posts', { status, page: 1, pageSize: 50 }).then(data => {
      this.setData({ posts: data.list });
    });
  },

  onTabTap(e) {
    const tab = e.currentTarget.dataset.tab;
    this.setData({ tab }, () => this.loadPosts());
  },

  onApprove(e) {
    const id = e.currentTarget.dataset.id;
    wx.showModal({
      title: '审核通过',
      content: '确定通过这条帖子吗？',
      success: (res) => {
        if (res.confirm) {
          api.put('/admin/posts/' + id + '/audit', { status: 'approved' }).then(() => {
            wx.showToast({ title: '已通过', icon: 'success' });
            this.loadPosts();
          });
        }
      },
    });
  },

  onReject(e) {
    const id = e.currentTarget.dataset.id;
    wx.showModal({
      title: '拒绝帖子',
      content: '确定拒绝这条帖子吗？',
      success: (res) => {
        if (res.confirm) {
          api.put('/admin/posts/' + id + '/audit', {
            status: 'rejected',
            reason: '违规内容',
          }).then(() => {
            wx.showToast({ title: '已拒绝', icon: 'success' });
            this.loadPosts();
          });
        }
      },
    });
  },
});
