
/* WORLD ADVENTURE - country/POI/question data */

const WORLD_ADVENTURE_COUNTRIES = {
  Japan: {
    name: "יפן",
    flag: "🇯🇵",
    capital: "טוקיו",
    population: "125,700,000",
    currency: "יין יפני (¥)",
    continent: "אסיה",
    timezoneOffset: 9,
    climateNote: "טמפרטורי, קיץ רטוב",
    lat: 36.2048, lng: 138.2529,
    area: "377,975 km²",
    sceneTheme: { sky: 0x8fd1ff, ground: 0x3a5f3a, fog: 0xbfe3ff },
    pois: [
      {
        id: "tokyoTower", name: "מגדל טוקיו", icon: "🗼",
        position: { x: -6, z: -4 }, modelType: "tower",
        question: {
          text: "מה שם בירת יפן?",
          choices: ["טוקיו", "אוסקה", "קיוטו", "נגויה"],
          correctIndex: 0
        }
      },
      {
        id: "mountFuji", name: "הר פוג'י", icon: "🗻",
        position: { x: 8, z: -6 }, modelType: "mountain",
        question: {
          text: "מה ההר הגבוה ביותר ביפן?",
          choices: ["הר פוג'י", "הר אסו", "הר טטה", "הר האקו"],
          correctIndex: 0
        }
      },
      {
        id: "shinkansen", name: "שינקנסן", icon: "🚄",
        position: { x: 2, z: 5 }, modelType: "train",
        question: {
          text: "מה שם הרכבת הקליע היפנית?",
          choices: ["שינקנסן", "מגלב וואן", "בוליט ריל", "נוזומי אקספרס"],
          correctIndex: 0
        }
      },
      {
        id: "tsukiji", name: "שוק צוקיג'י", icon: "🐟",
        position: { x: -4, z: 6 }, modelType: "market",
        question: {
          text: "בשוק צוקיג'י ההיסטורי מסחרים בעיקר ב?",
          choices: ["דגים/פירות ים", "משי", "אורז", "קרמיקה"],
          correctIndex: 0
        }
      },
      {
        id: "toriiGate", name: "שער טוריי קיוטו", icon: "⛩️",
        position: { x: 6, z: 2 }, modelType: "torii",
        question: {
          text: "מה קוראים לשערים האדומים בשרינים שינטואים?",
          choices: ["טוריי", "פגודה", "סטופה", "מחראב"],
          correctIndex: 0
        }
      }
    ]
  },

  France: {
    name: "צרפת",
    flag: "🇫🇷",
    capital: "פריז",
    population: "67,750,000",
    currency: "יורו (€)",
    continent: "אירופה",
    timezoneOffset: 1,
    climateNote: "טמפרטורי, חורף קר",
    lat: 46.2276, lng: 2.2137,
    area: "643,801 km²",
    sceneTheme: { sky: 0xa9c9e8, ground: 0x4d6b3a, fog: 0xcfe0f0 },
    pois: [
      {
        id: "eiffelTower", name: "מגדל אייפל", icon: "🗼",
        position: { x: -6, z: -4 }, modelType: "tower",
        question: {
          text: "בעיר איזה נבנה מגדל אייפל?",
          choices: ["פריז", "ליון", "מרסיליה", "ניס"],
          correctIndex: 0
        }
      },
      {
        id: "louvre", name: "מוזיאון הלוברה", icon: "🖼️",
        position: { x: 8, z: -6 }, modelType: "market",
        question: {
          text: "מוזיאון חשוב בפריז מכיל משהו מפורסם?",
          choices: ["מונה ליזה", "הפקידה", "המצודה הקוקה", "ברנישיקי"],
          correctIndex: 0
        }
      },
      {
        id: "montBlanc", name: "מון בלן", icon: "⛰️",
        position: { x: 2, z: 5 }, modelType: "mountain",
        question: {
          text: "מה ההר הגבוה ביותר באלפים?",
          choices: ["מון בלן", "מון רוזה", "דום דס מיס", "בריסטלהורן"],
          correctIndex: 0
        }
      },
      {
        id: "versailles", name: "ארמון ורסיי", icon: "🏰",
        position: { x: -4, z: 6 }, modelType: "market",
        question: {
          text: "הארמון המפורסם בפריז הוא ארמון?",
          choices: ["ורסיי", "המלוקיה", "טואיליריס", "רמבויה"],
          correctIndex: 0
        }
      },
      {
        id: "notredame", name: "נוטר דם", icon: "⛪",
        position: { x: 6, z: 2 }, modelType: "market",
        question: {
          text: "כנסיית נוטר דם נמצאת איפה?",
          choices: ["פריז", "ליון", "רימס", "שרטר"],
          correctIndex: 0
        }
      }
    ]
  },

  Egypt: {
    name: "מצרים",
    flag: "🇪🇬",
    capital: "קהיר",
    population: "104,124,440",
    currency: "לירה מצרית (LE)",
    continent: "אפריקה",
    timezoneOffset: 2,
    climateNote: "חם וקר, מדבר",
    lat: 26.8206, lng: 30.8025,
    area: "1,002,000 km²",
    sceneTheme: { sky: 0xfdb813, ground: 0xd4a574, fog: 0xfce0b3 },
    pois: [
      {
        id: "pyramid", name: "הפירמידה הגדולה", icon: "🔺",
        position: { x: -6, z: -4 }, modelType: "pyramid",
        question: {
          text: "הפירמידה הגדולה נמצאת ב?",
          choices: ["גיזה", "אבוסימבל", "קרנק", "לוקסור"],
          correctIndex: 0
        }
      },
      {
        id: "sphinx", name: "הספינקס", icon: "🦁",
        position: { x: 8, z: -6 }, modelType: "market",
        question: {
          text: "הספינקס הוא פסל חצי?",
          choices: ["אדם וחצי אריה", "אדם וחצי עקב", "אדם וחצי דרקון", "אדם וחצי ציפור"],
          correctIndex: 0
        }
      },
      {
        id: "nile", name: "נהר הנילוס", icon: "🌊",
        position: { x: 2, z: 5 }, modelType: "river",
        question: {
          text: "מה הנהר הארוך בעולם?",
          choices: ["נילוס", "אמזונה", "יאנגצה", "מיסיסיפי"],
          correctIndex: 0
        }
      },
      {
        id: "karnak", name: "מקדש קרנק", icon: "🏛️",
        position: { x: -4, z: 6 }, modelType: "market",
        question: {
          text: "מקדש קרנק נמצא ב?",
          choices: ["לוקסור", "קהיר", "אסואן", "אלכסנדרייה"],
          correctIndex: 0
        }
      },
      {
        id: "abuSimbel", name: "אבו סימבל", icon: "🗿",
        position: { x: 6, z: 2 }, modelType: "market",
        question: {
          text: "אבו סימבל הוא אתר עתיק של?",
          choices: ["פרעון", "בישוף", "מלך", "צר"],
          correctIndex: 0
        }
      }
    ]
  }
};

const WORLD_ADVENTURE_ORDER = ["Japan", "France", "Egypt"];
