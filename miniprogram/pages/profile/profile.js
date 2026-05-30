Page({
  data: {
    avatar: '',
    nickname: '',
  },

  onLoad() {
    const app = getApp();
    const info = app.globalData.userInfo || {};
    this.setData({
      avatar: info.avatar || '',
      nickname: info.nickname || '',
    });
  },

  onChangeAvatar() {
    wx.chooseImage({
      count: 1,
      sizeType: ['compressed'],
      sourceType: ['album', 'camera'],
      success: (res) => {
        this.setData({ avatar: res.tempFilePaths[0] });
      },
    });
  },

  onNicknameInput(e) {
    this.setData({ nickname: e.detail.value });
  },

  onSave() {
    const { avatar, nickname } = this.data;
    if (!nickname.trim()) {
      wx.showToast({ title: '昵称不能为空', icon: 'none' });
      return;
    }
    const app = getApp();
    app.globalData.userInfo = {
      ...app.globalData.userInfo,
      avatar,
      nickname: nickname.trim(),
    };
    wx.setStorageSync('userInfo', app.globalData.userInfo);
    wx.showToast({ title: '保存成功', icon: 'success' });
    setTimeout(() => wx.navigateBack(), 800);
  },
});
