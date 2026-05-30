const { formatTime } = require('../../utils/format');

Component({
  properties: {
    comment: {
      type: Object,
      value: {},
    },
  },
  observers: {
    'comment.createdAt': function(val) {
      this.setData({ timeText: formatTime(val) });
    },
  },
  methods: {
    onReply() {
      this.triggerEvent('reply', { commentId: this.properties.comment.id });
    },
  },
});
