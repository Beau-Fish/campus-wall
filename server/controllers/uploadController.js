import { success, fail } from '../utils/response.js';
import config from '../config/index.js';

export async function upload(ctx) {
  const file = ctx.request.files?.file;

  if (!file) {
    ctx.body = fail('请选择文件');
    return;
  }

  const f = Array.isArray(file) ? file[0] : file;
  const filename = f.newFilename || f.originalFilename;
  const baseUrl = config.baseUrl || ctx.origin;
  const url = `${baseUrl}/${filename}`;

  ctx.body = success({ url, filename }, '上传成功');
}
