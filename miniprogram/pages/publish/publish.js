const api = require('../../utils/api');

const BASE_URL = 'https://your-domain.com/v1';  // 替换为实际服务器地址

Page({
  data: {
    content: '',
    selectedCat: '日常投稿',
    categories: ['日常投稿', '宝藏店铺', '工作兼职', '便民信息', '二手闲置', '拼车代帮', '羊毛福利', '打听求助', '交友捞人', '吐槽爆料', '树洞投稿', '失物招领'],
    images: [],
    imageUrls: [],
    uploading: false,
    showPicker: true,
    showContact: false,
    contactType: 'wechat',
    contactAccount: '',
    contactText: '',
  },

  onShow() {
    if (typeof this.getTabBar === 'function') {
      this.getTabBar().setData({ selected: 2 });
    }
  },

  onPickCategory(e) {
    const cat = e.currentTarget.dataset.cat;
    this.setData({ selectedCat: cat, showPicker: false });
  },

  onRePickTag() {
    this.setData({ showPicker: true });
  },

  onOpenContact() {
    this.setData({ showContact: true });
  },

  onContactType(e) {
    this.setData({ contactType: e.currentTarget.dataset.type });
  },

  onContactInput(e) {
    this.setData({ contactAccount: e.detail.value });
  },

  onConfirmContact() {
    const type = this.data.contactType === 'wechat' ? '微信' : 'QQ';
    const account = this.data.contactAccount.trim();
    if (account) {
      this.setData({ contactText: type + '：' + account });
    } else {
      this.setData({ contactText: '' });
    }
    this.setData({ showContact: false });
  },

  onContentInput(e) {
    this.setData({ content: e.detail.value });
  },

  onChooseImage() {
    const max = 9 - this.data.images.length;
    if (max <= 0) {
      wx.showToast({ title: '最多9张图片', icon: 'none' });
      return;
    }
    wx.chooseImage({
      count: max,
      sizeType: ['compressed'],
      sourceType: ['album', 'camera'],
      success: (res) => {
        this.setData({ images: this.data.images.concat(res.tempFilePaths) });
      },
    });
  },

  onRemoveImage(e) {
    const idx = e.currentTarget.dataset.index;
    const images = this.data.images;
    const imageUrls = this.data.imageUrls;
    images.splice(idx, 1);
    imageUrls.splice(idx, 1);
    this.setData({ images, imageUrls });
  },

  uploadImages() {
    return new Promise((resolve, reject) => {
      const images = this.data.images;
      if (images.length === 0) {
        resolve([]);
        return;
      }

      const app = getApp();
      const token = app.globalData.token;
      let uploaded = 0;
      const urls = [];

      images.forEach((path, index) => {
        wx.uploadFile({
          url: BASE_URL + '/upload',
          filePath: path,
          name: 'file',
          header: {
            'Authorization': 'Bearer ' + token,
          },
          success(res) {
            const data = JSON.parse(res.data);
            if (data.code === 0) {
              urls[index] = data.data.url;
            }
          },
          fail() {},
          complete() {
            uploaded++;
            if (uploaded >= images.length) {
              resolve(urls.filter(u => u));
            }
          },
        });
      });
    });
  },

  async onSubmit() {
    const content = this.data.content.trim();
    if (!content) {
      wx.showToast({ title: '请输入内容', icon: 'none' });
      return;
    }

    wx.showLoading({ title: '上传图片...' });

    try {
      const imageUrls = await this.uploadImages();

      wx.showLoading({ title: '发布中...' });

      await api.post('/posts', {
        content,
        category: this.data.selectedCat,
        isAnonymous: false,
        images: imageUrls,
        contactAccount: this.data.contactAccount,
        contactText: this.data.contactText,
      });

      wx.hideLoading();
      wx.showToast({ title: '发布成功，等待审核', icon: 'success' });
      this.setData({
        content: '',
        selectedCat: '日常投稿',
        images: [],
        imageUrls: [],
        showPicker: true,
        contactType: 'wechat',
        contactAccount: '',
        contactText: '',
      });
    } catch (err) {
      wx.hideLoading();
    }
  },
});
