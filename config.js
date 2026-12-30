/* ============================================================================
   config.js  –  כאן משנים צבעים, מרקמים ואווירה. שומרים, ומרעננים את הדפדפן (F5).
   ============================================================================
   לכל משטח:
     label   השם שמופיע בחלון העיצוב
     pattern סוג המרקם (רשימה למטה)
     color   הצבע הראשי      color2 / color3  צבעים משניים (גידים, רובה, וריאציה)
     size    [רוחב, גובה] במטרים של חזרה אחת של המרקם – גדול יותר = דוגמה גדולה יותר
     rough   0 = מבריק כמו מראה, 1 = מט לגמרי
     metal   0 = רגיל, 1 = מתכת
     bump    עוצמת התבליט (0 = חלק)
     n       [כמות לרוחב, כמות לגובה] – מספר הלוחות / האריחים בחזרה אחת

   מרקמים אפשריים (pattern):
     plain        צבע חלק                 planks       פרקט לוחות
     herringbone  פרקט אדרה (פישבון)      wood         פורניר עץ
     tiles        אריחים                  bricks       אריחים בהנחת חצי (מטרו)
     marble       שיש                     terrazzo     טרצו
     concrete     בטון / טיח מוחלק        fabric       בד ארוג
     boucle       בוקלה / שטיח            leather      עור
     slats        פסי עץ אנכיים
     photo        אריח מתמונה (src/tiles.js)
   ========================================================================== */
window.APT = window.APT || {};

APT.config = {

  /* אווירה בפתיחה: 'day' יום | 'sunset' שקיעה | 'night' לילה  (במקלדת: T) */
  timeOfDay: 'day',

  /* איכות: 'high' | 'medium' | 'low' | 'auto' (מתאים את עצמו למחשב) */
  quality: 'auto',

  player: {
    eyeHeight: 1.62,   // גובה עיניים במטרים
    walkSpeed: 2.1,    // מהירות הליכה (מטר לשנייה)
    runSpeed: 3.8,     // מהירות עם Shift
    mouse: 0.0022,     // רגישות עכבר
    fov: 64            // רוחב שדה הראייה
  },

  /* משטחים שהוחלפו בעדכון האחרון: שינוי ישן שנשמר עליהם בדפדפן לא יסתיר את העיצוב החדש */
  revision: { id: 2, keys: ['accentLiving', 'kitchenFront', 'kitchenTall', 'islandBody', 'counter', 'sofa', 'chairFabric', 'rug', 'walnut', 'tileMaster'] },

  materials: {
    /* ---------- רצפות ---------- */
    parquet:      { group: 'רצפות', label: 'פרקט בכל הדירה', pattern: 'planks', color: '#c39a6b', color2: '#9c7248', color3: '#4a3220', size: [3.6, 2.16], n: [2, 12], rough: 0.42, bump: 0.5, res: 2048 },
    deck:         { group: 'רצפות', label: 'דק במבוק במרפסת', pattern: 'planks', color: '#6d4630', color2: '#4f3020', color3: '#1d120b', size: [3.7, 1.68], n: [2, 12], rough: 0.6, bump: 1.6, gap: 4 },

    /* ---------- אריחים 60×60 ----------
       האריחים נבנו מהתמונות שלכם (src/tiles.js). photo = שם האריח: 'azure' או 'nero', color = גוון ממוצע, grout = רובה.
       size = שני אריחים (1.2 מטר), n = [2, 2]. לאריח בגודל אחר: size [1.8, 1.8] ייתן 90×90. */
    tileHall:     { group: 'אריחים 60×60', label: 'Azure – רחצה, שירותים וכביסה', pattern: 'photo', photo: 'azure', color: '#a5abab', grout: '#777b7b', size: [1.2, 1.2], n: [2, 2], rough: 0.45, bump: 0.5, res: 2048 },
    tileMaster:   { group: 'אריחים 60×60', label: 'Nero Ombrato – סוויטת הורים', pattern: 'photo', photo: 'nero', color: '#5a5859', grout: '#1f1e1f', size: [1.2, 1.2], n: [2, 2], rough: 0.48, bump: 0.5, res: 2048 },

    /* ---------- קירות ---------- */
    wall:         { group: 'קירות', label: 'קירות – צבע כללי', pattern: 'concrete', color: '#f1ede6', color2: '#ece7df', size: [2.4, 2.4], rough: 0.92, bump: 0.05 },
    ceiling:      { group: 'קירות', label: 'תקרה', pattern: 'plain', color: '#f7f5f1', rough: 0.95 },
    trim:         { group: 'קירות', label: 'פנלים ומשקופים', pattern: 'plain', color: '#f4f1ec', rough: 0.55 },
    accentLiving: { group: 'קירות', label: 'קיר הטלוויזיה בסלון', pattern: 'slats', color: '#8a5f40', color2: '#6c472e', color3: '#22150d', size: [0.48, 0.96], n: [12, 1], rough: 0.55, bump: 1.4 },
    accentMaster: { group: 'קירות', label: 'קיר צבע – הורים', pattern: 'concrete', color: '#a9b0a2', color2: '#9da596', size: [2.4, 2.4], rough: 0.92, bump: 0.05 },
    accentOmer:   { group: 'קירות', label: 'קיר צבע – עומר', pattern: 'concrete', color: '#7d98ab', color2: '#738ea1', size: [2.4, 2.4], rough: 0.92, bump: 0.05 },
    accentGali:   { group: 'קירות', label: 'קיר צבע – גלי', pattern: 'concrete', color: '#dcb3a6', color2: '#d5aa9c', size: [2.4, 2.4], rough: 0.92, bump: 0.05 },
    accentStudy:  { group: 'קירות', label: 'קיר צבע – מזווה', pattern: 'concrete', color: '#c7bda9', color2: '#beb39e', size: [2.4, 2.4], rough: 0.92, bump: 0.05 },
    facade:       { group: 'קירות', label: 'חזית הבניין', pattern: 'concrete', color: '#e5e0d6', color2: '#d9d3c8', size: [2.4, 2.4], rough: 0.9, bump: 0.2 },

    /* ---------- מטבח ---------- */
    kitchenFront: { group: 'מטבח', label: 'חזיתות מטבח תחתונות', pattern: 'plain', color: '#769596', rough: 0.6 },
    kitchenTall:  { group: 'מטבח', label: 'ארונות מטבח גבוהים ומקרר', pattern: 'plain', color: '#769596', rough: 0.6 },
    kitchenWood:  { group: 'מטבח', label: 'קיר העץ שמסתיר את המטבח (גרסה 5)', pattern: 'slats', color: '#c9a276', color2: '#b0885c', color3: '#5d4227', size: [0.48, 0.96], n: [12, 1], rough: 0.6, bump: 0.9 },
    kitchenNiche: { group: 'מטבח', label: 'אבן בגומחת המטבח (גרסה 5)', pattern: 'marble', color: '#8ba7a3', color2: '#d3ddd8', color3: '#5f7f7b', size: [2.4, 1.6], rough: 0.25, bump: 0 },
    kitchenWall:  { group: 'מטבח', label: 'קירות המטבח הנפרד (גרסה 6)', pattern: 'concrete', color: '#2f5f5c', color2: '#2a5653', size: [2.4, 2.4], rough: 0.85, bump: 0.08 },
    islandBody:   { group: 'מטבח', label: 'גוף האי', pattern: 'plain', color: '#769596', rough: 0.6 },
    counter:      { group: 'מטבח', label: 'משטח עבודה', pattern: 'concrete', color: '#efede8', color2: '#e6e3dd', size: [1.6, 1.6], rough: 0.28, bump: 0 },
    steel:        { group: 'מטבח', label: 'נירוסטה', pattern: 'plain', color: '#b9bbbd', rough: 0.32, metal: 0.9 },

    /* ---------- ריהוט ---------- */
    oak:          { group: 'ריהוט', label: 'עץ בהיר (שולחנות, מדפים)', pattern: 'wood', color: '#c8a274', color2: '#a57f54', size: [2.4, 1.2], rough: 0.48, bump: 0.25 },
    walnut:       { group: 'ריהוט', label: 'עץ אגוז (פינת אוכל, כיסאות, מזנון)', pattern: 'wood', color: '#80532f', color2: '#5a371f', size: [2.4, 1.2], rough: 0.45, bump: 0.25 },
    stoneTop:     { group: 'ריהוט', label: 'שולחן סלון', pattern: 'concrete', color: '#cfc6b9', color2: '#b5aa9b', size: [1.2, 1.2], rough: 0.4, bump: 0.05 },
    blind:        { group: 'טקסטיל', label: 'תריס ונציאני במטבח', pattern: 'plain', color: '#b3a48f', rough: 0.6 },
    wardrobe:     { group: 'ריהוט', label: 'ארונות בגדים', pattern: 'plain', color: '#eae6de', rough: 0.5 },
    door:         { group: 'ריהוט', label: 'דלתות פנים', pattern: 'plain', color: '#f3f0ea', rough: 0.42 },
    frontDoor:    { group: 'ריהוט', label: 'דלת כניסה', pattern: 'wood', color: '#5a4030', color2: '#412c20', size: [1.2, 2.4], rough: 0.5, bump: 0.3 },
    piano:        { group: 'ריהוט', label: 'פסנתר', pattern: 'plain', color: '#0d0d0e', rough: 0.12 },
    metalBlack:   { group: 'ריהוט', label: 'מתכת שחורה / אלומיניום', pattern: 'plain', color: '#26272a', rough: 0.45, metal: 0.5 },
    brass:        { group: 'ריהוט', label: 'פליז (גופי תאורה, ידיות)', pattern: 'plain', color: '#b8935a', rough: 0.3, metal: 0.9 },

    /* ---------- טקסטיל ---------- */
    sofa:         { group: 'טקסטיל', label: 'ספה', pattern: 'fabric', color: '#f4f0e8', color2: '#e8e2d6', size: [0.3, 0.3], rough: 0.95, bump: 0.8 },
    sofaPillow:   { group: 'טקסטיל', label: 'כריות נוי וכיסוי בספה', pattern: 'fabric', color: '#b9ab99', color2: '#a39583', size: [0.3, 0.3], rough: 0.95, bump: 0.8 },
    cushionA:     { group: 'טקסטיל', label: 'כריות נוי א׳', pattern: 'fabric', color: '#b86f4b', color2: '#a3603f', size: [0.3, 0.3], rough: 0.95, bump: 0.8 },
    cushionB:     { group: 'טקסטיל', label: 'כריות נוי ב׳', pattern: 'boucle', color: '#5f7268', color2: '#4e6057', size: [0.4, 0.4], rough: 0.98, bump: 1 },
    chairFabric:  { group: 'טקסטיל', label: 'ריפוד כיסאות אוכל ובר', pattern: 'fabric', color: '#c9bdab', color2: '#b3a693', size: [0.3, 0.3], rough: 0.95, bump: 0.8 },
    deskChair:    { group: 'טקסטיל', label: 'כיסאות עבודה', pattern: 'fabric', color: '#6b7378', color2: '#5b6368', size: [0.3, 0.3], rough: 0.95, bump: 0.8 },
    rug:          { group: 'טקסטיל', label: 'שטיח סלון', pattern: 'boucle', color: '#cbc3b5', color2: '#aba292', size: [0.5, 0.5], rough: 1, bump: 1.4 },
    rugKids:      { group: 'טקסטיל', label: 'שטיחים בחדרים', pattern: 'boucle', color: '#cbbfae', color2: '#b3a693', size: [0.5, 0.5], rough: 1, bump: 1.4 },
    linen:        { group: 'טקסטיל', label: 'מצעים וכריות', pattern: 'fabric', color: '#f1eee8', color2: '#e6e2da', size: [0.4, 0.4], rough: 0.95, bump: 0.4 },
    bedMaster:    { group: 'טקסטיל', label: 'מיטת הורים – ריפוד', pattern: 'fabric', color: '#a79c8c', color2: '#938877', size: [0.3, 0.3], rough: 0.95, bump: 0.8 },
    throwMaster:  { group: 'טקסטיל', label: 'כיסוי מיטה – הורים', pattern: 'fabric', color: '#7e8a78', color2: '#6f7b69', size: [0.4, 0.4], rough: 0.96, bump: 0.8 },
    throwOmer:    { group: 'טקסטיל', label: 'כיסוי מיטה – עומר', pattern: 'fabric', color: '#3f5d78', color2: '#334e67', size: [0.4, 0.4], rough: 0.96, bump: 0.8 },
    throwGali:    { group: 'טקסטיל', label: 'כיסוי מיטה – גלי', pattern: 'fabric', color: '#d58f84', color2: '#c67e73', size: [0.4, 0.4], rough: 0.96, bump: 0.8 },
    sofaBed:      { group: 'טקסטיל', label: 'כורסה נפתחת במזווה', pattern: 'fabric', color: '#7f8d86', color2: '#6e7c75', size: [0.3, 0.3], rough: 0.95, bump: 0.8 },
    curtain:      { group: 'טקסטיל', label: 'וילונות', pattern: 'fabric', color: '#efe9de', color2: '#e4dccf', size: [0.4, 0.4], rough: 0.98, bump: 0.3 },
    towel:        { group: 'טקסטיל', label: 'מגבות', pattern: 'boucle', color: '#c9b8a2', color2: '#b8a68f', size: [0.3, 0.3], rough: 1, bump: 1 }
  }
};
