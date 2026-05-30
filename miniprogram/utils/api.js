const BASE_URL = 'https://your-domain.com/v1';  // 替换为实际服务器地址

function request(method, path, data = {}) {
  const app = getApp();
  const token = app.globalData.token;

  return new Promise((resolve, reject) => {
    wx.request({
      url: BASE_URL + path,
      method,
      data,
      header: {
        'Content-Type': 'application/json',
        ...(token ? { 'Authorization': 'Bearer ' + token } : {}),
      },
      success(res) {
        if (res.statusCode === 200) {
          const body = res.data;
          if (body.code === 0) {
            resolve(body.data);
          } else {
            wx.showToast({ title: body.message, icon: 'none' });
            reject(body);
          }
        } else if (res.statusCode === 401) {
          wx.removeStorageSync('token');
          app.globalData.token = '';
          wx.showToast({ title: '请先登录', icon: 'none' });
          reject(res);
        } else {
          reject(res);
        }
      },
      fail(err) {
        wx.showToast({ title: '网络错误', icon: 'none' });
        reject(err);
      },
    });
  });
}

module.exports = {
  get: (path, data) => request('GET', path, data),
  post: (path, data) => request('POST', path, data),
  put: (path, data) => request('PUT', path, data),
  del: (path, data) => request('DELETE', path, data),
};

module.exports.getNotifications = () => request('GET', '/notifications', { pageSize: 50 });
module.exports.readAllNotifications = () => request('PUT', '/notifications/read-all');
