const auth = require('./utils/auth');

App({
  globalData: {
    userInfo: null,
    token: '',
    schoolId: 1,
    schoolCode: '',
  },

  onLaunch() {
    const token = wx.getStorageSync('token');
    if (token) {
      this.globalData.token = token;
    }

    const userInfo = wx.getStorageSync('userInfo');
    if (userInfo) {
      this.globalData.userInfo = userInfo;
    }

    const school = wx.getStorageSync('school');
    if (school) {
      this.globalData.schoolId = school.id;
      this.globalData.schoolCode = school.code;
    }

    if (school && token) {
      auth.login().catch(() => {});
    }
  },
});
