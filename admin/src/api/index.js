import axios from 'axios';
import { ElMessage } from 'element-plus';

const api = axios.create({
  baseURL: '/v1',  // 生产环境替换为实际服务器地址，如 'https://your-domain.com/v1'
  timeout: 10000,
});

api.interceptors.request.use(config => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = 'Bearer ' + token;
  }
  return config;
});

api.interceptors.response.use(
  res => res.data,
  err => {
    ElMessage.error(err.response?.data?.message || '网络错误');
    return Promise.reject(err);
  }
);

export default api;
