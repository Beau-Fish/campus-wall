const api = require('./api');

function login() {
  return new Promise((resolve, reject) => {
    const app = getApp();
    const school = wx.getStorageSync('school');

    if (!school) {
      wx.reLaunch({ url: '/pages/school/school' });
      reject(new Error('请先选择学校'));
      return;
    }

    console.log('开始登录，学校：', school.code);

    wx.login({
      success(res) {
        console.log('wx.login 成功，code:', res.code);
        if (res.code) {
          api.post('/auth/login', {
            code: res.code,
            schoolCode: school.code,
          }).then(data => {
            console.log('后端登录成功:', data);
            app.globalData.token = data.token;
            app.globalData.userInfo = data.user;
            app.globalData.schoolId = data.school.id;
            app.globalData.schoolCode = data.school.code;
            wx.setStorageSync('token', data.token);
            wx.setStorageSync('school', data.school);
            wx.setStorageSync('userInfo', data.user);
            resolve(data);
          }).catch(err => {
            console.error('后端登录失败:', err);
            wx.showToast({ title: '登录失败: ' + (err.message || '网络错误'), icon: 'none' });
            reject(err);
          });
        } else {
          console.error('wx.login 没有返回 code');
          wx.showToast({ title: '登录失败', icon: 'none' });
          reject(res);
        }
      },
      fail(err) {
        console.error('wx.login 失败:', err);
        wx.showToast({ title: '微信登录失败', icon: 'none' });
        reject(err);
      },
    });
  });
}

function getToken() {
  return getApp().globalData.token;
}

function isLoggedIn() {
  return !!getApp().globalData.token;
}

module.exports = { login, getToken, isLoggedIn };
