const api = require('../../utils/api');
const auth = require('../../utils/auth');

Page({
  data: {
    posts: [],
    page: 1,
    pageSize: 20,
    hasMore: true,
    loading: false,
    category: '',
    categories: ['', '日常投稿', '宝藏店铺', '工作兼职', '便民信息', '二手闲置', '拼车代帮', '羊毛福利', '打听求助', '交友捞人', '吐槽爆料', '树洞投稿', '失物招领'],
    sort: 'new',
    keyword: '',
    navBarHeight: 0,
    statusBarHeight: 0,
    schoolName: '',
    schoolLogo: '',
    showBanner: true,
    gridItems: [
      { text: '广告位1', num: '1' },
      { text: '广告位2', num: '2' },
      { text: '广告位3', num: '3' },
      { text: '广告位4', num: '4' },
      { text: '广告位5', num: '5' },
    ],
    hotPosts: [],
  },

  onLoad() {
    console.log('index onLoad, loggedIn:', auth.isLoggedIn());
    this.initNavBar();
    this.initBanner();
    if (!auth.isLoggedIn()) {
      console.log('not logged in, calling doLogin');
      this.doLogin();
    } else {
      console.log('logged in, loading posts');
      this.loadHotPosts();
      this.loadPosts();
    }
  },

  onShow() {
    if (typeof this.getTabBar === 'function') {
      this.getTabBar().setData({ selected: 0 });
    }
  },

  initNavBar() {
    const { statusBarHeight } = wx.getWindowInfo();
    const menu = wx.getMenuButtonBoundingClientRect();
    const navBarHeight = (menu.top - statusBarHeight) * 2 + menu.height + statusBarHeight;

    this.setData({ statusBarHeight, navBarHeight });

    const school = wx.getStorageSync('school');
    if (school) {
      this.setData({ schoolName: school.name, schoolLogo: school.logo || '' });
      wx.setNavigationBarTitle({ title: school.name });
    }
  },

  initBanner() {
    const dismissed = wx.getStorageSync('banner_dismissed');
    if (dismissed) {
      this.setData({ showBanner: false });
    }
  },

  onCloseBanner() {
    this.setData({ showBanner: false });
    wx.setStorageSync('banner_dismissed', true);
  },

  onGridTap(e) {
    const item = this.data.gridItems[e.currentTarget.dataset.index];
    wx.showToast({ title: item.text + ' · 即将上线', icon: 'none' });
  },

  doLogin() {
    auth.login()
      .then(() => {
        const school = wx.getStorageSync('school');
        if (school) this.setData({ schoolName: school.name, schoolLogo: school.logo || '' });
        this.loadHotPosts();
        this.loadPosts();
      })
      .catch(() => {
        wx.showToast({ title: '登录失败，请重试', icon: 'none' });
      });
  },

  loadPosts() {
    if (this.data.loading || !this.data.hasMore) return;
    this.setData({ loading: true });
    console.log('loadPosts called');

    const params = { page: this.data.page, pageSize: this.data.pageSize, sort: this.data.sort };
    if (this.data.category) params.category = this.data.category;
    if (this.data.keyword) params.keyword = this.data.keyword;
    console.log('loadPosts params:', JSON.stringify(params));

    api.get('/posts', params).then(data => {
      console.log('loadPosts success, count:', data.list ? data.list.length : 0);
      const posts = this.data.posts.concat(data.list);
      this.setData({
        posts,
        page: this.data.page + 1,
        hasMore: data.list.length >= this.data.pageSize,
        loading: false,
      });
    }).catch((err) => {
      console.error('loadPosts failed:', err);
      this.setData({ loading: false });
    });
  },

  loadHotPosts() {
    console.log('loadHotPosts called');
    api.get('/posts', { sort: 'hot', pageSize: 10 })
      .then(data => {
        console.log('loadHotPosts success, count:', data.list ? data.list.length : 0);
        if (data.list && data.list.length > 0) {
          this.setData({ hotPosts: data.list });
        }
      })
      .catch((err) => {
        console.error('loadHotPosts failed:', err);
      });
  },

  onReachBottom() {
    this.loadPosts();
  },

  onPullDownRefresh() {
    this.setData({ posts: [], page: 1, hasMore: true });
    this.loadPosts();
    wx.stopPullDownRefresh();
  },

  onCategoryTap(e) {
    const cat = e.currentTarget.dataset.cat;
    this.setData({ category: cat, posts: [], page: 1, hasMore: true });
    this.loadPosts();
  },

  onSortTap() {
    const next = this.data.sort === 'new' ? 'hot' : 'new';
    this.setData({ sort: next, posts: [], page: 1, hasMore: true });
    this.loadPosts();
  },

  onSearchFocus() {},

  onSearchInput(e) {
    this.setData({ keyword: e.detail.value });
  },

  onSearchConfirm() {
    this.setData({ posts: [], page: 1, hasMore: true });
    this.loadPosts();
  },
});
