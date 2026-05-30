const BASE_URL = 'https://your-domain.com/v1';  // 替换为实际服务器地址

Page({
  data: {
    code: '',
  },

  onLoad(options) {
    const code = options.code;
    if (code) {
      this.verifyAndEnter(code);
      return;
    }

    const school = wx.getStorageSync('school');
    if (school) {
      wx.reLaunch({ url: '/pages/index/index' });
    }
  },

  verifyAndEnter(code) {
    wx.showLoading({ title: '加载中...' });
    wx.request({
      url: BASE_URL + '/schools/by-code?code=' + code,
      success: (res) => {
        wx.hideLoading();
        if (res.data.code === 0 && res.data.data) {
          const school = res.data.data;
          wx.setStorageSync('school', school);
          wx.reLaunch({ url: '/pages/index/index' });
        } else {
          wx.showToast({ title: '邀请码无效', icon: 'none' });
        }
      },
      fail: () => {
        wx.hideLoading();
        wx.showToast({ title: '网络错误', icon: 'none' });
      },
    });
  },

  onCodeInput(e) {
    this.setData({ code: e.detail.value });
  },

  onConfirm() {
    const code = this.data.code.trim();
    if (!code) {
      wx.showToast({ title: '请输入邀请码', icon: 'none' });
      return;
    }

    wx.showLoading({ title: '验证中...' });

    wx.request({
      url: BASE_URL + '/schools/by-code?code=' + code,
      success: (res) => {
        wx.hideLoading();
        if (res.data.code === 0 && res.data.data) {
          const school = res.data.data;
          wx.setStorageSync('school', school);
          wx.reLaunch({ url: '/pages/index/index' });
        } else {
          wx.showToast({ title: '邀请码无效', icon: 'none' });
        }
      },
      fail: () => {
        wx.hideLoading();
        wx.showToast({ title: '网络错误', icon: 'none' });
      },
    });
  },
});
