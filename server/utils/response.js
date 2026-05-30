export function success(data, message = 'ok') {
  return { code: 0, message, data };
}

export function fail(message = 'error', code = -1) {
  return { code, message, data: null };
}

export function paginate(list, total, page, pageSize, extra = {}) {
  return {
    code: 0,
    message: 'ok',
    data: { list, total, page, pageSize, ...extra },
  };
}
