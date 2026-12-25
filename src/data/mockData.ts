import {
  CalendarEntry,
  Course,
  Customer,
  PlacementType,
  Staff,
  StandardTimeSettings,
  VisitRecord,
  Weekday,
} from '../types';

export const HQ_LOCATION = {
  name: '柏本社（グリーン事業部）',
  address: '千葉県柏市柏9-9-9（架空住所）',
  lat: 35.8622,
  lng: 139.9708,
};

export const WEEKDAYS: Weekday[] = ['月', '火', '水', '木', '金', '土', '日'];

export const PLACEMENT_LABELS: Record<PlacementType, string> = {
  entrance: '入口付近',
  inner: '会議室・執務室奥',
  multi_floor: '複数フロア',
};

export const DEFAULT_STANDARD_SETTINGS: StandardTimeSettings = {
  perPotL: 6,
  perPotM: 4,
  perPotS: 3,
  perPotOther: 10,
  addEntrance: 0,
  addInner: 5,
  addMultiFloor: 10,
};

export const AREA_PRESETS = [
  { name: '柏・我孫子エリア', courseId: 'kashiwa', lat: 35.8695, lng: 140.0012 },
  { name: '船橋・松戸エリア', courseId: 'funabashi', lat: 35.735, lng: 139.946 },
  { name: '幕張・市原エリア', courseId: 'makuhari', lat: 35.647, lng: 140.041 },
  { name: '千葉中央エリア', courseId: 'chiba', lat: 35.6075, lng: 140.1185 },
  { name: '新宿エリア', courseId: 'shinjuku', lat: 35.6915, lng: 139.699 },
];

export const INITIAL_COURSES: Course[] = [
  {
    id: 'kashiwa',
    name: '柏・我孫子コース',
    shortName: '柏・我孫子',
    ngLabel: '×水',
    areaLabel: '柏市・我孫子市・流山市',
    defaultStaffId: 's1',
    bgColor: '#E7F3EC',
    borderColor: '#A9D1BA',
    textColor: '#195439',
    mapColor: '#1F6B4A',
    defaultWeekdays: ['月', '木'],
    centerLat: 35.866,
    centerLng: 139.992,
  },
  {
    id: 'chiba',
    name: '千葉中央コース',
    shortName: '千葉中央',
    ngLabel: '×火',
    areaLabel: '千葉市中央区・稲毛区',
    defaultStaffId: 's2',
    bgColor: '#EBF2F7',
    borderColor: '#B5CEE0',
    textColor: '#1E4E6E',
    mapColor: '#25638A',
    defaultWeekdays: ['月', '金'],
    centerLat: 35.609,
    centerLng: 140.114,
  },
  {
    id: 'makuhari',
    name: '幕張・市原コース',
    shortName: '幕張・市原',
    ngLabel: '×火水',
    areaLabel: '美浜区幕張・市原市五井',
    defaultStaffId: 's3',
    bgColor: '#F4F1E8',
    borderColor: '#D6CEB4',
    textColor: '#5B4920',
    mapColor: '#8B6D2E',
    defaultWeekdays: ['木'],
    centerLat: 35.588,
    centerLng: 140.072,
  },
  {
    id: 'shinjuku',
    name: '新宿コース',
    shortName: '新宿',
    ngLabel: '×月火',
    areaLabel: '東京都新宿区・西新宿周辺',
    defaultStaffId: 's4',
    bgColor: '#EFEBF4',
    borderColor: '#CBBFDF',
    textColor: '#4E376E',
    mapColor: '#6B4C93',
    defaultWeekdays: ['水', '金'],
    centerLat: 35.6915,
    centerLng: 139.698,
  },
  {
    id: 'funabashi',
    name: '船橋・松戸コース',
    shortName: '船橋・松戸',
    ngLabel: '×木',
    areaLabel: '松戸市・船橋市・市川市',
    defaultStaffId: 's5',
    bgColor: '#F7EDE8',
    borderColor: '#DDBFB0',
    textColor: '#6B3824',
    mapColor: '#9A5238',
    defaultWeekdays: ['火'],
    centerLat: 35.736,
    centerLng: 139.954,
  },
];

export const INITIAL_STAFF: Staff[] = [
  {
    id: 's1',
    name: '森田 健一',
    tier: 'ベテラン',
    vehicle: '1t車 1号車',
    mainArea: '柏・我孫子コース',
  },
  {
    id: 's2',
    name: '佐久間 陽子',
    tier: 'ベテラン',
    vehicle: '1t車 2号車',
    mainArea: '千葉中央コース',
  },
  {
    id: 's3',
    name: '田辺 裕介',
    tier: '中堅',
    vehicle: '1t車 3号車',
    mainArea: '幕張・市原コース',
  },
  {
    id: 's4',
    name: '吉川 奈々',
    tier: '中堅',
    vehicle: '1t車 4号車',
    mainArea: '新宿コース',
  },
  {
    id: 's5',
    name: '大野 翔太',
    tier: '若手',
    vehicle: '1t車 5号車',
    mainArea: '船橋・松戸コース',
  },
  {
    id: 's6',
    name: '小泉 彩香',
    tier: '若手',
    vehicle: '1t車 6号車',
    mainArea: '柏・千葉応援',
  },
];

export const INITIAL_CUSTOMERS: Customer[] = [
  // 柏・我孫子コース (4件)
  {
    id: 'c01',
    name: 'あさひ総研 柏オフィス',
    courseId: 'kashiwa',
    address: '千葉県柏市柏の葉2-14-8（架空）',
    lat: 35.8951,
    lng: 139.9518,
    ngDays: ['水'],
    timeWindowPreset: '終日OK',
    plants: { l: 3, m: 4, s: 2, other: 0 },
    placement: 'multi_floor',
    specialTags: ['入館証必要'],
    memo: '1階受付で一時入館証を受取。搬入は裏口エレベーター利用。',
    monthlyFee: 46000,
  },
  {
    id: 'c02',
    name: '手賀沼メディカルクリニック',
    courseId: 'kashiwa',
    address: '千葉県我孫子市本町3-5-12（架空）',
    lat: 35.8712,
    lng: 140.0112,
    ngDays: ['水', '日'],
    timeWindowPreset: '昼休み指定(12-13時)',
    timeWindowNote: '診療外 12:00〜13:00 訪問希望',
    earliestHour: 12,
    latestHour: 13,
    plants: { l: 2, m: 2, s: 4, other: 0 },
    placement: 'entrance',
    specialTags: ['駐車場所注意'],
    memo: '患者様用駐車場を避けて建物東側スペースへ停車。',
    monthlyFee: 32000,
  },
  {
    id: 'c03',
    name: '流山みなみ設計事務所',
    courseId: 'kashiwa',
    address: '千葉県流山市おおたかの森南1-8-22（架空）',
    lat: 35.8698,
    lng: 139.9254,
    ngDays: ['土', '日'],
    timeWindowPreset: '午前NG',
    timeWindowNote: '13:00以降に訪問',
    earliestHour: 13,
    plants: { l: 1, m: 5, s: 3, other: 1 },
    placement: 'inner',
    specialTags: ['フリー装飾あり'],
    memo: '打合せコーナーの季節の鉢を月1回調整。',
    monthlyFee: 38000,
  },
  {
    id: 'c04',
    name: 'かしわ若葉自動車販売',
    courseId: 'kashiwa',
    address: '千葉県柏市大島田4-19-1（架空）',
    lat: 35.8336,
    lng: 140.0085,
    ngDays: ['火', '水'],
    timeWindowPreset: '終日OK',
    plants: { l: 4, m: 3, s: 1, other: 0 },
    placement: 'entrance',
    specialTags: [],
    memo: 'ショールーム入口と商談席を巡回。',
    monthlyFee: 41000,
  },

  // 千葉中央コース (4件)
  {
    id: 'c05',
    name: 'ポートサイド法律事務所',
    courseId: 'chiba',
    address: '千葉県千葉市中央区中央2-9-11（架空）',
    lat: 35.6089,
    lng: 140.1211,
    ngDays: ['火', '土', '日'],
    timeWindowPreset: '午後NG',
    timeWindowNote: '午前11:30までに作業完了',
    latestHour: 11.5,
    plants: { l: 2, m: 3, s: 2, other: 0 },
    placement: 'inner',
    specialTags: ['入館証必要'],
    memo: '来客が多いため午前中の静かな時間帯を希望。',
    monthlyFee: 35000,
  },
  {
    id: 'c06',
    name: '稲毛グリーンハイツ管理組合',
    courseId: 'chiba',
    address: '千葉県千葉市稲毛区小仲台6-3-4（架空）',
    lat: 35.6376,
    lng: 140.0928,
    ngDays: ['月'],
    timeWindowPreset: '終日OK',
    plants: { l: 5, m: 2, s: 0, other: 0 },
    placement: 'entrance',
    specialTags: ['エレベーター養生'],
    memo: '大型鉢交換時はロビー養生マットを使用。',
    monthlyFee: 48000,
  },
  {
    id: 'c07',
    name: 'みなとみらい商事 千葉支店',
    courseId: 'chiba',
    address: '千葉県千葉市中央区新町100-7（架空）',
    lat: 35.6114,
    lng: 140.1112,
    ngDays: ['火'],
    timeWindowPreset: '昼休み指定(12-13時)',
    timeWindowNote: '執務室は12:00〜13:00対応',
    earliestHour: 12,
    latestHour: 13,
    plants: { l: 3, m: 6, s: 4, other: 2 },
    placement: 'multi_floor',
    specialTags: ['入館証必要', 'フリー装飾あり'],
    memo: '3階・5階の鉢＋受付フラワープランターあり。',
    monthlyFee: 72000,
  },
  {
    id: 'c08',
    name: '千葉けやき歯科',
    courseId: 'chiba',
    address: '千葉県千葉市中央区都賀町1-15-9（架空）',
    lat: 35.6032,
    lng: 140.1456,
    ngDays: ['木', '日'],
    timeWindowPreset: '午前NG',
    timeWindowNote: '13:30以降で訪問',
    earliestHour: 13.5,
    plants: { l: 1, m: 2, s: 5, other: 0 },
    placement: 'inner',
    specialTags: ['駐車場所注意'],
    memo: '待合室とカウンセリング室に小型鉢あり。',
    monthlyFee: 26000,
  },

  // 幕張・市原コース (4件)
  {
    id: 'c09',
    name: '海浜テクノパーク開発',
    courseId: 'makuhari',
    address: '千葉県千葉市美浜区中瀬1-20-3（架空）',
    lat: 35.6499,
    lng: 140.0412,
    ngDays: ['火', '水'],
    timeWindowPreset: 'その他指定',
    timeWindowNote: '15:00までに退館',
    latestHour: 15,
    plants: { l: 6, m: 5, s: 3, other: 1 },
    placement: 'multi_floor',
    specialTags: ['入館証必要', 'エレベーター養生'],
    memo: '防災センターで入館手続き。15時以降は搬入不可。',
    monthlyFee: 84000,
  },
  {
    id: 'c10',
    name: '五井ベイサイドホテル',
    courseId: 'makuhari',
    address: '千葉県市原市五井中央西2-7-14（架空）',
    lat: 35.5122,
    lng: 140.0884,
    ngDays: ['水'],
    timeWindowPreset: '終日OK',
    plants: { l: 5, m: 4, s: 4, other: 2 },
    placement: 'multi_floor',
    specialTags: ['フリー装飾あり', '駐車場所注意'],
    memo: 'ロビーと宴会場前の装飾鉢あり。トラックは搬入ドックへ。',
    monthlyFee: 92000,
  },
  {
    id: 'c11',
    name: 'ちば湾岸ロジスティクス',
    courseId: 'makuhari',
    address: '千葉県市原市八幡海岸通9-1（架空）',
    lat: 35.5378,
    lng: 140.1145,
    ngDays: ['火', '水'],
    timeWindowPreset: '午前NG',
    timeWindowNote: '13:00以降に訪問',
    earliestHour: 13,
    plants: { l: 2, m: 3, s: 1, other: 0 },
    placement: 'entrance',
    specialTags: [],
    memo: '事務所棟玄関に集中配置。',
    monthlyFee: 28000,
  },
  {
    id: 'c12',
    name: '幕張メッセ通りクリニックモール',
    courseId: 'makuhari',
    address: '千葉県千葉市美浜区ひび野2-12-5（架空）',
    lat: 35.6472,
    lng: 140.0365,
    ngDays: ['火', '日'],
    timeWindowPreset: '午後NG',
    timeWindowNote: '11:30まで希望',
    latestHour: 11.5,
    plants: { l: 2, m: 4, s: 3, other: 0 },
    placement: 'inner',
    specialTags: ['入館証必要'],
    memo: '共用廊下と待合ゾーンに配置。',
    monthlyFee: 39000,
  },

  // 新宿コース (4件)
  {
    id: 'c13',
    name: '西新宿クローバー証券',
    courseId: 'shinjuku',
    address: '東京都新宿区西新宿2-18-4（架空）',
    lat: 35.6914,
    lng: 139.6921,
    ngDays: ['月', '火'],
    timeWindowPreset: 'その他指定',
    timeWindowNote: '11:00までに入館手続き',
    latestHour: 11,
    plants: { l: 4, m: 5, s: 2, other: 1 },
    placement: 'multi_floor',
    specialTags: ['入館証必要', 'エレベーター養生'],
    memo: '高層階2フロア。地下駐車場の高さ制限に注意。',
    monthlyFee: 78000,
  },
  {
    id: 'c14',
    name: 'みやこデザインスタジオ',
    courseId: 'shinjuku',
    address: '東京都新宿区新宿3-25-9（架空）',
    lat: 35.6911,
    lng: 139.7042,
    ngDays: ['月', '水'],
    timeWindowPreset: '午後NG',
    timeWindowNote: '午前中に完了希望',
    latestHour: 12,
    plants: { l: 2, m: 3, s: 4, other: 2 },
    placement: 'inner',
    specialTags: ['フリー装飾あり'],
    memo: '撮影スペース併設のため、特殊鉢・吊り鉢の調整あり。',
    monthlyFee: 54000,
  },
  {
    id: 'c15',
    name: '四谷わかば会計事務所',
    courseId: 'shinjuku',
    address: '東京都新宿区四谷1-14-6（架空）',
    lat: 35.6861,
    lng: 139.7294,
    ngDays: ['月', '火'],
    timeWindowPreset: '昼休み指定(12-13時)',
    timeWindowNote: '応接室は12:00〜13:00が望ましい',
    earliestHour: 12,
    latestHour: 13,
    plants: { l: 2, m: 2, s: 3, other: 0 },
    placement: 'inner',
    specialTags: ['駐車場所注意'],
    memo: '近隣コインパーキング利用。レシート保管。',
    monthlyFee: 31000,
  },
  {
    id: 'c16',
    name: '新宿パークフロント美容室',
    courseId: 'shinjuku',
    address: '東京都新宿区西新宿3-11-2（架空）',
    lat: 35.6868,
    lng: 139.6894,
    ngDays: ['火'],
    timeWindowPreset: '終日OK',
    plants: { l: 3, m: 3, s: 2, other: 1 },
    placement: 'entrance',
    specialTags: ['フリー装飾あり'],
    memo: '店舗入口の季節の寄せ植えチェックを含む。',
    monthlyFee: 42000,
  },

  // 船橋・松戸コース (4件)
  {
    id: 'c17',
    name: '松戸ひかり総合保険',
    courseId: 'funabashi',
    address: '千葉県松戸市松戸1200-5（架空）',
    lat: 35.7848,
    lng: 139.9006,
    ngDays: ['木', '日'],
    timeWindowPreset: '終日OK',
    plants: { l: 2, m: 4, s: 2, other: 0 },
    placement: 'inner',
    specialTags: ['駐車場所注意'],
    memo: 'ビル横の契約枠1台分を使用可。',
    monthlyFee: 34000,
  },
  {
    id: 'c18',
    name: 'ららぽーと通り不動産（架空）',
    courseId: 'funabashi',
    address: '千葉県船橋市浜町2-9-17（架空）',
    lat: 35.6865,
    lng: 139.9912,
    ngDays: ['水', '木'],
    timeWindowPreset: '午前NG',
    timeWindowNote: '13:00以降に訪問',
    earliestHour: 13,
    plants: { l: 3, m: 2, s: 3, other: 0 },
    placement: 'entrance',
    specialTags: [],
    memo: '店舗ガラス面の日当たりが良いため水切れに注意。',
    monthlyFee: 33000,
  },
  {
    id: 'c19',
    name: '市川みずほ幼稚園',
    courseId: 'funabashi',
    address: '千葉県市川市市川1-22-4（架空）',
    lat: 35.7294,
    lng: 139.9078,
    ngDays: ['木', '土', '日'],
    timeWindowPreset: '昼休み指定(12-13時)',
    timeWindowNote: 'お昼時間（12:00〜13:00）対応希望',
    earliestHour: 12,
    latestHour: 13,
    plants: { l: 1, m: 3, s: 4, other: 0 },
    placement: 'entrance',
    specialTags: ['駐車場所注意'],
    memo: '園児の送迎時間を避けて作業する。',
    monthlyFee: 24000,
  },
  {
    id: 'c20',
    name: '北習志野ケアサポート',
    courseId: 'funabashi',
    address: '千葉県船橋市習志野台3-14-8（架空）',
    lat: 35.7224,
    lng: 140.0432,
    ngDays: ['木'],
    timeWindowPreset: '終日OK',
    plants: { l: 3, m: 3, s: 2, other: 1 },
    placement: 'multi_floor',
    specialTags: ['入館証必要', 'エレベーター養生'],
    memo: '1階食堂と2階談話室に設置。',
    monthlyFee: 45000,
  },
];

// 2027年1月 カレンダーデータ（月曜始まり / 日曜始まりどちらでも使えるよう YYYY-MM-DD で定義）
export const INITIAL_CALENDAR_ENTRIES: CalendarEntry[] = [
  // 年末年始休業
  { id: 'cal-h1', date: '2027-01-01', type: 'holiday', title: '元日（休業）' },
  { id: 'cal-h2', date: '2027-01-02', type: 'holiday', title: '年始休業' },
  { id: 'cal-h3', date: '2027-01-03', type: 'holiday', title: '年始休業' },

  // 第1週（1/4〜1/10）
  { id: 'cal-01', date: '2027-01-04', type: 'course', courseId: 'kashiwa', staffId: 's1', title: '柏・我孫子コース', subText: '×水' },
  { id: 'cal-02', date: '2027-01-04', type: 'event', title: '朝礼・年始挨拶' },
  { id: 'cal-03', date: '2027-01-05', type: 'course', courseId: 'funabashi', staffId: 's5', title: '船橋・松戸コース', subText: '×木' },
  { id: 'cal-04', date: '2027-01-06', type: 'course', courseId: 'shinjuku', staffId: 's4', title: '新宿コース', subText: '×月火' },
  { id: 'cal-05', date: '2027-01-07', type: 'course', courseId: 'makuhari', staffId: 's3', title: '幕張・市原コース', subText: '×火水' },
  { id: 'cal-06', date: '2027-01-07', type: 'event', title: '門松撤去（午前）', subText: '応援：小泉' },
  { id: 'cal-07', date: '2027-01-08', type: 'course', courseId: 'chiba', staffId: 's2', title: '千葉中央コース', subText: '×火' },
  { id: 'cal-08', date: '2027-01-08', type: 'event', title: '門松撤去（予備日）' },

  // 第2週（1/11〜1/17）
  { id: 'cal-h4', date: '2027-01-11', type: 'holiday', title: '成人の日（休業）' },
  { id: 'cal-09', date: '2027-01-12', type: 'course', courseId: 'funabashi', staffId: 's5', title: '船橋・松戸コース', subText: '×木' },
  { id: 'cal-10', date: '2027-01-12', type: 'course', courseId: 'kashiwa', staffId: 's1', title: '柏・我孫子コース', subText: '×水' },
  { id: 'cal-11', date: '2027-01-13', type: 'course', courseId: 'shinjuku', staffId: 's4', title: '新宿コース', subText: '×月火' },
  { id: 'cal-12', date: '2027-01-14', type: 'course', courseId: 'makuhari', staffId: 's3', title: '幕張・市原コース', subText: '×火水' },
  { id: 'cal-13', date: '2027-01-15', type: 'course', courseId: 'chiba', staffId: 's2', title: '千葉中央コース', subText: '×火' },
  { id: 'cal-14', date: '2027-01-15', type: 'event', title: '鉢在庫・資材確認' },

  // 第3週（1/18〜1/24）
  { id: 'cal-15', date: '2027-01-18', type: 'course', courseId: 'kashiwa', staffId: 's1', title: '柏・我孫子コース', subText: '×水' },
  { id: 'cal-16', date: '2027-01-18', type: 'course', courseId: 'chiba', staffId: 's2', title: '千葉中央コース', subText: '×火' },
  { id: 'cal-17', date: '2027-01-19', type: 'course', courseId: 'funabashi', staffId: 's5', title: '船橋・松戸コース', subText: '×木' },
  { id: 'cal-18', date: '2027-01-20', type: 'course', courseId: 'shinjuku', staffId: 's4', title: '新宿コース', subText: '×月火' },
  { id: 'cal-19', date: '2027-01-20', type: 'event', title: '安全運転ミーティング', subText: '16:30〜 柏本社' },
  { id: 'cal-20', date: '2027-01-21', type: 'course', courseId: 'makuhari', staffId: 's3', title: '幕張・市原コース', subText: '×火水' },
  { id: 'cal-21', date: '2027-01-22', type: 'course', courseId: 'chiba', staffId: 's2', title: '千葉中央コース', subText: '×火' },
  { id: 'cal-22', date: '2027-01-22', type: 'course', courseId: 'shinjuku', staffId: 's6', title: '新宿コース', subText: '×月火' },

  // 第4週（1/25〜1/31）
  { id: 'cal-23', date: '2027-01-25', type: 'course', courseId: 'kashiwa', staffId: 's1', title: '柏・我孫子コース', subText: '×水' },
  { id: 'cal-24', date: '2027-01-26', type: 'course', courseId: 'funabashi', staffId: 's5', title: '船橋・松戸コース', subText: '×木' },
  { id: 'cal-25', date: '2027-01-27', type: 'course', courseId: 'shinjuku', staffId: 's4', title: '新宿コース', subText: '×月火' },
  { id: 'cal-26', date: '2027-01-28', type: 'course', courseId: 'makuhari', staffId: 's3', title: '幕張・市原コース', subText: '×火水' },
  { id: 'cal-27', date: '2027-01-28', type: 'course', courseId: 'kashiwa', staffId: 's6', title: '柏・我孫子コース', subText: '×水' },
  { id: 'cal-28', date: '2027-01-29', type: 'course', courseId: 'chiba', staffId: 's2', title: '千葉中央コース', subText: '×火' },
  { id: 'cal-29', date: '2027-01-29', type: 'event', title: '月次締め・車両点検' },
];

// 過去実績データ生成（ベテランは標準より速く、中堅は同等、若手はやや遅い。さらに「その他（フリー装飾等）」がある案件はばらつきが大きくなる設計）
function makeStandardBase(customer: Customer): number {
  const s = DEFAULT_STANDARD_SETTINGS;
  const potMin =
    customer.plants.l * s.perPotL +
    customer.plants.m * s.perPotM +
    customer.plants.s * s.perPotS +
    customer.plants.other * s.perPotOther;
  const addMin =
    customer.placement === 'entrance'
      ? s.addEntrance
      : customer.placement === 'inner'
        ? s.addInner
        : s.addMultiFloor;
  return potMin + addMin;
}

const RAW_VISIT_SEEDS: Array<{
  date: string;
  staffId: string;
  customerId: string;
  driveMinutes: number;
  startTime: string;
  deltaMin: number;
}> = [
  // 森田（ベテラン）
  { date: '2026-12-07', staffId: 's1', customerId: 'c01', driveMinutes: 18, startTime: '08:50', deltaMin: -9 },
  { date: '2026-12-07', staffId: 's1', customerId: 'c02', driveMinutes: 22, startTime: '12:05', deltaMin: -6 },
  { date: '2026-12-07', staffId: 's1', customerId: 'c03', driveMinutes: 26, startTime: '13:20', deltaMin: 4 },
  { date: '2026-12-07', staffId: 's1', customerId: 'c04', driveMinutes: 20, startTime: '14:40', deltaMin: -8 },
  { date: '2026-12-14', staffId: 's1', customerId: 'c09', driveMinutes: 48, startTime: '09:30', deltaMin: -10 },
  { date: '2026-12-14', staffId: 's1', customerId: 'c10', driveMinutes: 29, startTime: '11:20', deltaMin: 12 },
  { date: '2026-12-21', staffId: 's1', customerId: 'c05', driveMinutes: 52, startTime: '09:40', deltaMin: -7 },
  { date: '2026-12-21', staffId: 's1', customerId: 'c07', driveMinutes: 12, startTime: '12:05', deltaMin: 5 },

  // 佐久間（ベテラン）
  { date: '2026-12-04', staffId: 's2', customerId: 'c05', driveMinutes: 55, startTime: '09:35', deltaMin: -8 },
  { date: '2026-12-04', staffId: 's2', customerId: 'c06', driveMinutes: 19, startTime: '10:35', deltaMin: -6 },
  { date: '2026-12-04', staffId: 's2', customerId: 'c07', driveMinutes: 14, startTime: '12:05', deltaMin: 7 },
  { date: '2026-12-04', staffId: 's2', customerId: 'c08', driveMinutes: 17, startTime: '13:55', deltaMin: -5 },
  { date: '2026-12-11', staffId: 's2', customerId: 'c01', driveMinutes: 16, startTime: '08:55', deltaMin: -7 },
  { date: '2026-12-11', staffId: 's2', customerId: 'c13', driveMinutes: 64, startTime: '10:00', deltaMin: 3 },
  { date: '2026-12-18', staffId: 's2', customerId: 'c14', driveMinutes: 14, startTime: '10:25', deltaMin: 9 },
  { date: '2026-12-18', staffId: 's2', customerId: 'c17', driveMinutes: 36, startTime: '13:10', deltaMin: -6 },

  // 田辺（中堅）
  { date: '2026-12-03', staffId: 's3', customerId: 'c09', driveMinutes: 52, startTime: '09:30', deltaMin: 3 },
  { date: '2026-12-03', staffId: 's3', customerId: 'c10', driveMinutes: 34, startTime: '11:30', deltaMin: 18 },
  { date: '2026-12-03', staffId: 's3', customerId: 'c11', driveMinutes: 16, startTime: '13:45', deltaMin: 1 },
  { date: '2026-12-03', staffId: 's3', customerId: 'c12', driveMinutes: 27, startTime: '10:45', deltaMin: 2 },
  { date: '2026-12-10', staffId: 's3', customerId: 'c06', driveMinutes: 46, startTime: '09:20', deltaMin: -1 },
  { date: '2026-12-10', staffId: 's3', customerId: 'c07', driveMinutes: 15, startTime: '12:08', deltaMin: 14 },
  { date: '2026-12-17', staffId: 's3', customerId: 'c04', driveMinutes: 18, startTime: '09:00', deltaMin: 0 },
  { date: '2026-12-17', staffId: 's3', customerId: 'c20', driveMinutes: 31, startTime: '10:15', deltaMin: 6 },

  // 吉川（中堅）
  { date: '2026-12-02', staffId: 's4', customerId: 'c13', driveMinutes: 66, startTime: '09:40', deltaMin: 4 },
  { date: '2026-12-02', staffId: 's4', customerId: 'c14', driveMinutes: 16, startTime: '10:55', deltaMin: 21 },
  { date: '2026-12-02', staffId: 's4', customerId: 'c15', driveMinutes: 19, startTime: '12:10', deltaMin: 2 },
  { date: '2026-12-02', staffId: 's4', customerId: 'c16', driveMinutes: 18, startTime: '13:20', deltaMin: 11 },
  { date: '2026-12-09', staffId: 's4', customerId: 'c01', driveMinutes: 17, startTime: '08:50', deltaMin: 2 },
  { date: '2026-12-09', staffId: 's4', customerId: 'c03', driveMinutes: 22, startTime: '13:10', deltaMin: 12 },
  { date: '2026-12-16', staffId: 's4', customerId: 'c09', driveMinutes: 54, startTime: '09:45', deltaMin: 5 },
  { date: '2026-12-16', staffId: 's4', customerId: 'c18', driveMinutes: 28, startTime: '13:30', deltaMin: -2 },

  // 大野（若手）
  { date: '2026-12-08', staffId: 's5', customerId: 'c17', driveMinutes: 32, startTime: '09:10', deltaMin: 9 },
  { date: '2026-12-08', staffId: 's5', customerId: 'c18', driveMinutes: 29, startTime: '13:15', deltaMin: 8 },
  { date: '2026-12-08', staffId: 's5', customerId: 'c19', driveMinutes: 24, startTime: '12:05', deltaMin: 7 },
  { date: '2026-12-08', staffId: 's5', customerId: 'c20', driveMinutes: 26, startTime: '14:30', deltaMin: 16 },
  { date: '2026-12-15', staffId: 's5', customerId: 'c02', driveMinutes: 21, startTime: '12:05', deltaMin: 6 },
  { date: '2026-12-15', staffId: 's5', customerId: 'c04', driveMinutes: 19, startTime: '13:45', deltaMin: 10 },
  { date: '2026-12-22', staffId: 's5', customerId: 'c10', driveMinutes: 58, startTime: '09:45', deltaMin: 28 },
  { date: '2026-12-22', staffId: 's5', customerId: 'c11', driveMinutes: 17, startTime: '13:20', deltaMin: 8 },

  // 小泉（若手）
  { date: '2026-12-05', staffId: 's6', customerId: 'c01', driveMinutes: 20, startTime: '08:55', deltaMin: 12 },
  { date: '2026-12-05', staffId: 's6', customerId: 'c04', driveMinutes: 21, startTime: '10:30', deltaMin: 11 },
  { date: '2026-12-12', staffId: 's6', customerId: 'c05', driveMinutes: 58, startTime: '09:40', deltaMin: 10 },
  { date: '2026-12-12', staffId: 's6', customerId: 'c06', driveMinutes: 21, startTime: '10:55', deltaMin: 13 },
  { date: '2026-12-19', staffId: 's6', customerId: 'c14', driveMinutes: 64, startTime: '09:50', deltaMin: 29 },
  { date: '2026-12-19', staffId: 's6', customerId: 'c16', driveMinutes: 19, startTime: '13:10', deltaMin: 21 },
  { date: '2026-12-23', staffId: 's6', customerId: 'c17', driveMinutes: 34, startTime: '09:15', deltaMin: 11 },
  { date: '2026-12-23', staffId: 's6', customerId: 'c19', driveMinutes: 25, startTime: '12:08', deltaMin: 9 },
];

function addMinutesToTime(hhmm: string, mins: number): string {
  const [h, m] = hhmm.split(':').map(Number);
  const total = h * 60 + m + mins;
  const nh = Math.floor(total / 60) % 24;
  const nm = total % 60;
  return `${String(nh).padStart(2, '0')}:${String(nm).padStart(2, '0')}`;
}

export const INITIAL_VISIT_RECORDS: VisitRecord[] = RAW_VISIT_SEEDS.map(
  (seed, idx) => {
    const customer =
      INITIAL_CUSTOMERS.find((c) => c.id === seed.customerId) ??
      INITIAL_CUSTOMERS[0];
    const base = makeStandardBase(customer);
    const actualMinutes = Math.max(12, base + seed.deltaMin);
    return {
      id: `vr-${String(idx + 1).padStart(3, '0')}`,
      date: seed.date,
      staffId: seed.staffId,
      customerId: seed.customerId,
      driveMinutes: seed.driveMinutes,
      startTime: seed.startTime,
      endTime: addMinutesToTime(seed.startTime, actualMinutes),
      actualMinutes,
      plants: { ...customer.plants },
      monthlyFee: customer.monthlyFee,
      hasOtherWork:
        customer.plants.other > 0 ||
        customer.specialTags.includes('フリー装飾あり'),
    };
  },
);
