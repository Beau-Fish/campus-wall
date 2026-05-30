const api = require('../../utils/api');
const { formatTime } = require('../../utils/format');

Page({
  data: {
    post: null,
    comments: [],
    commentText: '',
    replyTo: null,
  },

  onLoad(options) {
    this.setData({ postId: options.id });
    this.loadPost();
    this.loadComments();
  },

  loadPost() {
    api.get('/posts/' + this.data.postId).then(post => {
      post.timeText = formatTime(post.createdAt);
      this.setData({ post });
    });
  },

  loadComments() {
    api.get('/posts/' + this.data.postId + '/comments', {
      page: 1,
      pageSize: 50,
    }).then(data => {
      this.setData({ comments: data.list });
    });
  },

  onLike() {
    api.post('/likes/toggle', {
      targetType: 'post',
      targetId: Number(this.data.postId),
    }).then(res => {
      const post = this.data.post;
      if (res.liked) {
        post.likeCount = res.likeCount;
        wx.showToast({ title: '已点赞', icon: 'none' });
      } else {
        post.likeCount = Math.max(0, post.likeCount - 1);
        wx.showToast({ title: '已取消', icon: 'none' });
      }
      post.isLiked = res.liked;
      this.setData({ post });
    });
  },

  onCommentInput(e) {
    this.setData({ commentText: e.detail.value });
  },

  onSendComment() {
    const text = this.data.commentText.trim();
    if (!text) return;

    const body = { content: text };
    if (this.data.replyTo) {
      body.parentId = this.data.replyTo;
    }

    api.post('/posts/' + this.data.postId + '/comments', body).then(() => {
      this.setData({ commentText: '', replyTo: null });
      this.loadComments();
      this.loadPost();
    });
  },

  onReply(e) {
    this.setData({ replyTo: e.detail.commentId, commentText: '回复: ' });
  },

  onPreview(e) {
    const index = e.currentTarget.dataset.index;
    const urls = this.data.post.images;
    wx.previewImage({ current: urls[index], urls });
  },
});
