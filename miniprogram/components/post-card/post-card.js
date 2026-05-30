const { formatTime } = require('../../utils/format');

Component({
  properties: {
    post: {
      type: Object,
      value: {},
    },
  },
  observers: {
    'post.createdAt': function(val) {
      this.setData({ timeText: formatTime(val) });
    },
  },
  methods: {
    onTap() {
      wx.navigateTo({ url: '/pages/post/post?id=' + this.properties.post.id });
    },
    onPreview(e) {
      const index = e.currentTarget.dataset.index;
      const urls = this.properties.post.images;
      wx.previewImage({ current: urls[index], urls });
    },
  },
});
