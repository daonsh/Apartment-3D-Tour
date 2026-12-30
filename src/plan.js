/* ============================================================================
   plan.js – הדירה עצמה: קירות, פתחים, חדרים וריהוט.
   כל המידות בסנטימטרים, כפי שנמדדו מהתוכנית (העמדה סופית 14.12.26).
   x גדל ימינה בתוכנית, z גדל כלפי מטה בתוכנית. z=0 הוא קו חלון הסלון.
   ========================================================================== */
window.APT = window.APT || {};

APT.plan = {
  H: 290,          // גובה תקרה בסלון ובחדרי השינה
  lowH: 250,       // גובה תקרה מונמכת (מסדרון, כניסה, חדרים רטובים)

  /* קירות: מלבן [x0,z0,x1,z1] או מצולע (רשימת נקודות) עבור הקירות האלכסוניים */
  walls: [
    // חזית שמאלית ועליונה
    { poly: [[0,33],[181,5],[220,5],[220,31],[183,31],[25,56],[25,131],[0,131]] },
    [0,221,25,335],
    [25,309,464,339],
    [0,335,10,427], [0,576,10,646], [10,626,70,646],
    // ממ"ד
    [70,339,102,431], [70,542,102,646], [102,620,460,646], [440,427,460,620], [440,339,460,345],
    // חזית עליונה – הורים / עומר / מזווה
    { poly: [[460,5],[536,5],[536,-32],[635,-35],[635,-9],[565,-7],[565,31],[460,31]] },
    { poly: [[754,-39],[1066,-49],[1066,0],[1041,0],[1041,-22],[754,-13]] },
    // מחיצות חדרי שינה
    [183,31,193.5,225], [183,297.5,193.5,309],
    [554.5,31,565,326], [464,309,470,326], [545,316,554.5,326], [565,316,575,326],
    [650,316,885,326], [864,-17,875,316], [961,316,1112,326],
    [1101,28,1112,316], [1041,0,1052,38],
    // גוש חדרים רטובים
    [460,441,480,621], [480,441,566,451], [555,431,574,441], [566,441,574,451],
    [648,431,722,441], [796,431,847,441], [921,431,990,441],
    [653,441,663.5,621], [803,441,814,621], [927.5,441,938.5,621],
    [460,621,507,646], [597.5,621,990,646],
    // כניסה
    [975,646,990,680], [990,660,1000,680], [1100,660,1130,680], [1103,543,1130,660],
    // סלון ומטבח
    [1130,543,1800,571], [1773,290,1800,543], [1773,0,1800,90], [1768,-78,1800,0]
  ],

  /* קירות נמוכים / מדפים בנויים: [x0,z0,x1,z1], גובה, חומר */
  ledges: [
    { r: [640,545,653,621], h: 58, mat: 'tileHall', x0: 480 },
    { r: [663.5,610,803,621], h: 80, mat: 'tileHall' },
    { r: [814,600,927.5,621], h: 115, mat: 'tileHall' }
  ],

  /* פתחים. a,b – קצות הפתח על ציר הקיר, t – עובי הקיר, sill – סף תחתון, head – גובה עליון */
  openings: [
    { kind: 'window', a: [12.5,131], b: [12.5,221], t: 25, sill: 105, head: 250, panes: 1, frosted: true },
    { kind: 'window', a: [220,18], b: [460,18], t: 26, sill: 0, head: 250, panes: 2, rail: -1 },
    { kind: 'window', a: [635,-22], b: [754,-26], t: 26, sill: 0, head: 250, panes: 2, rail: -1 },
    { kind: 'window', a: [86,431], b: [86,542], t: 32, sill: 105, head: 205, panes: 2, steel: true },
    { kind: 'louvre', a: [5,427], b: [5,576], t: 10, sill: 60, head: 260 },
    { kind: 'window', a: [507,633.5], b: [597.5,633.5], t: 25, sill: 150, head: 250, panes: 1, frosted: true },
    { kind: 'window', a: [1786.5,90], b: [1786.5,290], t: 27, sill: 105, head: 250, panes: 2 },
    { kind: 'slider', a: [1066,-13], b: [1768,-13], t: 26, sill: 0, head: 250, panes: 4, open: [2,3] },
    { kind: 'glass',  a: [1052,33], b: [1101,33], t: 10, sill: 0, head: 250 },
    // דלתות: leaf = הכנף הפתוחה, מהציר ועד הקצה
    { kind: 'door', a: [188,225], b: [188,297.5], t: 10.5, sill: 0, head: 208, leaf: [183,295,111,295] },
    { kind: 'door', a: [470,317.5], b: [545,317.5], t: 17, sill: 0, head: 208, leaf: [543,314,543,240] },
    { kind: 'door', a: [575,321], b: [650,321], t: 10, sill: 0, head: 208, leaf: [577,316,577,242] },
    { kind: 'door', a: [885,321], b: [961,321], t: 10, sill: 0, head: 208, leaf: [887,316,887,241] },
    { kind: 'door', a: [450,345], b: [450,427], t: 20, sill: 0, head: 205, leaf: [440,348,360,348], steel: true },
    { kind: 'door', a: [574,436], b: [648,436], t: 10, sill: 0, head: 208, leaf: [646,441,646,514] },
    { kind: 'door', a: [722,436], b: [796,436], t: 10, sill: 0, head: 208, leaf: [794,441,794,514] },
    { kind: 'door', a: [847,436], b: [921,436], t: 10, sill: 0, head: 208, leaf: [919,441,919,514] },
    { kind: 'door', a: [1000,670], b: [1100,670], t: 20, sill: 0, head: 215, closed: true, front: true }
  ],

  /* חדרים. poly – קו הרצפה, h – גובה תקרה, floor – חומר רצפה (ברירת מחדל פרקט)
     clad – חיפוי קירות מלא, accent – צלעות (לפי סדר הנקודות) שמקבלות צבע אחר
     spawn – נקודת כניסה [x, z, כיוון מבט, הטיית מבט] במעלות: 0 = למעלה בתוכנית, 90 = שמאלה, -90 = ימינה, 180 = למטה */
  rooms: [
    { id: 'open', name: 'סלון ומטבח', h: 290, spawn: [1160,440,-62], base: true,
      poly: [[1066,0],[1773,0],[1773,543],[1103,543],[1103,660],[990,660],[990,431],[555,431],[555,441],[460,441],[460,326],[1112,326],[1112,28],[1066,28]],
      accent: [{ edge: 11, mat: 'accentLiving' }], noBase: [5, 11],
      areas: [[1113,1,1772,542],[991,327,1112,659],[461,327,990,430]] },
    { id: 'master', name: 'חדר הורים', h: 290, spawn: [470,275,38], base: true,
      poly: [[193.5,31],[554.5,31],[554.5,309],[193.5,309]], accent: [{ edge: 2, mat: 'accentMaster' }] },
    { id: 'masterBath', name: 'רחצה הורים', h: 250, floor: 'tileMaster', clad: 'tileMaster', spawn: [165,285,38,-14],
      poly: [[25,56],[183,31],[183,309],[25,309]] },
    { id: 'omer', name: 'החדר של עומר', h: 290, spawn: [640,285,-18], base: true,
      poly: [[565,-7],[864,-16],[864,316],[565,316]], accent: [{ edge: 3, mat: 'accentOmer' }] },
    { id: 'study', name: 'מזווה', h: 290, spawn: [935,290,-22], base: true,
      poly: [[875,-17],[1041,-22],[1041,38],[1101,38],[1101,316],[875,316]], accent: [{ edge: 0, mat: 'accentStudy' }] },
    { id: 'gali', name: 'החדר של גלי (ממ״ד)', h: 290, spawn: [405,392,118], base: true,
      poly: [[102,339],[440,339],[440,620],[102,620]], accent: [{ edge: 2, mat: 'accentGali' }] },
    { id: 'kidsBath', name: 'רחצה ילדים', h: 250, floor: 'tileHall', clad: 'tileHall', spawn: [622,470,135,-20],
      poly: [[480,451],[574,451],[574,441],[653,441],[653,621],[480,621]] },
    { id: 'laundry', name: 'חדר כביסה', h: 250, floor: 'tileHall', clad: 'tileHall', spawn: [748,462,172,-24],
      poly: [[663.5,441],[803,441],[803,621],[663.5,621]] },
    { id: 'wc', name: 'שירותי אורחים', h: 250, floor: 'tileHall', clad: 'tileHall', spawn: [888,462,162,-22],
      poly: [[814,441],[927.5,441],[927.5,621],[814,621]] },
    { id: 'balcony', name: 'מרפסת', h: 290, floor: 'deck', outside: true, spawn: [1500,-70,12],
      poly: [[1066,-215],[1768,-237],[1768,-26],[1066,-26]] },
    { id: 'niche', name: 'מסתור כביסה', h: 290, floor: 'tileHall', outside: true, noGo: true,
      poly: [[10,335],[70,335],[70,626],[10,626]] }
  ],

  /* נקודות קפיצה נוספות בתפריט */
  extraSpawns: [
    { name: 'כניסה', spawn: [1050,615,-4] },
    { name: 'מטבח', spawn: [1640,470,18] },
    { name: 'מסדרון', spawn: [960,380,90] }
  ],

  /* ריהוט. at = [x0,z0,x1,z1] המלבן על הרצפה, face = לאן החזית פונה (up/down/left/right בתוכנית)
     walk:true = אפשר לעבור דרכו. שאר השדות תלויים בסוג – ראו src/furniture.js */
  items: [
    /* הסלון, פינת האוכל והמטבח נמצאים ב-versions.js, כי יש להם כמה גרסאות */
    /* --- כניסה ומסדרון --- */
    { type: 'wardrobe', room: 'open', at: [939,441,990,620], face: 'right', doors: 4, h: 249, mat: 'wardrobe' },
    { type: 'mirrorRound', room: 'open', at: [1101,585,1103,645], face: 'left', y: 120 },
    { type: 'art', room: 'open', at: [670,326,730,328], face: 'down', y: 110, h: 80, seed: 5 },
    { type: 'art', room: 'open', at: [745,326,805,328], face: 'down', y: 110, h: 80, seed: 12 },

    /* --- חדר הורים --- */
    { type: 'bed', room: 'master', at: [306,33,457,228], face: 'down', frame: 'bedMaster', cover: 'throwMaster', pillows: 2 },
    { type: 'nightstand', room: 'master', at: [460,33,496,80], face: 'down', lamp: true },
    { type: 'desk', room: 'master', at: [203,33,301,78], face: 'down', laptop: true },
    { type: 'deskChair', room: 'master', at: [224,68,272,116], face: 'up' },
    { type: 'wardrobe', room: 'master', at: [500,31,554,202], face: 'left', doors: 4, h: 250 },
    { type: 'tv', room: 'master', at: [333,304,436,309], face: 'up', y: 110 },
    { type: 'rug', room: 'master', at: [280,130,490,262], mat: 'rugKids', walk: true },
    { type: 'curtain', room: 'master', at: [196,33,222,43], face: 'down', h: 285 },
    { type: 'pendant', room: 'master', at: [355,150,411,206], y: 225, style: 'drum', walk: true },
    /* --- רחצה הורים --- */
    { type: 'shower', room: 'masterBath', at: [45,46,183,128], face: 'down' },
    { type: 'toilet', room: 'masterBath', at: [25,157,84,194], face: 'right' },
    { type: 'vanity', room: 'masterBath', at: [25,225,72,305], face: 'right' },
    { type: 'towelRail', room: 'masterBath', at: [90,305,140,309], face: 'up', y: 120, walk: true },

    /* --- עומר --- */
    { type: 'desk', room: 'omer', at: [566,-4,627,156], face: 'right', laptop: true, monitor: true },
    { type: 'deskChair', room: 'omer', at: [622,38,672,88], face: 'left' },
    { type: 'tv', room: 'omer', at: [565,34,570,111], face: 'right', y: 125 },
    { type: 'bed', room: 'omer', at: [744,0,864,201], face: 'down', frame: 'oak', cover: 'throwOmer', pillows: 1 },
    { type: 'wardrobe', room: 'omer', at: [697,265,864,316], face: 'up', doors: 3, h: 250 },
    { type: 'rug', room: 'omer', at: [640,95,742,245], mat: 'rugKids', walk: true },
    { type: 'wallShelf', room: 'omer', at: [844,60,864,170], face: 'left', y: 145, seed: 2 },
    { type: 'curtain', room: 'omer', at: [756,-8,790,1], face: 'down', h: 285 },
    { type: 'pendant', room: 'omer', at: [682,125,732,175], y: 225, style: 'drum', walk: true },

    /* --- מזווה --- */
    { type: 'desk', room: 'study', at: [881,-12,1041,58], face: 'down', laptop: true, monitor: true },
    { type: 'deskChair', room: 'study', at: [969,52,1019,102], face: 'up' },
    { type: 'bookcase', room: 'study', at: [876,66,897,206], face: 'right', h: 210, seed: 7 },
    { type: 'sofaBed', room: 'study', at: [1011,226,1100,314], face: 'up' },
    { type: 'art', room: 'study', at: [1099,130,1101,210], face: 'left', y: 125, h: 60, seed: 21 },
    { type: 'rug', room: 'study', at: [930,110,1080,222], mat: 'rugKids', walk: true },
    { type: 'pendant', room: 'study', at: [960,130,1010,180], y: 225, style: 'drum', walk: true },

    /* --- גלי (ממ"ד) --- */
    { type: 'desk', room: 'gali', at: [104,341,164,441], face: 'right', laptop: true },
    { type: 'deskChair', room: 'gali', at: [156,358,206,408], face: 'left' },
    { type: 'airFilter', room: 'gali', at: [102,344,130,427], face: 'right', y: 175 },
    { type: 'nightstand', room: 'gali', at: [104,451,148,492], face: 'right', lamp: true },
    { type: 'bed', room: 'gali', at: [104,499,306,619], face: 'right', frame: 'oak', cover: 'throwGali', pillows: 1, teddy: true },
    { type: 'tv', room: 'gali', at: [256,339,333,344], face: 'down', y: 120 },
    { type: 'bookcase', room: 'gali', at: [400,440,440,500], face: 'left', h: 200, seed: 11 },
    { type: 'wardrobe', room: 'gali', at: [400,500,440,619], face: 'left', doors: 2, h: 200, sliding: true },
    { type: 'rug', room: 'gali', at: [195,395,355,492], mat: 'rugKids', walk: true },
    { type: 'pendant', room: 'gali', at: [250,440,300,490], y: 225, style: 'drum', walk: true },

    /* --- רחצה ילדים --- */
    { type: 'vanity', room: 'kidsBath', at: [480,455,527,535], face: 'right' },
    { type: 'bathtub', room: 'kidsBath', at: [481,545,640,620], face: 'up', front: 'tileHall' },
    { type: 'towelRail', room: 'kidsBath', at: [649,518,653,542], face: 'left', y: 130, walk: true },
    /* --- כביסה --- */
    { type: 'washer', room: 'laundry', at: [738,548,801,609], face: 'up' },
    { type: 'washer', room: 'laundry', at: [667,548,730,609], face: 'up', dryer: true },
    { type: 'laundryTop', room: 'laundry', at: [664,546,803,621], face: 'up' },
    { type: 'basket', room: 'laundry', at: [667,446,706,484], face: 'down' },
    /* --- שירותי אורחים --- */
    { type: 'basin', room: 'wc', at: [814,456,838,499], face: 'right' },
    { type: 'toilet', room: 'wc', at: [853,543,890,600], face: 'up' },

    /* --- מרפסת --- */
    { type: 'fan', room: 'balcony', at: [1382,-180,1452,-110], walk: true },
    { type: 'loungeSet', room: 'balcony', at: [1120,-196,1300,-118], face: 'down' },
    { type: 'planter', room: 'balcony', at: [1074,-205,1106,-125], face: 'down', seed: 4 },
    { type: 'planter', room: 'balcony', at: [1690,-215,1762,-183], face: 'down', seed: 9 },
    { type: 'bistro', room: 'balcony', at: [1550,-200,1680,-130], face: 'down' },
    /* --- מסתור --- */
    { type: 'boiler', room: 'niche', at: [16,358,64,406], face: 'right' }
  ]
};
