/**
 * 时序 CHRONO 内置数据。
 *
 * - CAPITALS：国家 / 首都 / IANA 时区 / 经纬度（地球弧线与取景用）
 * - FEATURED_ISO2：首屏「大国首都」板块展示的国家
 * - TZ_TO_ISO：浏览器时区 → 国家代码，用于识别「所在国家」
 */

export interface City {
  /** 唯一 id（非首都城市必填，首都缺省用 iso2） */
  id?: string;
  /** ISO 3166-1 alpha-2，例如 CN */
  iso2: string;
  /** ISO 3166-1 numeric，用于匹配 world-atlas 国家几何的 feature.id */
  num: string;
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
 * 第一版先覆盖美国的主要时区城市，后续可扩展俄罗斯、澳大利亚等。
 */
export const EXTRA_CITIES: City[] = [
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

/**
 * 浏览器语言里推断地区代码（如 zh-CN → CN），作为时区映射的兜底。
 * 例如蒙古语浏览器无法从时区确认国家时，用语言地区兜底。
 */
export function guessRegionFromLanguage(): string | null {
  const langs = navigator.languages?.length ? navigator.languages : [navigator.language];
  for (const lang of langs) {
    const match = /^[a-z]{2,3}[-_]([A-Za-z]{2})\b/.exec(lang);
    if (match?.[1]) return match[1].toUpperCase();
  }
  return null;
}
