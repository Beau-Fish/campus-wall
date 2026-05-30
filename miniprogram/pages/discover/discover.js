const api = require('../../utils/api');

Page({
  data: {
    keyword: '',
    searchHistory: [],
    hotPosts: [],
    showResult: false,
    searchPosts: [],
  },

  onShow() {
    if (typeof this.getTabBar === 'function') {
      this.getTabBar().setData({ selected: 1 });
    }
    this.loadSearchHistory();
    this.loadHotPosts();
  },

  onLoad() {
    const school = wx.getStorageSync('school');
    if (school) wx.setNavigationBarTitle({ title: school.name });
    this.loadSearchHistory();
    this.loadHotPosts();
  },

  loadSearchHistory() {
    const history = wx.getStorageSync('search_history') || [];
    this.setData({ searchHistory: history });
  },

  loadHotPosts() {
    api.get('/posts', { sort: 'hot', pageSize: 10 })
      .then(data => {
        if (data.list && data.list.length > 0) {
          this.setData({ hotPosts: data.list });
        }
      })
      .catch(() => {});
  },

  onSearchInput(e) {
    this.setData({ keyword: e.detail.value });
  },

  onSearchConfirm() {
    const keyword = this.data.keyword.trim();
    if (!keyword) return;

    this.saveSearchHistory(keyword);
    this.doSearch(keyword);
  },

  onHistoryTap(e) {
    const keyword = e.currentTarget.dataset.keyword;
    this.setData({ keyword });
    this.doSearch(keyword);
  },

  saveSearchHistory(keyword) {
    let history = this.data.searchHistory.filter(h => h !== keyword);
    history.unshift(keyword);
    if (history.length > 10) history = history.slice(0, 10);
    this.setData({ searchHistory: history });
    wx.setStorageSync('search_history', history);
  },

  onClearHistory() {
    this.setData({ searchHistory: [] });
    wx.setStorageSync('search_history', []);
  },

  doSearch(keyword) {
    wx.showLoading({ title: '搜索中...' });
    api.get('/posts', { keyword, pageSize: 20 })
      .then(data => {
        this.setData({ searchPosts: data.list || [], showResult: true });
        wx.hideLoading();
      })
      .catch(() => {
        wx.hideLoading();
        this.setData({ searchPosts: [] });
      });
  },

  onRankItemTap(e) {
    const id = e.currentTarget.dataset.id;
    wx.navigateTo({ url: '/pages/post/post?id=' + id });
  },

  onPostTap(e) {
    const id = e.currentTarget.dataset.id;
    wx.navigateTo({ url: '/pages/post/post?id=' + id });
  },
});
