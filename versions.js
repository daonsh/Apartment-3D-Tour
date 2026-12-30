/* ============================================================================
   versions.js – גרסאות עיצוב. עוברים ביניהן בכפתורים שבצד או במקש V.
   ============================================================================
   כל אזור (area) הוא חלק בדירה שיש לו כמה גרסאות. לכל גרסה:
     name       השם על הכפתור
     items      הרהיטים של האזור בגרסה הזו (אותו פורמט כמו ב-src/plan.js, מידות בס"מ)
     materials  צבעים ומרקמים שונים מ-config.js, רק בגרסה הזו. כותבים רק מה שמשתנה
     spawns     (לא חובה) נקודות כניסה אחרות לכפתורי החדרים
     zones      (לא חובה) שמות של חלקי החדר, לכותרת שלמעלה

   גרסה נוספת לסלון: מעתיקים בלוק { id, name, items, materials } ונותנים id חדש.
   גרסאות לחדר אחר: מעבירים את הרהיטים שלו מ-src/plan.js לאזור חדש ברשימה, למשל
     { id: 'master', name: 'חדר הורים', rooms: ['master'], options: [ ... ] }
   ========================================================================== */
window.APT = window.APT || {};

APT.versions = [
  { id: 'living', name: 'סלון', rooms: ['open'], options: [

    /* ===== גרסה 1 ===== */
    { id: '1', name: 'לפי התוכנית', materials: {},
      items: [
          /* --- סלון --- */
          { type: 'tv', room: 'open', at: [1115,100,1121,226], face: 'right', y: 95 },
          { type: 'tvConsole', room: 'open', at: [1115,75,1150,250], face: 'right' },
          { type: 'sofaL', room: 'open', at: [1240,27,1436,266], face: 'down' },
          { type: 'rug', room: 'open', at: [1160,60,1400,300], mat: 'rug', walk: true },
          { type: 'coffeeTable', room: 'open', at: [1232,150,1300,246], face: 'down' },
          { type: 'floorLamp', room: 'open', at: [1192,16,1224,48], face: 'down' },
          { type: 'plant', room: 'open', at: [1119,20,1165,66], face: 'down', h: 175 },
          { type: 'piano', room: 'open', at: [1162,480,1307,542], face: 'up' },
          { type: 'pianoBench', room: 'open', at: [1200,428,1268,462], face: 'up' },
          { type: 'art', room: 'open', at: [1180,541,1290,543], face: 'up', y: 142, h: 82, seed: 3 },
          { type: 'art', room: 'open', at: [1400,541,1530,543], face: 'up', y: 112, h: 95, seed: 8 },
          { type: 'curtain', room: 'open', at: [1114,4,1166,14], face: 'down', h: 285 },
          /* --- פינת אוכל --- */
          { type: 'diningTable', room: 'open', at: [1385,371,1545,456], face: 'down' },
          { type: 'diningChair', room: 'open', at: [1391,326,1441,378], face: 'down' },
          { type: 'diningChair', room: 'open', at: [1440,326,1490,378], face: 'down' },
          { type: 'diningChair', room: 'open', at: [1489,326,1539,378], face: 'down' },
          { type: 'diningChair', room: 'open', at: [1391,449,1441,501], face: 'up' },
          { type: 'diningChair', room: 'open', at: [1440,449,1490,501], face: 'up' },
          { type: 'diningChair', room: 'open', at: [1489,449,1539,501], face: 'up' },
          { type: 'pendant', room: 'open', at: [1398,391,1442,435], y: 165, style: 'dome', walk: true },
          { type: 'pendant', room: 'open', at: [1488,391,1532,435], y: 165, style: 'dome', walk: true },
          { type: 'stool', room: 'open', at: [1460,38,1502,80], face: 'right', walk: true },
          { type: 'stool', room: 'open', at: [1460,96,1502,138], face: 'right', walk: true },
          { type: 'stool', room: 'open', at: [1460,151,1502,193], face: 'right', walk: true },
          { type: 'stool', room: 'open', at: [1460,207,1502,249], face: 'right', walk: true },
          { type: 'pendant', room: 'open', at: [1541,70,1561,90], y: 170, style: 'globe', walk: true },
          { type: 'pendant', room: 'open', at: [1541,149,1561,169], y: 170, style: 'globe', walk: true },
          { type: 'pendant', room: 'open', at: [1541,228,1561,248], y: 170, style: 'globe', walk: true },
          /* --- מטבח --- */
          { type: 'island', room: 'open', at: [1506,29,1595,288], face: 'right' },
          { type: 'tallOven', room: 'open', at: [1705,28,1773,90], face: 'left' },
          { type: 'kitchenCounter', room: 'open', at: [1705,90,1773,298], face: 'left' },
          { type: 'blind', room: 'open', at: [1768,92,1773,288], face: 'left', y: 206, h: 44 },
          { type: 'fridge', room: 'open', at: [1705,298,1773,421], face: 'left' },
          { type: 'tallCabinet', room: 'open', at: [1705,421,1773,543], face: 'left' }
      ] },

    /* ===== גרסה 2: מרווח =====
       ספה ישרה על רגליים במקום ספת ר, והמעבר למרפסת פתוח לכל רוחבו.
       שולחן האוכל צמוד לספסל בקיר, כך שמרכז החדר פנוי. מראה גדולה מול החלון, גוונים בהירים. */
    { id: '2', name: 'מרווח',
      zones: [{ name: 'פינת אוכל', at: [1400,370,1660,543] }],
      materials: {
        accentLiving: { color: '#d9bf9b', color2: '#c4a57c', color3: '#7d6345' },
        kitchenTall: { color: '#ebe7de' }, kitchenFront: { color: '#8ea6a4' }, islandBody: { color: '#8ea6a4' }, blind: { color: '#d9cfbf' },
        sofaPillow: { color: '#a5b3ab', color2: '#93a299' }, chairFabric: { color: '#e4dccd', color2: '#d3c9b7' },
        rug: { color: '#e6e0d5', color2: '#d0c8ba' }, stoneTop: { color: '#e9e4da', color2: '#d9d2c5' }
      },
      items: [
        /* --- ישיבה --- */
        { type: 'tv', room: 'open', at: [1115,99,1121,245], face: 'right', y: 92 },
        { type: 'tvConsole', room: 'open', at: [1115,62,1143,282], face: 'right', mat: 'oak' },
        { type: 'sofaSlim', room: 'open', at: [1310,60,1402,284], face: 'left' },
        { type: 'rug', room: 'open', at: [1138,42,1424,302], mat: 'rug', walk: true },
        { type: 'coffeeRound', room: 'open', at: [1190,124,1262,218], face: 'down' },
        { type: 'armchair', room: 'open', at: [1176,18,1246,90], face: 28 },
        { type: 'plant', room: 'open', at: [1118,18,1164,64], face: 'down', h: 190 },
        { type: 'curtain', room: 'open', at: [1114,4,1150,14], face: 'down', h: 288 },
        /* --- פסנתר: השרפרף נכנס מתחת לקלידים --- */
        { type: 'piano', room: 'open', at: [1162,480,1307,542], face: 'up' },
        { type: 'pianoBench', room: 'open', at: [1202,466,1268,500], face: 'up' },
        { type: 'art', room: 'open', at: [1180,541,1290,543], face: 'up', y: 142, h: 82, seed: 3 },
        /* --- פינת אוכל לאורך הקיר --- */
        { type: 'diningTable', room: 'open', at: [1445,438,1605,518], face: 'down', mat: 'oak' },
        { type: 'bench', room: 'open', at: [1463,501,1587,541], face: 'up' },
        { type: 'diningChair', room: 'open', at: [1450,394,1500,446], face: 'down', mat: 'oak' },
        { type: 'diningChair', room: 'open', at: [1500,394,1550,446], face: 'down', mat: 'oak' },
        { type: 'diningChair', room: 'open', at: [1550,394,1600,446], face: 'down', mat: 'oak' },
        { type: 'mirrorWall', room: 'open', at: [1435,541,1615,543], face: 'up', y: 98, h: 120 },
        { type: 'pendant', room: 'open', at: [1460,473,1590,477], y: 172, style: 'line', walk: true },
        /* --- בר: שרפרפים בלי משענת שנכנסים מתחת לאי --- */
        { type: 'stoolSlim', room: 'open', at: [1493,60,1529,96], face: 'right', walk: true },
        { type: 'stoolSlim', room: 'open', at: [1493,140,1529,176], face: 'right', walk: true },
        { type: 'stoolSlim', room: 'open', at: [1493,220,1529,256], face: 'right', walk: true },
        { type: 'pendant', room: 'open', at: [1549,78,1553,238], y: 182, face: 'right', style: 'line', walk: true },
        /* --- מטבח --- */
        { type: 'island', room: 'open', at: [1506,29,1595,288], face: 'right' },
        { type: 'tallOven', room: 'open', at: [1705,28,1773,90], face: 'left' },
        { type: 'kitchenCounter', room: 'open', at: [1705,90,1773,298], face: 'left' },
        { type: 'blind', room: 'open', at: [1768,92,1773,288], face: 'left', y: 206, h: 44 },
        { type: 'fridge', room: 'open', at: [1705,298,1773,421], face: 'left' },
        { type: 'tallCabinet', room: 'open', at: [1705,421,1773,543], face: 'left' }
      ] },

    /* ===== גרסה 3: מרכז פתוח =====
       הכול עובר להיקף ומרכז החדר נשאר ריק. הספה גבה לקיר ופונה לנוף, המטבח עובר לקיר האחורי בלי אי,
       ושולחן האוכל יושב ליד החלון עם ספסל קבוע. הפסנתר עובר לקיר השמאלי והטלוויזיה עומדת על רגליים. */
    { id: '3', name: 'מרכז פתוח',
      spawns: { 'סלון': [1135,385,-66,-5], 'מטבח': [1510,312,-165,-8] },
      zones: [{ name: 'מטבח', at: [1440,300,1773,543] }, { name: 'פינת אוכל', at: [1580,0,1773,300] }, { name: 'סלון', at: [1112,0,1773,543] }],
      materials: {
        accentLiving: { pattern: 'concrete', color: '#efe9de', color2: '#e8e0d3', size: [2.4, 2.4], n: [1, 1], rough: 0.92, bump: 0.05 },
        kitchenTall: { color: '#f0ece4' }, kitchenFront: { color: '#a5bab6' }, blind: { color: '#e4dccf' },
        sofaPillow: { color: '#c79a80', color2: '#b88a70' }, chairFabric: { color: '#e4dccd', color2: '#d3c9b7' },
        rug: { color: '#ebe6dc', color2: '#d8d0c3' }, stoneTop: { color: '#e9e4da', color2: '#d9d2c5' }
      },
      items: [
        /* --- ישיבה: הספה פונה לנוף, והמראה שמעליה מכפילה אותו --- */
        { type: 'sofaSlim', room: 'open', at: [1165,450,1400,543], face: 'up' },
        { type: 'mirrorWall', room: 'open', at: [1175,541,1390,543], face: 'up', y: 106, h: 140 },
        { type: 'rug', room: 'open', at: [1160,212,1450,446], mat: 'rug', walk: true },
        { type: 'coffeeRound', room: 'open', at: [1236,322,1330,394], face: 'right' },
        { type: 'tvStand', room: 'open', at: [1122,38,1262,86], face: 15 },
        { type: 'curtain', room: 'open', at: [1114,3,1272,13], face: 'down', h: 288, mat: 'sheer' },
        { type: 'armchair', room: 'open', at: [1326,26,1396,96], face: -20 },
        { type: 'floorLamp', room: 'open', at: [1132,502,1160,530], face: 'up' },
        { type: 'pendant', room: 'open', at: [1200,268,1560,271], y: 285, style: 'track', walk: true },
        /* --- פסנתר --- */
        { type: 'piano', room: 'open', at: [1112,167,1174,312], face: 'right' },
        { type: 'pianoBench', room: 'open', at: [1154,206,1188,272], face: 'right' },
        { type: 'art', room: 'open', at: [1112,185,1114,295], face: 'right', y: 142, h: 82, seed: 3 },
        /* --- פינת אוכל ליד החלון --- */
        { type: 'bench', room: 'open', at: [1727,62,1773,282], face: 'left' },
        { type: 'diningTable', room: 'open', at: [1645,72,1735,272], face: 'left', mat: 'oak' },
        { type: 'diningChair', room: 'open', at: [1598,86,1650,136], face: 'right', mat: 'oak' },
        { type: 'diningChair', room: 'open', at: [1598,147,1650,197], face: 'right', mat: 'oak' },
        { type: 'diningChair', room: 'open', at: [1598,208,1650,258], face: 'right', mat: 'oak' },
        { type: 'pendant', room: 'open', at: [1688,92,1692,252], y: 168, face: 'right', style: 'line', walk: true },
        { type: 'plant', room: 'open', at: [1722,10,1768,56], face: 'down', h: 185 },
        /* --- מטבח: קו אחד על הקיר האחורי, ותנור ומקרר בפינה --- */
        { type: 'kitchenLine', room: 'open', at: [1440,481,1773,543], face: 'up', corner: 68 },
        { type: 'slatPanel', room: 'open', at: [1428,481,1438,543], face: 'down', h: 288 },
        { type: 'tallOven', room: 'open', at: [1705,298,1773,360], face: 'left' },
        { type: 'fridge', room: 'open', at: [1705,360,1773,481], face: 'left' },
        { type: 'blind', room: 'open', at: [1768,92,1773,288], face: 'left', y: 218, h: 32 }
      ] },

    /* ===== גרסה 4: פתוח ומאוזן =====
       המטבח בקו ישר אחד על קיר החלון, בלי פינה מתה ובלי אי, והכיור נשאר מתחת לחלון.
       הטלוויזיה על הקיר השמאלי, כשהאור בא מהצד. בין הספה למטבח נשאר שטח פתוח של כ-2.4 מטר. בלי פסנתר. */
    { id: '4', name: 'פתוח ומאוזן',
      spawns: { 'סלון': [1140,385,-68,-6], 'מטבח': [1490,335,-66,-6] },
      zones: [{ name: 'פינת אוכל', at: [1390,380,1640,543] }, { name: 'מטבח', at: [1475,0,1773,543] }, { name: 'סלון', at: [1112,0,1773,543] }],
      materials: {
        accentLiving: { color: '#dcc4a2', color2: '#c9ac85', color3: '#8a6f4e' },
        kitchenTall: { color: '#efebe3' }, kitchenFront: { color: '#93aeab' }, blind: { color: '#e4dccf' },
        sofaPillow: { color: '#9fb2ab', color2: '#8da199' }, chairFabric: { color: '#e4dccd', color2: '#d3c9b7' },
        rug: { color: '#e9e4d9', color2: '#d5cdbf' }, stoneTop: { color: '#e9e4da', color2: '#d9d2c5' }
      },
      items: [
        /* --- ישיבה --- */
        { type: 'tv', room: 'open', at: [1115,95,1121,250], face: 'right', y: 90 },
        { type: 'tvConsole', room: 'open', at: [1115,42,1143,304], face: 'right', mat: 'oak' },
        { type: 'sofaSlim', room: 'open', at: [1372,54,1465,296], face: 'left' },
        { type: 'rug', room: 'open', at: [1140,34,1442,314], mat: 'rug', walk: true },
        { type: 'coffeeRound', room: 'open', at: [1220,126,1292,220], face: 'down' },
        { type: 'armchair', room: 'open', at: [1176,18,1246,90], face: 28 },
        { type: 'plant', room: 'open', at: [1118,18,1164,64], face: 'down', h: 190 },
        { type: 'floorLamp', room: 'open', at: [1376,18,1404,46], face: 'down' },
        { type: 'curtain', room: 'open', at: [1114,4,1150,14], face: 'down', h: 288 },
        /* --- הקיר האחורי: מזנון צר ומראה שמחזירה את הנוף --- */
        { type: 'sideboard', room: 'open', at: [1178,509,1352,543], face: 'up' },
        { type: 'mirrorWall', room: 'open', at: [1178,541,1352,543], face: 'up', y: 98, h: 135 },
        /* --- פינת אוכל לאורך הקיר --- */
        { type: 'diningTable', room: 'open', at: [1420,438,1600,520], face: 'down', mat: 'oak' },
        { type: 'bench', room: 'open', at: [1440,501,1580,541], face: 'up' },
        { type: 'diningChair', room: 'open', at: [1430,393,1480,445], face: 'down', mat: 'oak' },
        { type: 'diningChair', room: 'open', at: [1485,393,1535,445], face: 'down', mat: 'oak' },
        { type: 'diningChair', room: 'open', at: [1540,393,1590,445], face: 'down', mat: 'oak' },
        { type: 'art', room: 'open', at: [1455,541,1565,543], face: 'up', y: 122, h: 82, seed: 8 },
        { type: 'pendant', room: 'open', at: [1445,477,1575,481], y: 172, style: 'line', walk: true },
        /* --- מטבח בקו ישר: כיריים, כיור מתחת לחלון, תנור, מקרר ומזווה --- */
        { type: 'kitchenCounter', room: 'open', at: [1705,28,1773,298], face: 'left', hob: true },
        { type: 'tallOven', room: 'open', at: [1705,298,1773,360], face: 'left' },
        { type: 'fridge', room: 'open', at: [1705,360,1773,451], face: 'left' },
        { type: 'tallCabinet', room: 'open', at: [1705,451,1773,543], face: 'left' },
        { type: 'blind', room: 'open', at: [1768,92,1773,288], face: 'left', y: 218, h: 32 },
        { type: 'pendant', room: 'open', at: [1583,60,1586,420], y: 285, face: 'right', style: 'track', walk: true }
      ] },

    /* ===== גרסה 5: המטבח הנעלם =====
       כל הקיר האחורי הוא קיר עץ מצולע אחד. מאחורי דלתות שגולשות לתוכו מסתתר המטבח (מקש K פותח וסוגר).
       החדר כולו בקווים עגולים: ספה בקשת, קיר שמש לטלוויזיה, כיסא תלוי, ושולחן אבן שעץ זית צומח מתוכו. */
    { id: '5', name: 'המטבח הנעלם', toggle: ['פתיחת המטבח', 'העלמת המטבח'],
      spawns: { 'סלון': [1135,395,-62,-6], 'מטבח': [1505,345,180,-7] },
      zones: [{ name: 'מטבח', at: [1360,335,1773,543] }, { name: 'פינת אוכל', at: [1510,0,1773,335] }, { name: 'סלון', at: [1112,0,1773,543] }],
      materials: {
        accentLiving: { pattern: 'concrete', color: '#cdb595', color2: '#c2a884', size: [2.4, 2.4], n: [1, 1], rough: 0.95, bump: 0.12 },
        kitchenFront: { color: '#6d8f8c' }, sofaPillow: { color: '#b87858', color2: '#a5684a' }, chairFabric: { color: '#dccbb3', color2: '#c9b699' },
        rug: { color: '#ece5d8', color2: '#d9cfbe' }, stoneTop: { color: '#e0d5c4', color2: '#cbbda8' }
      },
      items: [
        /* --- הקיר האחורי: מטבח נעלם. niche = תחילת וסוף הגומחה בס"מ, מהצד של החלון --- */
        { type: 'hiddenKitchen', room: 'open', at: [1200,475,1773,543], face: 'up', niche: [113, 393] },
        /* --- סלון עגול --- */
        { type: 'sunWall', room: 'open', at: [1113,38,1145,306], face: 'right' },
        { type: 'rugRound', room: 'open', at: [1148,32,1428,312], walk: true },
        { type: 'sofaArc', room: 'open', at: [1302,29,1432,315], face: 'left' },
        { type: 'pebbles', room: 'open', at: [1212,112,1296,232], face: 'left' },
        { type: 'swingPod', room: 'open', at: [1172,10,1268,106], face: 40 },
        { type: 'halo', room: 'open', at: [1195,82,1375,262], y: 262, n: 8, power: 6, walk: true },
        /* --- אוכל: שולחן עם עץ, ספסל לאורך החלון --- */
        { type: 'treeTable', room: 'open', at: [1604,86,1700,358], face: 'left' },
        { type: 'windowSeat', room: 'open', at: [1721,6,1773,400], face: 'left' },
        { type: 'tubChair', room: 'open', at: [1545,122,1601,178], face: 'right' },
        { type: 'tubChair', room: 'open', at: [1545,194,1601,250], face: 'right' },
        { type: 'tubChair', room: 'open', at: [1545,266,1601,322], face: 'right' },
        { type: 'halo', room: 'open', at: [1614,226,1690,302], y: 178, n: 4, power: 2.6, walk: true }
      ] },

    /* ===== גרסה 6: מטבח בקפסולה =====
       המטבח בחדר משלו לאורך קיר החלון, מאחורי קיר מפוסל: פתח קשת, חלון עגול להגשה, ופינה מעוגלת מלבני זכוכית
       שמעבירה אור. בפנים הכול בצבע עמוק אחד, ובחוץ סלון בהיר עם מרכז ריק, צוהר שמיים ומראה בצורת קשת. */
    { id: '6', name: 'מטבח בקפסולה',
      spawns: { 'סלון': [1135,400,-58,-5], 'מטבח': [1606,385,-33,-9] },
      zones: [{ name: 'מטבח', at: [1545,82,1773,543] }, { name: 'פינת אוכל', at: [1290,330,1545,543] }, { name: 'סלון', at: [1112,0,1773,543] }],
      materials: {
        accentLiving: { pattern: 'concrete', color: '#ece4d6', color2: '#e5dbca', size: [2.4, 2.4], n: [1, 1], rough: 0.95, bump: 0.12 },
        kitchenFront: { color: '#2f5f5c' }, kitchenTall: { color: '#2f5f5c' }, kitchenNiche: { color: '#3f716d', color2: '#a9c4bd', color3: '#24494a' },
        sofaPillow: { color: '#c99a4b', color2: '#b8893d' }, chairFabric: { color: '#d9b26a', color2: '#c99f54' },
        rug: { color: '#efe9dd', color2: '#ddd4c4' }, stoneTop: { color: '#e6ddce', color2: '#d3c7b4' }
      },
      items: [
        /* --- הקיר המפריד והמטבח שמאחוריו. nook = מרכז ורדיוס של פינת האוכל, למדף שבפינה --- */
        { type: 'podWall', room: 'open', at: [1539,76,1773,543], nook: [1412,416,126] },
        { type: 'galley', room: 'open', at: [1705,88,1773,353], face: 'left', sink: 102, hob: 235 },
        { type: 'fridge', room: 'open', at: [1705,353,1773,444], face: 'left' },
        { type: 'tallCabinet', room: 'open', at: [1705,444,1773,542], face: 'left' },
        { type: 'passCounter', room: 'open', at: [1551,400,1589,541], face: 'right' },
        { type: 'blind', room: 'open', at: [1768,92,1773,288], face: 'left', y: 218, h: 32 },
        { type: 'pendant', room: 'open', at: [1640,130,1643,500], y: 285, face: 'right', style: 'track', walk: true },
        /* --- סלון: הכול נמוך ובהיר, והמרכז ריק --- */
        { type: 'tv', room: 'open', at: [1115,107,1121,262], face: 'right', y: 88 },
        { type: 'tvConsole', room: 'open', at: [1115,56,1143,312], face: 'right', mat: 'oak' },
        { type: 'sofaLow', room: 'open', at: [1426,84,1532,286], face: 'left' }, // 84 ס"מ פנויים ליציאה למרפסת
        { type: 'armchair', room: 'open', at: [1186,16,1256,86], face: 35 },
        { type: 'rug', room: 'open', at: [1190,56,1450,308], mat: 'rug', walk: true },
        { type: 'pebbles', room: 'open', at: [1316,128,1400,242], face: 'left' },
        { type: 'skylight', room: 'open', at: [1200,86,1400,286], walk: true },
        { type: 'curtain', room: 'open', at: [1114,4,1150,14], face: 'down', h: 288 },
        { type: 'plant', room: 'open', at: [1722,14,1768,60], face: 'down', h: 205 },
        { type: 'plant', room: 'open', at: [1662,18,1704,60], face: 'right', h: 130, seed: 9 },
        /* --- פינת אוכל עגולה מתחת לחלון ההגשה --- */
        { type: 'arcBench', room: 'open', at: [1288,292,1536,540], face: -135 },
        { type: 'roundTable', room: 'open', at: [1356,360,1468,472] },
        { type: 'tubChair', room: 'open', at: [1303,404,1359,460], face: 80 },
        { type: 'tubChair', room: 'open', at: [1318,338,1374,394], face: 50 },
        { type: 'lantern', room: 'open', at: [1387,391,1437,441], y: 196, walk: true },
        { type: 'mirrorArch', room: 'open', at: [1134,541,1258,543], face: 'up', h: 240 }
      ] }
  ] }
];
