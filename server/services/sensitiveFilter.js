const sensitiveWords = [
  '赌博', '赌场', '博彩', '下注',
  '色情', '黄片', '裸聊', '约炮', '性服务',
  '毒品', '大麻', '冰毒', '海洛因',
  '枪支', '炸药', '炸弹',
  '诈骗', '兼职刷单', '日赚', '返利',
  '高利贷', '裸贷', '校园贷', '借钱',
  '代考', '替考', '作弊', '答案',
  '代课', '签到', '刷课',
  '传销', '拉人头',
  '广告推广', '加微信', '加V',
  '傻逼', '脑残', '废物', '垃圾人', '滚出去',
  '他妈的', '操你', '草泥马', '日你',
  '去死', '砍你', '弄死你', '打死',
  '习近平', '共产党', '六四', '法轮功', '台独', '藏独',
  '翻墙', 'VPN推荐', '科学上网',
  '政治', '民主运动', '上访', '维权',
];

const sensitivePatterns = [
  /\d{11}/,
  /[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/,
];

export function check(text) {
  if (!text) return { ok: true };
  const lower = text.toLowerCase();
  for (const word of sensitiveWords) {
    if (lower.includes(word)) return { ok: false, word };
  }
  for (const pattern of sensitivePatterns) {
    const match = lower.match(pattern);
    if (match) return { ok: false, word: match[0] };
  }
  return { ok: true };
}

export default { check };
