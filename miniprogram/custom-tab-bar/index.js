Component({
  data: {
    selected: 0,
    list: [
      { pagePath: '/pages/index/index', text: '校园', icon: '■' },
      { pagePath: '/pages/discover/discover', text: '发现', icon: '◆', iconClass: 'scale-up' },
      { pagePath: '/pages/publish/publish', text: '', icon: '' },
      { pagePath: '/pages/messages/messages', text: '消息', icon: '◉' },
      { pagePath: '/pages/mine/mine', text: '我的', icon: '●', iconClass: 'scale-up' },
    ],
  },

  methods: {
    switchTab(e) {
      const { index, path } = e.currentTarget.dataset;
      if (this.data.selected === index) return;
      wx.switchTab({ url: path });
    },
  },
});
