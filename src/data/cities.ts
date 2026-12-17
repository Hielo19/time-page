/**
 * 时序 CHRONO 内置数据。
 *
 * - CAPITALS：国家 / 首都 / IANA 时区 / 经纬度（地球弧线与取景用）
 * - 本地时区直接匹配城市，无法匹配时仍保留系统时间。
 */

export interface City {
  /** 唯一 id（非首都城市必填，首都缺省用 iso2） */
  id?: string;
  /** ISO 3166-1 alpha-2，例如 CN */
  iso2: string;
  /** ISO 3166-1 numeric，用于匹配 world-atlas 国家几何的 feature.id */
  num?: string;
  /** 中文国家名 */
  country: string;
  /** 中文城市名（首都或普通城市） */
  capital: string;
  /** IANA 时区，例如 Asia/Shanghai */
  tz: string;
  /** 是否为首都，缺省 true */
  isCapital?: boolean;
  lat: number;
  lng: number;
}

export const CAPITALS: City[] = [
  // 其余地图区域的代表地点。时区及参考坐标取自 IANA tzdb zone.tab。
  { iso2: 'EH', num: '732', country: '西撒哈拉', capital: '阿尤恩', tz: 'Africa/El_Aaiun', isCapital: false, lat: 27.15, lng: -13.2 },
  { iso2: 'SO', num: '706', country: '索马里', capital: '摩加迪沙', tz: 'Africa/Mogadishu', lat: 2.0667, lng: 45.3667 },
  { iso2: 'TD', num: '148', country: '乍得', capital: '恩贾梅纳', tz: 'Africa/Ndjamena', lat: 12.1167, lng: 15.05 },
  { iso2: 'HT', num: '332', country: '海地', capital: '太子港', tz: 'America/Port-au-Prince', lat: 18.5333, lng: -72.3333 },
  { iso2: 'BS', num: '044', country: '巴哈马', capital: '拿骚', tz: 'America/Nassau', lat: 25.0833, lng: -77.35 },
  { iso2: 'FK', num: '238', country: '福克兰群岛', capital: '斯坦利', tz: 'Atlantic/Stanley', isCapital: false, lat: -51.7, lng: -57.85 },
  { iso2: 'GL', num: '304', country: '格陵兰', capital: '努克', tz: 'America/Nuuk', isCapital: false, lat: 64.1833, lng: -51.7333 },
  { iso2: 'TF', num: '260', country: '法属南部领地', capital: '法兰西港', tz: 'Indian/Kerguelen', isCapital: false, lat: -49.3528, lng: 70.2175 },
  { iso2: 'TL', num: '626', country: '东帝汶', capital: '帝力', tz: 'Asia/Dili', lat: -8.55, lng: 125.5833 },
  { iso2: 'LS', num: '426', country: '莱索托', capital: '马塞卢', tz: 'Africa/Maseru', lat: -29.4667, lng: 27.5 },
  { iso2: 'NI', num: '558', country: '尼加拉瓜', capital: '马那瓜', tz: 'America/Managua', lat: 12.15, lng: -86.2833 },
  { iso2: 'HN', num: '340', country: '洪都拉斯', capital: '特古西加尔巴', tz: 'America/Tegucigalpa', lat: 14.1, lng: -87.2167 },
  { iso2: 'SV', num: '222', country: '萨尔瓦多', capital: '圣萨尔瓦多', tz: 'America/El_Salvador', lat: 13.7, lng: -89.2 },
  { iso2: 'BZ', num: '084', country: '伯利兹', capital: '贝尔莫潘', tz: 'America/Belize', lat: 17.25, lng: -88.77 },
  { iso2: 'GY', num: '328', country: '圭亚那', capital: '乔治敦', tz: 'America/Guyana', lat: 6.8, lng: -58.1667 },
  { iso2: 'SR', num: '740', country: '苏里南', capital: '帕拉马里博', tz: 'America/Paramaribo', lat: 5.8333, lng: -55.1667 },
  { iso2: 'JM', num: '388', country: '牙买加', capital: '金斯敦', tz: 'America/Jamaica', lat: 17.9681, lng: -76.7933 },
  { iso2: 'BW', num: '072', country: '博茨瓦纳', capital: '哈博罗内', tz: 'Africa/Gaborone', lat: -24.65, lng: 25.9167 },
  { iso2: 'NA', num: '516', country: '纳米比亚', capital: '温得和克', tz: 'Africa/Windhoek', lat: -22.5667, lng: 17.1 },
  { iso2: 'ML', num: '466', country: '马里', capital: '巴马科', tz: 'Africa/Bamako', lat: 12.65, lng: -8 },
  { iso2: 'MR', num: '478', country: '毛里塔尼亚', capital: '努瓦克肖特', tz: 'Africa/Nouakchott', lat: 18.1, lng: -15.95 },
  { iso2: 'BJ', num: '204', country: '贝宁', capital: '波多诺伏', tz: 'Africa/Porto-Novo', lat: 6.4833, lng: 2.6167 },
  { iso2: 'NE', num: '562', country: '尼日尔', capital: '尼亚美', tz: 'Africa/Niamey', lat: 13.5167, lng: 2.1167 },
  { iso2: 'TG', num: '768', country: '多哥', capital: '洛美', tz: 'Africa/Lome', lat: 6.1333, lng: 1.2167 },
  { iso2: 'GN', num: '324', country: '几内亚', capital: '科纳克里', tz: 'Africa/Conakry', lat: 9.5167, lng: -13.7167 },
  { iso2: 'GW', num: '624', country: '几内亚比绍', capital: '比绍', tz: 'Africa/Bissau', lat: 11.85, lng: -15.5833 },
  { iso2: 'LR', num: '430', country: '利比里亚', capital: '蒙罗维亚', tz: 'Africa/Monrovia', lat: 6.3, lng: -10.7833 },
  { iso2: 'SL', num: '694', country: '塞拉利昂', capital: '弗里敦', tz: 'Africa/Freetown', lat: 8.5, lng: -13.25 },
  { iso2: 'BF', num: '854', country: '布基纳法索', capital: '瓦加杜古', tz: 'Africa/Ouagadougou', lat: 12.3667, lng: -1.5167 },
  { iso2: 'CF', num: '140', country: '中非共和国', capital: '班吉', tz: 'Africa/Bangui', lat: 4.3667, lng: 18.5833 },
  { iso2: 'CG', num: '178', country: '刚果（布）', capital: '布拉柴维尔', tz: 'Africa/Brazzaville', lat: -4.2667, lng: 15.2833 },
  { iso2: 'GA', num: '266', country: '加蓬', capital: '利伯维尔', tz: 'Africa/Libreville', lat: 0.3833, lng: 9.45 },
  { iso2: 'GQ', num: '226', country: '赤道几内亚', capital: '马拉博', tz: 'Africa/Malabo', isCapital: false, lat: 3.75, lng: 8.7833 },
  { iso2: 'ZM', num: '894', country: '赞比亚', capital: '卢萨卡', tz: 'Africa/Lusaka', lat: -15.4167, lng: 28.2833 },
  { iso2: 'MW', num: '454', country: '马拉维', capital: '利隆圭', tz: 'Africa/Blantyre', lat: -13.96, lng: 33.77 },
  { iso2: 'SZ', num: '748', country: '斯威士兰', capital: '姆巴巴内', tz: 'Africa/Mbabane', lat: -26.3, lng: 31.1 },
  { iso2: 'BI', num: '108', country: '布隆迪', capital: '基特加', tz: 'Africa/Bujumbura', lat: -3.43, lng: 29.93 },
  { iso2: 'MG', num: '450', country: '马达加斯加', capital: '塔那那利佛', tz: 'Indian/Antananarivo', lat: -18.9167, lng: 47.5167 },
  { iso2: 'PS', num: '275', country: '巴勒斯坦', capital: '拉姆安拉', tz: 'Asia/Hebron', isCapital: false, lat: 31.9, lng: 35.2 },
  { iso2: 'GM', num: '270', country: '冈比亚', capital: '班珠尔', tz: 'Africa/Banjul', lat: 13.4667, lng: -16.65 },
  { iso2: 'VU', num: '548', country: '瓦努阿图', capital: '维拉港', tz: 'Pacific/Efate', lat: -17.6667, lng: 168.4167 },
  { iso2: 'BT', num: '064', country: '不丹', capital: '廷布', tz: 'Asia/Thimphu', lat: 27.4667, lng: 89.65 },
  { iso2: 'MD', num: '498', country: '摩尔多瓦', capital: '基希讷乌', tz: 'Europe/Chisinau', lat: 47, lng: 28.8333 },
  { iso2: 'NC', num: '540', country: '新喀里多尼亚', capital: '努美阿', tz: 'Pacific/Noumea', isCapital: false, lat: -22.2667, lng: 166.45 },
  { iso2: 'SB', num: '090', country: '所罗门群岛', capital: '霍尼亚拉', tz: 'Pacific/Guadalcanal', lat: -9.5333, lng: 160.2 },
  { iso2: 'TW', num: '158', country: '中国台湾', capital: '台北', tz: 'Asia/Taipei', isCapital: false, lat: 25.05, lng: 121.5 },
  { iso2: 'BN', num: '096', country: '文莱', capital: '斯里巴加湾市', tz: 'Asia/Brunei', lat: 4.9333, lng: 114.9167 },
  { iso2: 'ER', num: '232', country: '厄立特里亚', capital: '阿斯马拉', tz: 'Africa/Asmara', lat: 15.3333, lng: 38.8833 },
  { iso2: 'YE', num: '887', country: '也门', capital: '萨那', tz: 'Asia/Aden', lat: 15.35, lng: 44.21 },
  { iso2: 'AQ', num: '010', country: '南极洲', capital: '麦克默多站', tz: 'Antarctica/McMurdo', isCapital: false, lat: -77.8333, lng: 166.6 },
  { iso2: 'CY', num: '196', country: '塞浦路斯', capital: '尼科西亚', tz: 'Asia/Nicosia', lat: 35.1667, lng: 33.3667 },
  { iso2: 'DJ', num: '262', country: '吉布提', capital: '吉布提市', tz: 'Africa/Djibouti', lat: 11.6, lng: 43.15 },
  { iso2: 'UG', num: '800', country: '乌干达', capital: '坎帕拉', tz: 'Africa/Kampala', lat: 0.3167, lng: 32.4167 },
  { iso2: 'RW', num: '646', country: '卢旺达', capital: '基加利', tz: 'Africa/Kigali', lat: -1.95, lng: 30.0667 },
  { iso2: 'ME', num: '499', country: '黑山', capital: '波德戈里察', tz: 'Europe/Podgorica', lat: 42.4333, lng: 19.2667 },
  { iso2: 'TT', num: '780', country: '特立尼达和多巴哥', capital: '西班牙港', tz: 'America/Port_of_Spain', lat: 10.65, lng: -61.5167 },
  { iso2: 'SS', num: '728', country: '南苏丹', capital: '朱巴', tz: 'Africa/Juba', lat: 4.85, lng: 31.6167 },
  { iso2: 'XK', country: '科索沃地区', capital: '普里什蒂纳', tz: 'Europe/Belgrade', isCapital: false, lat: 42.66, lng: 21.16 },

  // ── 东亚 ──────────────────────────────────────────────
  { iso2: 'CN', num: '156', country: '中国', capital: '北京', tz: 'Asia/Shanghai', lat: 39.9042, lng: 116.4074 },
  { iso2: 'JP', num: '392', country: '日本', capital: '东京', tz: 'Asia/Tokyo', lat: 35.6762, lng: 139.6503 },
  { iso2: 'KR', num: '410', country: '韩国', capital: '首尔', tz: 'Asia/Seoul', lat: 37.5665, lng: 126.978 },
  { iso2: 'KP', num: '408', country: '朝鲜', capital: '平壤', tz: 'Asia/Pyongyang', lat: 39.0392, lng: 125.7625 },
  { iso2: 'MN', num: '496', country: '蒙古', capital: '乌兰巴托', tz: 'Asia/Ulaanbaatar', lat: 47.8864, lng: 106.9057 },
  { iso2: 'HK', num: '344', country: '中国香港', capital: '香港', tz: 'Asia/Hong_Kong', lat: 22.3193, lng: 114.1694 },
  { iso2: 'MO', num: '446', country: '中国澳门', capital: '澳门', tz: 'Asia/Macau', lat: 22.1987, lng: 113.5439 },

  // ── 东南亚 / 南亚 ─────────────────────────────────────
  { iso2: 'SG', num: '702', country: '新加坡', capital: '新加坡', tz: 'Asia/Singapore', lat: 1.3521, lng: 103.8198 },
  { iso2: 'TH', num: '764', country: '泰国', capital: '曼谷', tz: 'Asia/Bangkok', lat: 13.7563, lng: 100.5018 },
  { iso2: 'VN', num: '704', country: '越南', capital: '河内', tz: 'Asia/Ho_Chi_Minh', lat: 21.0278, lng: 105.8342 },
  { iso2: 'KH', num: '116', country: '柬埔寨', capital: '金边', tz: 'Asia/Phnom_Penh', lat: 11.5564, lng: 104.9282 },
  { iso2: 'LA', num: '418', country: '老挝', capital: '万象', tz: 'Asia/Vientiane', lat: 17.9757, lng: 102.6331 },
  { iso2: 'MM', num: '104', country: '缅甸', capital: '内比都', tz: 'Asia/Yangon', lat: 19.7633, lng: 96.0785 },
  { iso2: 'MY', num: '458', country: '马来西亚', capital: '吉隆坡', tz: 'Asia/Kuala_Lumpur', lat: 3.139, lng: 101.6869 },
  { iso2: 'ID', num: '360', country: '印度尼西亚', capital: '雅加达', tz: 'Asia/Jakarta', lat: -6.2088, lng: 106.8456 },
  { iso2: 'PH', num: '608', country: '菲律宾', capital: '马尼拉', tz: 'Asia/Manila', lat: 14.5995, lng: 120.9842 },
  { iso2: 'IN', num: '356', country: '印度', capital: '新德里', tz: 'Asia/Kolkata', lat: 28.6139, lng: 77.209 },
  { iso2: 'PK', num: '586', country: '巴基斯坦', capital: '伊斯兰堡', tz: 'Asia/Karachi', lat: 33.6844, lng: 73.0479 },
  { iso2: 'BD', num: '050', country: '孟加拉国', capital: '达卡', tz: 'Asia/Dhaka', lat: 23.8103, lng: 90.4125 },
  { iso2: 'LK', num: '144', country: '斯里兰卡', capital: '科伦坡', tz: 'Asia/Colombo', lat: 6.9271, lng: 79.8612 },
  { iso2: 'NP', num: '524', country: '尼泊尔', capital: '加德满都', tz: 'Asia/Kathmandu', lat: 27.7172, lng: 85.324 },

  // ── 中亚 / 西亚 ──────────────────────────────────────
  { iso2: 'KZ', num: '398', country: '哈萨克斯坦', capital: '阿斯塔纳', tz: 'Asia/Almaty', lat: 51.1694, lng: 71.4491 },
  { iso2: 'UZ', num: '860', country: '乌兹别克斯坦', capital: '塔什干', tz: 'Asia/Tashkent', lat: 41.2995, lng: 69.2401 },
  { iso2: 'KG', num: '417', country: '吉尔吉斯斯坦', capital: '比什凯克', tz: 'Asia/Bishkek', lat: 42.8746, lng: 74.5698 },
  { iso2: 'TJ', num: '762', country: '塔吉克斯坦', capital: '杜尚别', tz: 'Asia/Dushanbe', lat: 38.5598, lng: 68.787 },
  { iso2: 'TM', num: '795', country: '土库曼斯坦', capital: '阿什哈巴德', tz: 'Asia/Ashgabat', lat: 37.9601, lng: 58.3261 },
  { iso2: 'AF', num: '004', country: '阿富汗', capital: '喀布尔', tz: 'Asia/Kabul', lat: 34.5553, lng: 69.2075 },
  { iso2: 'IR', num: '364', country: '伊朗', capital: '德黑兰', tz: 'Asia/Tehran', lat: 35.6892, lng: 51.389 },
  { iso2: 'IQ', num: '368', country: '伊拉克', capital: '巴格达', tz: 'Asia/Baghdad', lat: 33.3152, lng: 44.3661 },
  { iso2: 'SA', num: '682', country: '沙特阿拉伯', capital: '利雅得', tz: 'Asia/Riyadh', lat: 24.7136, lng: 46.6753 },
  { iso2: 'AE', num: '784', country: '阿联酋', capital: '阿布扎比', tz: 'Asia/Dubai', lat: 24.4539, lng: 54.3773 },
  { iso2: 'QA', num: '634', country: '卡塔尔', capital: '多哈', tz: 'Asia/Qatar', lat: 25.2854, lng: 51.531 },
  { iso2: 'KW', num: '414', country: '科威特', capital: '科威特城', tz: 'Asia/Kuwait', lat: 29.3759, lng: 47.9774 },
  { iso2: 'BH', num: '048', country: '巴林', capital: '麦纳麦', tz: 'Asia/Bahrain', lat: 26.2285, lng: 50.586 },
  { iso2: 'OM', num: '512', country: '阿曼', capital: '马斯喀特', tz: 'Asia/Muscat', lat: 23.588, lng: 58.3829 },
  { iso2: 'JO', num: '400', country: '约旦', capital: '安曼', tz: 'Asia/Amman', lat: 31.9539, lng: 35.9106 },
  { iso2: 'LB', num: '422', country: '黎巴嫩', capital: '贝鲁特', tz: 'Asia/Beirut', lat: 33.8938, lng: 35.5018 },
  { iso2: 'SY', num: '760', country: '叙利亚', capital: '大马士革', tz: 'Asia/Damascus', lat: 33.5138, lng: 36.2765 },
  { iso2: 'IL', num: '376', country: '以色列', capital: '耶路撒冷', tz: 'Asia/Jerusalem', lat: 31.7683, lng: 35.2137 },
  { iso2: 'TR', num: '792', country: '土耳其', capital: '安卡拉', tz: 'Europe/Istanbul', lat: 39.9334, lng: 32.8597 },
  { iso2: 'AZ', num: '031', country: '阿塞拜疆', capital: '巴库', tz: 'Asia/Baku', lat: 40.4093, lng: 49.8671 },
  { iso2: 'GE', num: '268', country: '格鲁吉亚', capital: '第比利斯', tz: 'Asia/Tbilisi', lat: 41.7151, lng: 44.8271 },
  { iso2: 'AM', num: '051', country: '亚美尼亚', capital: '埃里温', tz: 'Asia/Yerevan', lat: 40.1792, lng: 44.4991 },

  // ── 欧洲 ─────────────────────────────────────────────
  { iso2: 'GB', num: '826', country: '英国', capital: '伦敦', tz: 'Europe/London', lat: 51.5074, lng: -0.1278 },
  { iso2: 'FR', num: '250', country: '法国', capital: '巴黎', tz: 'Europe/Paris', lat: 48.8566, lng: 2.3522 },
  { iso2: 'DE', num: '276', country: '德国', capital: '柏林', tz: 'Europe/Berlin', lat: 52.52, lng: 13.405 },
  { iso2: 'RU', num: '643', country: '俄罗斯', capital: '莫斯科', tz: 'Europe/Moscow', lat: 55.7558, lng: 37.6173 },
  { iso2: 'IT', num: '380', country: '意大利', capital: '罗马', tz: 'Europe/Rome', lat: 41.9028, lng: 12.4964 },
  { iso2: 'ES', num: '724', country: '西班牙', capital: '马德里', tz: 'Europe/Madrid', lat: 40.4168, lng: -3.7038 },
  { iso2: 'PT', num: '620', country: '葡萄牙', capital: '里斯本', tz: 'Europe/Lisbon', lat: 38.7223, lng: -9.1393 },
  { iso2: 'NL', num: '528', country: '荷兰', capital: '阿姆斯特丹', tz: 'Europe/Amsterdam', lat: 52.3676, lng: 4.9041 },
  { iso2: 'BE', num: '056', country: '比利时', capital: '布鲁塞尔', tz: 'Europe/Brussels', lat: 50.8503, lng: 4.3517 },
  { iso2: 'CH', num: '756', country: '瑞士', capital: '伯尔尼', tz: 'Europe/Zurich', lat: 46.948, lng: 7.4474 },
  { iso2: 'AT', num: '040', country: '奥地利', capital: '维也纳', tz: 'Europe/Vienna', lat: 48.2082, lng: 16.3738 },
  { iso2: 'SE', num: '752', country: '瑞典', capital: '斯德哥尔摩', tz: 'Europe/Stockholm', lat: 59.3293, lng: 18.0686 },
  { iso2: 'NO', num: '578', country: '挪威', capital: '奥斯陆', tz: 'Europe/Oslo', lat: 59.9139, lng: 10.7522 },
  { iso2: 'DK', num: '208', country: '丹麦', capital: '哥本哈根', tz: 'Europe/Copenhagen', lat: 55.6761, lng: 12.5683 },
  { iso2: 'FI', num: '246', country: '芬兰', capital: '赫尔辛基', tz: 'Europe/Helsinki', lat: 60.1699, lng: 24.9384 },
  { iso2: 'PL', num: '616', country: '波兰', capital: '华沙', tz: 'Europe/Warsaw', lat: 52.2297, lng: 21.0122 },
  { iso2: 'CZ', num: '203', country: '捷克', capital: '布拉格', tz: 'Europe/Prague', lat: 50.0755, lng: 14.4378 },
  { iso2: 'SK', num: '703', country: '斯洛伐克', capital: '布拉迪斯拉发', tz: 'Europe/Bratislava', lat: 48.1486, lng: 17.1077 },
  { iso2: 'HU', num: '348', country: '匈牙利', capital: '布达佩斯', tz: 'Europe/Budapest', lat: 47.4979, lng: 19.0402 },
  { iso2: 'RO', num: '642', country: '罗马尼亚', capital: '布加勒斯特', tz: 'Europe/Bucharest', lat: 44.4268, lng: 26.1025 },
  { iso2: 'BG', num: '100', country: '保加利亚', capital: '索菲亚', tz: 'Europe/Sofia', lat: 42.6977, lng: 23.3219 },
  { iso2: 'GR', num: '300', country: '希腊', capital: '雅典', tz: 'Europe/Athens', lat: 37.9838, lng: 23.7275 },
  { iso2: 'HR', num: '191', country: '克罗地亚', capital: '萨格勒布', tz: 'Europe/Zagreb', lat: 45.815, lng: 15.9819 },
  { iso2: 'RS', num: '688', country: '塞尔维亚', capital: '贝尔格莱德', tz: 'Europe/Belgrade', lat: 44.7866, lng: 20.4489 },
  { iso2: 'SI', num: '705', country: '斯洛文尼亚', capital: '卢布尔雅那', tz: 'Europe/Ljubljana', lat: 46.0569, lng: 14.5058 },
  { iso2: 'BA', num: '070', country: '波黑', capital: '萨拉热窝', tz: 'Europe/Sarajevo', lat: 43.8563, lng: 18.4131 },
  { iso2: 'AL', num: '008', country: '阿尔巴尼亚', capital: '地拉那', tz: 'Europe/Tirane', lat: 41.3275, lng: 19.8187 },
  { iso2: 'MK', num: '807', country: '北马其顿', capital: '斯科普里', tz: 'Europe/Skopje', lat: 41.9981, lng: 21.4254 },
  { iso2: 'IE', num: '372', country: '爱尔兰', capital: '都柏林', tz: 'Europe/Dublin', lat: 53.3498, lng: -6.2603 },
  { iso2: 'IS', num: '352', country: '冰岛', capital: '雷克雅未克', tz: 'Atlantic/Reykjavik', lat: 64.1466, lng: -21.9426 },
  { iso2: 'UA', num: '804', country: '乌克兰', capital: '基辅', tz: 'Europe/Kyiv', lat: 50.4501, lng: 30.5234 },
  { iso2: 'BY', num: '112', country: '白俄罗斯', capital: '明斯克', tz: 'Europe/Minsk', lat: 53.9006, lng: 27.559 },
  { iso2: 'LV', num: '428', country: '拉脱维亚', capital: '里加', tz: 'Europe/Riga', lat: 56.9496, lng: 24.1052 },
  { iso2: 'LT', num: '440', country: '立陶宛', capital: '维尔纽斯', tz: 'Europe/Vilnius', lat: 54.6872, lng: 25.2797 },
  { iso2: 'EE', num: '233', country: '爱沙尼亚', capital: '塔林', tz: 'Europe/Tallinn', lat: 59.437, lng: 24.7536 },
  { iso2: 'LU', num: '442', country: '卢森堡', capital: '卢森堡市', tz: 'Europe/Luxembourg', lat: 49.6117, lng: 6.13 },

  // ── 非洲 ─────────────────────────────────────────────
  { iso2: 'EG', num: '818', country: '埃及', capital: '开罗', tz: 'Africa/Cairo', lat: 30.0444, lng: 31.2357 },
  { iso2: 'LY', num: '434', country: '利比亚', capital: '的黎波里', tz: 'Africa/Tripoli', lat: 32.8872, lng: 13.1913 },
  { iso2: 'TN', num: '788', country: '突尼斯', capital: '突尼斯市', tz: 'Africa/Tunis', lat: 36.8065, lng: 10.1815 },
  { iso2: 'DZ', num: '012', country: '阿尔及利亚', capital: '阿尔及尔', tz: 'Africa/Algiers', lat: 36.7538, lng: 3.0588 },
  { iso2: 'MA', num: '504', country: '摩洛哥', capital: '拉巴特', tz: 'Africa/Casablanca', lat: 34.0209, lng: -6.8416 },
  { iso2: 'SN', num: '686', country: '塞内加尔', capital: '达喀尔', tz: 'Africa/Dakar', lat: 14.7167, lng: -17.4677 },
  { iso2: 'CI', num: '384', country: '科特迪瓦', capital: '亚穆苏克罗', tz: 'Africa/Abidjan', lat: 6.8276, lng: -5.2893 },
  { iso2: 'GH', num: '288', country: '加纳', capital: '阿克拉', tz: 'Africa/Accra', lat: 5.6037, lng: -0.187 },
  { iso2: 'NG', num: '566', country: '尼日利亚', capital: '阿布贾', tz: 'Africa/Lagos', lat: 9.0765, lng: 7.3986 },
  { iso2: 'CM', num: '120', country: '喀麦隆', capital: '雅温得', tz: 'Africa/Douala', lat: 3.848, lng: 11.5021 },
  { iso2: 'CD', num: '180', country: '刚果（金）', capital: '金沙萨', tz: 'Africa/Kinshasa', lat: -4.4419, lng: 15.2663 },
  { iso2: 'AO', num: '024', country: '安哥拉', capital: '罗安达', tz: 'Africa/Luanda', lat: -8.839, lng: 13.2894 },
  { iso2: 'ZA', num: '710', country: '南非', capital: '比勒陀利亚', tz: 'Africa/Johannesburg', lat: -25.7479, lng: 28.2293 },
  { iso2: 'KE', num: '404', country: '肯尼亚', capital: '内罗毕', tz: 'Africa/Nairobi', lat: -1.2921, lng: 36.8219 },
  { iso2: 'ET', num: '231', country: '埃塞俄比亚', capital: '亚的斯亚贝巴', tz: 'Africa/Addis_Ababa', lat: 9.032, lng: 38.7469 },
  { iso2: 'TZ', num: '834', country: '坦桑尼亚', capital: '多多马', tz: 'Africa/Dar_es_Salaam', lat: -6.163, lng: 35.7516 },
  { iso2: 'SD', num: '729', country: '苏丹', capital: '喀土穆', tz: 'Africa/Khartoum', lat: 15.5007, lng: 32.5599 },
  { iso2: 'MZ', num: '508', country: '莫桑比克', capital: '马普托', tz: 'Africa/Maputo', lat: -25.9692, lng: 32.5732 },
  { iso2: 'ZW', num: '716', country: '津巴布韦', capital: '哈拉雷', tz: 'Africa/Harare', lat: -17.8252, lng: 31.0335 },

  // ── 美洲 ─────────────────────────────────────────────
  { iso2: 'US', num: '840', country: '美国', capital: '华盛顿', tz: 'America/New_York', lat: 38.9072, lng: -77.0369 },
  { iso2: 'CA', num: '124', country: '加拿大', capital: '渥太华', tz: 'America/Toronto', lat: 45.4215, lng: -75.6972 },
  { iso2: 'MX', num: '484', country: '墨西哥', capital: '墨西哥城', tz: 'America/Mexico_City', lat: 19.4326, lng: -99.1332 },
  { iso2: 'CU', num: '192', country: '古巴', capital: '哈瓦那', tz: 'America/Havana', lat: 23.1136, lng: -82.3666 },
  { iso2: 'DO', num: '214', country: '多米尼加', capital: '圣多明各', tz: 'America/Santo_Domingo', lat: 18.4861, lng: -69.9312 },
  { iso2: 'PR', num: '630', country: '波多黎各', capital: '圣胡安', tz: 'America/Puerto_Rico', lat: 18.4655, lng: -66.1057 },
  { iso2: 'CO', num: '170', country: '哥伦比亚', capital: '波哥大', tz: 'America/Bogota', lat: 4.711, lng: -74.0721 },
  { iso2: 'PE', num: '604', country: '秘鲁', capital: '利马', tz: 'America/Lima', lat: -12.0464, lng: -77.0428 },
  { iso2: 'VE', num: '862', country: '委内瑞拉', capital: '加拉加斯', tz: 'America/Caracas', lat: 10.4806, lng: -66.9036 },
  { iso2: 'EC', num: '218', country: '厄瓜多尔', capital: '基多', tz: 'America/Guayaquil', lat: -0.1807, lng: -78.4678 },
  { iso2: 'BO', num: '068', country: '玻利维亚', capital: '拉巴斯', tz: 'America/La_Paz', lat: -16.4897, lng: -68.1193 },
  { iso2: 'CL', num: '152', country: '智利', capital: '圣地亚哥', tz: 'America/Santiago', lat: -33.4489, lng: -70.6693 },
  { iso2: 'AR', num: '032', country: '阿根廷', capital: '布宜诺斯艾利斯', tz: 'America/Argentina/Buenos_Aires', lat: -34.6037, lng: -58.3816 },
  { iso2: 'UY', num: '858', country: '乌拉圭', capital: '蒙得维的亚', tz: 'America/Montevideo', lat: -34.9011, lng: -56.1645 },
  { iso2: 'PY', num: '600', country: '巴拉圭', capital: '亚松森', tz: 'America/Asuncion', lat: -25.2637, lng: -57.5759 },
  { iso2: 'BR', num: '076', country: '巴西', capital: '巴西利亚', tz: 'America/Sao_Paulo', lat: -15.7939, lng: -47.8828 },
  { iso2: 'CR', num: '188', country: '哥斯达黎加', capital: '圣何塞', tz: 'America/Costa_Rica', lat: 9.9281, lng: -84.0907 },
  { iso2: 'PA', num: '591', country: '巴拿马', capital: '巴拿马城', tz: 'America/Panama', lat: 8.9824, lng: -79.5199 },
  { iso2: 'GT', num: '320', country: '危地马拉', capital: '危地马拉城', tz: 'America/Guatemala', lat: 14.6349, lng: -90.5069 },

  // ── 大洋洲 ───────────────────────────────────────────
  { iso2: 'AU', num: '036', country: '澳大利亚', capital: '堪培拉', tz: 'Australia/Sydney', lat: -35.2809, lng: 149.13 },
  { iso2: 'NZ', num: '554', country: '新西兰', capital: '惠灵顿', tz: 'Pacific/Auckland', lat: -41.2866, lng: 174.7756 },
  { iso2: 'FJ', num: '242', country: '斐济', capital: '苏瓦', tz: 'Pacific/Fiji', lat: -18.1416, lng: 178.4419 },
  { iso2: 'PG', num: '598', country: '巴布亚新几内亚', capital: '莫尔兹比港', tz: 'Pacific/Port_Moresby', lat: -9.4438, lng: 147.1803 },
  { iso2: 'PF', num: '258', country: '法属波利尼西亚', capital: '帕皮提', tz: 'Pacific/Tahiti', lat: -17.5516, lng: -149.5585 },
];

/**
 * 多时区国家的额外城市（非首都）。
 */
export const EXTRA_CITIES: City[] = [
  { id: 'cy-famagusta', iso2: 'CY', num: '196', country: '塞浦路斯', capital: '法马古斯塔', tz: 'Asia/Famagusta', isCapital: false, lat: 35.1167, lng: 33.95 },
  { id: 'so-hargeisa', iso2: 'SO', num: '706', country: '索马里', capital: '哈尔格萨', tz: 'Africa/Mogadishu', isCapital: false, lat: 9.56, lng: 44.06 },
  // ── 美国 ──────────────────────────────────────────────
  { id: 'us-new-york', iso2: 'US', num: '840', country: '美国', capital: '纽约', tz: 'America/New_York', isCapital: false, lat: 40.7128, lng: -74.006 },
  { id: 'us-chicago', iso2: 'US', num: '840', country: '美国', capital: '芝加哥', tz: 'America/Chicago', isCapital: false, lat: 41.8781, lng: -87.6298 },
  { id: 'us-denver', iso2: 'US', num: '840', country: '美国', capital: '丹佛', tz: 'America/Denver', isCapital: false, lat: 39.7392, lng: -104.9903 },
  { id: 'us-los-angeles', iso2: 'US', num: '840', country: '美国', capital: '洛杉矶', tz: 'America/Los_Angeles', isCapital: false, lat: 34.0522, lng: -118.2437 },
  { id: 'us-phoenix', iso2: 'US', num: '840', country: '美国', capital: '凤凰城', tz: 'America/Phoenix', isCapital: false, lat: 33.4484, lng: -112.074 },
  { id: 'us-anchorage', iso2: 'US', num: '840', country: '美国', capital: '安克雷奇', tz: 'America/Anchorage', isCapital: false, lat: 61.2181, lng: -149.9003 },
  { id: 'us-honolulu', iso2: 'US', num: '840', country: '美国', capital: '火奴鲁鲁', tz: 'Pacific/Honolulu', isCapital: false, lat: 21.3069, lng: -157.8583 },

  // ── 俄罗斯 ────────────────────────────────────────────
  { id: 'ru-yekaterinburg', iso2: 'RU', num: '643', country: '俄罗斯', capital: '叶卡捷琳堡', tz: 'Asia/Yekaterinburg', isCapital: false, lat: 56.8389, lng: 60.6057 },
  { id: 'ru-novosibirsk', iso2: 'RU', num: '643', country: '俄罗斯', capital: '新西伯利亚', tz: 'Asia/Novosibirsk', isCapital: false, lat: 55.0084, lng: 82.9357 },
  { id: 'ru-krasnoyarsk', iso2: 'RU', num: '643', country: '俄罗斯', capital: '克拉斯诺亚尔斯克', tz: 'Asia/Krasnoyarsk', isCapital: false, lat: 56.0153, lng: 92.8932 },
  { id: 'ru-irkutsk', iso2: 'RU', num: '643', country: '俄罗斯', capital: '伊尔库茨克', tz: 'Asia/Irkutsk', isCapital: false, lat: 52.2871, lng: 104.305 },
  { id: 'ru-yakutsk', iso2: 'RU', num: '643', country: '俄罗斯', capital: '雅库茨克', tz: 'Asia/Yakutsk', isCapital: false, lat: 62.0355, lng: 129.6755 },
  { id: 'ru-vladivostok', iso2: 'RU', num: '643', country: '俄罗斯', capital: '符拉迪沃斯托克', tz: 'Asia/Vladivostok', isCapital: false, lat: 43.1155, lng: 131.8855 },
  { id: 'ru-kamchatka', iso2: 'RU', num: '643', country: '俄罗斯', capital: '堪察加', tz: 'Asia/Kamchatka', isCapital: false, lat: 53.037, lng: 158.6559 },
  { id: 'ru-kaliningrad', iso2: 'RU', num: '643', country: '俄罗斯', capital: '加里宁格勒', tz: 'Europe/Kaliningrad', isCapital: false, lat: 54.7104, lng: 20.4522 },

  // ── 澳大利亚 ──────────────────────────────────────────
  { id: 'au-sydney', iso2: 'AU', num: '036', country: '澳大利亚', capital: '悉尼', tz: 'Australia/Sydney', isCapital: false, lat: -33.8688, lng: 151.2093 },
  { id: 'au-melbourne', iso2: 'AU', num: '036', country: '澳大利亚', capital: '墨尔本', tz: 'Australia/Melbourne', isCapital: false, lat: -37.8136, lng: 144.9631 },
  { id: 'au-brisbane', iso2: 'AU', num: '036', country: '澳大利亚', capital: '布里斯班', tz: 'Australia/Brisbane', isCapital: false, lat: -27.4698, lng: 153.0251 },
  { id: 'au-perth', iso2: 'AU', num: '036', country: '澳大利亚', capital: '珀斯', tz: 'Australia/Perth', isCapital: false, lat: -31.9505, lng: 115.8605 },
  { id: 'au-adelaide', iso2: 'AU', num: '036', country: '澳大利亚', capital: '阿德莱德', tz: 'Australia/Adelaide', isCapital: false, lat: -34.9285, lng: 138.6007 },
  { id: 'au-darwin', iso2: 'AU', num: '036', country: '澳大利亚', capital: '达尔文', tz: 'Australia/Darwin', isCapital: false, lat: -12.4634, lng: 130.8456 },

  // ── 加拿大 ────────────────────────────────────────────
  { id: 'ca-toronto', iso2: 'CA', num: '124', country: '加拿大', capital: '多伦多', tz: 'America/Toronto', isCapital: false, lat: 43.6532, lng: -79.3832 },
  { id: 'ca-vancouver', iso2: 'CA', num: '124', country: '加拿大', capital: '温哥华', tz: 'America/Vancouver', isCapital: false, lat: 49.2827, lng: -123.1207 },
  { id: 'ca-calgary', iso2: 'CA', num: '124', country: '加拿大', capital: '卡尔加里', tz: 'America/Edmonton', isCapital: false, lat: 51.0447, lng: -114.0719 },
  { id: 'ca-winnipeg', iso2: 'CA', num: '124', country: '加拿大', capital: '温尼伯', tz: 'America/Winnipeg', isCapital: false, lat: 49.8951, lng: -97.1384 },
  { id: 'ca-halifax', iso2: 'CA', num: '124', country: '加拿大', capital: '哈利法克斯', tz: 'America/Halifax', isCapital: false, lat: 44.6488, lng: -63.5752 },

  // ── 巴西 ──────────────────────────────────────────────
  { id: 'br-sao-paulo', iso2: 'BR', num: '076', country: '巴西', capital: '圣保罗', tz: 'America/Sao_Paulo', isCapital: false, lat: -23.5505, lng: -46.6333 },
  { id: 'br-rio', iso2: 'BR', num: '076', country: '巴西', capital: '里约热内卢', tz: 'America/Sao_Paulo', isCapital: false, lat: -22.9068, lng: -43.1729 },
  { id: 'br-manaus', iso2: 'BR', num: '076', country: '巴西', capital: '马瑙斯', tz: 'America/Manaus', isCapital: false, lat: -3.119, lng: -60.0217 },
  { id: 'br-fortaleza', iso2: 'BR', num: '076', country: '巴西', capital: '福塔莱萨', tz: 'America/Fortaleza', isCapital: false, lat: -3.7319, lng: -38.5267 },

  // ── 印度尼西亚 ────────────────────────────────────────
  { id: 'id-denpasar', iso2: 'ID', num: '360', country: '印度尼西亚', capital: '登巴萨', tz: 'Asia/Makassar', isCapital: false, lat: -8.65, lng: 115.2167 },
  { id: 'id-jayapura', iso2: 'ID', num: '360', country: '印度尼西亚', capital: '查亚普拉', tz: 'Asia/Jayapura', isCapital: false, lat: -2.5916, lng: 140.669 },

  // ── 墨西哥 ────────────────────────────────────────────
  { id: 'mx-cancun', iso2: 'MX', num: '484', country: '墨西哥', capital: '坎昆', tz: 'America/Cancun', isCapital: false, lat: 21.1619, lng: -86.8515 },
  { id: 'mx-tijuana', iso2: 'MX', num: '484', country: '墨西哥', capital: '蒂华纳', tz: 'America/Tijuana', isCapital: false, lat: 32.5149, lng: -117.0382 },

  // ── 西班牙 / 葡萄牙 / 智利 / 新西兰（离岛时区） ───────
  { id: 'es-canary', iso2: 'ES', num: '724', country: '西班牙', capital: '拉斯帕尔马斯', tz: 'Atlantic/Canary', isCapital: false, lat: 28.1235, lng: -15.4363 },
  { id: 'pt-azores', iso2: 'PT', num: '620', country: '葡萄牙', capital: '蓬塔德尔加达', tz: 'Atlantic/Azores', isCapital: false, lat: 37.7412, lng: -25.6756 },
  { id: 'cl-easter', iso2: 'CL', num: '152', country: '智利', capital: '复活节岛', tz: 'Pacific/Easter', isCapital: false, lat: -27.1127, lng: -109.3497 },
  { id: 'nz-chatham', iso2: 'NZ', num: '554', country: '新西兰', capital: '查塔姆群岛', tz: 'Pacific/Chatham', isCapital: false, lat: -43.9535, lng: -176.5597 },
];

/** 全部城市：首都在前，额外城市在后（同一国家首都排第一）。 */
export const CITIES: City[] = [...CAPITALS, ...EXTRA_CITIES];

const byIso = new Map(CAPITALS.map((city) => [city.iso2, city]));
const byNum = new Map(CAPITALS.map((city) => [city.num, city]));

/** 按 ISO2 查首都。大小写不敏感。 */
export function cityByIso(iso2: string | null | undefined): City | undefined {
  if (!iso2) return undefined;
  return byIso.get(iso2.toUpperCase());
}

/** 按 ISO numeric 查首都（用于匹配世界地图的 feature.id）。 */
export function cityByNum(num: string | number | null | undefined): City | undefined {
  if (num === null || num === undefined || num === '') return undefined;
  return byNum.get(String(num).padStart(3, '0'));
}

/** world-atlas 有三个没有数字编号的区域，按原始名称关联代表地点。 */
export function mapCity(num?: string | number, name?: string): City | undefined {
  if (name === 'N. Cyprus') return EXTRA_CITIES.find(city => city.id === 'cy-famagusta');
  if (name === 'Somaliland') return EXTRA_CITIES.find(city => city.id === 'so-hargeisa');
  if (name === 'Kosovo') return cityByIso('XK');
  return cityByNum(num);
}

const byIsoAll = new Map<string, City[]>();
for (const city of CITIES) {
  const list = byIsoAll.get(city.iso2);
  if (list) list.push(city);
  else byIsoAll.set(city.iso2, [city]);
}

/** 按 ISO2 返回该国全部城市（首都排第一）。 */
export function citiesByIso(iso2: string | null | undefined): City[] {
  if (!iso2) return [];
  return byIsoAll.get(iso2.toUpperCase()) ?? [];
}

/** 城市的唯一 key：非首都用 id，首都用 iso2。 */
export function cityKey(city: City): string {
  return city.id ?? city.iso2;
}

/** 同一时区可能有多座城市。优先使用时区对应的代表城市（如纽约、悉尼）。 */
export function cityForTimeZone(tz: string): City | undefined {
  const match = (zone: string) => {
    const name = zone.split('/').at(-1)?.toLowerCase().replaceAll('_', '-');
    return EXTRA_CITIES.find(city => city.tz === zone && city.id?.slice(3) === name)
      ?? CAPITALS.find(city => city.tz === zone && city.iso2 !== 'XK')
      ?? EXTRA_CITIES.find(city => city.tz === zone);
  };
  const exact = match(tz);
  if (exact) return exact;
  // 部分浏览器仍返回旧的 IANA 名称，如 Asia/Calcutta。
  const aliases: Record<string, string> = {
    'America/Godthab': 'America/Nuuk', 'Africa/Asmera': 'Africa/Asmara',
    'Asia/Calcutta': 'Asia/Kolkata', 'Asia/Katmandu': 'Asia/Kathmandu',
    'Europe/Kiev': 'Europe/Kyiv', 'Asia/Saigon': 'Asia/Ho_Chi_Minh',
    'Asia/Rangoon': 'Asia/Yangon', 'America/Buenos_Aires': 'America/Argentina/Buenos_Aires',
    'Asia/Chongqing': 'Asia/Shanghai', 'Asia/Harbin': 'Asia/Shanghai',
  };
  return match(aliases[tz] ?? '');
}

export function cityFromSearch(search: string): City | undefined {
  const key = new URLSearchParams(search).get('city')?.trim().toLowerCase();
  return CITIES.find(city => cityKey(city).toLowerCase() === key);
}

export function cityUrl(href: string, selected?: City): URL {
  const url = new URL(href);
  if (selected) url.searchParams.set('city', cityKey(selected).toLowerCase());
  else url.searchParams.delete('city');
  return url;
}

export function sameCity(a: City, b: City): boolean {
  return cityKey(a) === cityKey(b);
}

/** IANA 时区 → ISO2。用于把浏览器时区换算成「所在国家」。 */
export const TZ_TO_ISO: Record<string, string> = {
  // 东亚
  'Asia/Shanghai': 'CN', 'Asia/Chongqing': 'CN', 'Asia/Harbin': 'CN', 'Asia/Urumqi': 'CN', 'Asia/Kashgar': 'CN',
  'Asia/Hong_Kong': 'HK', 'Asia/Macau': 'MO',
  'Asia/Tokyo': 'JP', 'Asia/Seoul': 'KR', 'Asia/Pyongyang': 'KP',
  'Asia/Ulaanbaatar': 'MN', 'Asia/Choibalsan': 'MN', 'Asia/Hovd': 'MN',
  // 东南亚 / 南亚
  'Asia/Singapore': 'SG',
  'Asia/Bangkok': 'TH',
  'Asia/Ho_Chi_Minh': 'VN', 'Asia/Saigon': 'VN',
  'Asia/Phnom_Penh': 'KH',
  'Asia/Vientiane': 'LA',
  'Asia/Yangon': 'MM', 'Asia/Rangoon': 'MM',
  'Asia/Kuala_Lumpur': 'MY', 'Asia/Kuching': 'MY',
  'Asia/Jakarta': 'ID', 'Asia/Pontianak': 'ID', 'Asia/Makassar': 'ID', 'Asia/Jayapura': 'ID',
  'Asia/Manila': 'PH',
  'Asia/Kolkata': 'IN', 'Asia/Calcutta': 'IN',
  'Asia/Karachi': 'PK',
  'Asia/Dhaka': 'BD',
  'Asia/Colombo': 'LK',
  'Asia/Kathmandu': 'NP',
  // 中亚 / 西亚
  'Asia/Almaty': 'KZ', 'Asia/Qostanay': 'KZ',
  'Asia/Tashkent': 'UZ',
  'Asia/Bishkek': 'KG',
  'Asia/Dushanbe': 'TJ',
  'Asia/Ashgabat': 'TM',
  'Asia/Kabul': 'AF',
  'Asia/Tehran': 'IR',
  'Asia/Baghdad': 'IQ',
  'Asia/Riyadh': 'SA',
  'Asia/Dubai': 'AE',
  'Asia/Qatar': 'QA',
  'Asia/Kuwait': 'KW',
  'Asia/Bahrain': 'BH',
  'Asia/Muscat': 'OM',
  'Asia/Amman': 'JO',
  'Asia/Beirut': 'LB',
  'Asia/Damascus': 'SY',
  'Asia/Jerusalem': 'IL', 'Asia/Tel_Aviv': 'IL',
  'Europe/Istanbul': 'TR',
  'Asia/Baku': 'AZ',
  'Asia/Tbilisi': 'GE',
  'Asia/Yerevan': 'AM',
  // 欧洲
  'Europe/London': 'GB', 'Europe/Guernsey': 'GB', 'Europe/Isle_of_Man': 'GB', 'Europe/Jersey': 'GB',
  'Europe/Dublin': 'IE',
  'Europe/Lisbon': 'PT', 'Atlantic/Azores': 'PT', 'Atlantic/Madeira': 'PT',
  'Europe/Madrid': 'ES', 'Africa/Ceuta': 'ES', 'Atlantic/Canary': 'ES',
  'Europe/Paris': 'FR',
  'Europe/Brussels': 'BE',
  'Europe/Amsterdam': 'NL',
  'Europe/Luxembourg': 'LU',
  'Europe/Berlin': 'DE',
  'Europe/Zurich': 'CH',
  'Europe/Vienna': 'AT',
  'Europe/Rome': 'IT',
  'Europe/Athens': 'GR',
  'Europe/Helsinki': 'FI',
  'Europe/Stockholm': 'SE',
  'Europe/Oslo': 'NO',
  'Europe/Copenhagen': 'DK',
  'Europe/Warsaw': 'PL',
  'Europe/Prague': 'CZ',
  'Europe/Bratislava': 'SK',
  'Europe/Budapest': 'HU',
  'Europe/Bucharest': 'RO',
  'Europe/Sofia': 'BG',
  'Europe/Belgrade': 'RS',
  'Europe/Zagreb': 'HR',
  'Europe/Ljubljana': 'SI',
  'Europe/Sarajevo': 'BA',
  'Europe/Tirane': 'AL',
  'Europe/Skopje': 'MK',
  'Europe/Kyiv': 'UA', 'Europe/Kiev': 'UA',
  'Europe/Minsk': 'BY',
  'Europe/Riga': 'LV',
  'Europe/Vilnius': 'LT',
  'Europe/Tallinn': 'EE',
  'Europe/Moscow': 'RU', 'Europe/Kaliningrad': 'RU', 'Europe/Samara': 'RU',
  'Asia/Yekaterinburg': 'RU', 'Asia/Omsk': 'RU', 'Asia/Novosibirsk': 'RU', 'Asia/Krasnoyarsk': 'RU',
  'Asia/Irkutsk': 'RU', 'Asia/Yakutsk': 'RU', 'Asia/Vladivostok': 'RU', 'Asia/Magadan': 'RU',
  'Asia/Sakhalin': 'RU', 'Asia/Kamchatka': 'RU',
  'Atlantic/Reykjavik': 'IS',
  // 非洲
  'Africa/Cairo': 'EG',
  'Africa/Tripoli': 'LY',
  'Africa/Tunis': 'TN',
  'Africa/Algiers': 'DZ',
  'Africa/Casablanca': 'MA', 'Africa/El_Aaiun': 'MA',
  'Africa/Dakar': 'SN',
  'Africa/Abidjan': 'CI',
  'Africa/Accra': 'GH',
  'Africa/Lagos': 'NG',
  'Africa/Douala': 'CM',
  'Africa/Kinshasa': 'CD',
  'Africa/Luanda': 'AO',
  'Africa/Johannesburg': 'ZA',
  'Africa/Nairobi': 'KE',
  'Africa/Addis_Ababa': 'ET',
  'Africa/Dar_es_Salaam': 'TZ',
  'Africa/Khartoum': 'SD',
  'Africa/Maputo': 'MZ',
  'Africa/Harare': 'ZW',
  // 美洲
  'America/New_York': 'US', 'America/Detroit': 'US', 'America/Chicago': 'US', 'America/Denver': 'US',
  'America/Los_Angeles': 'US', 'America/Anchorage': 'US', 'Pacific/Honolulu': 'US', 'America/Phoenix': 'US',
  'America/Indiana/Indianapolis': 'US',
  'America/Toronto': 'CA', 'America/Vancouver': 'CA', 'America/Edmonton': 'CA', 'America/Winnipeg': 'CA',
  'America/Halifax': 'CA', 'America/St_Johns': 'CA', 'America/Regina': 'CA',
  'America/Mexico_City': 'MX', 'America/Tijuana': 'MX', 'America/Cancun': 'MX',
  'America/Havana': 'CU',
  'America/Santo_Domingo': 'DO',
  'America/Puerto_Rico': 'PR',
  'America/Bogota': 'CO',
  'America/Lima': 'PE',
  'America/Caracas': 'VE',
  'America/Guayaquil': 'EC',
  'America/La_Paz': 'BO',
  'America/Santiago': 'CL',
  'America/Asuncion': 'PY',
  'America/Montevideo': 'UY',
  'America/Argentina/Buenos_Aires': 'AR',
  'America/Sao_Paulo': 'BR', 'America/Manaus': 'BR', 'America/Fortaleza': 'BR', 'America/Recife': 'BR', 'America/Bahia': 'BR',
  'America/Costa_Rica': 'CR',
  'America/Guatemala': 'GT',
  'America/Panama': 'PA',
  // 大洋洲
  'Australia/Sydney': 'AU', 'Australia/Melbourne': 'AU', 'Australia/Brisbane': 'AU', 'Australia/Adelaide': 'AU',
  'Australia/Darwin': 'AU', 'Australia/Perth': 'AU', 'Australia/Hobart': 'AU',
  'Pacific/Auckland': 'NZ',
  'Pacific/Fiji': 'FJ',
  'Pacific/Port_Moresby': 'PG',
  'Pacific/Tahiti': 'PF',
  'Pacific/Easter': 'CL',
  'Pacific/Chatham': 'NZ',
};
