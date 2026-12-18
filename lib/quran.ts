export type SurahInfo = {
  number: number;
  name: string;
  ar: string;
  meaning: string;
  verses: number;
};

export type QuranVerse = {
  numberInSurah: number;
  arabic: string;
  translation: string;
  audio: string | null;
};

export const SURAHS: SurahInfo[] = [
  { number: 1, name: "Al-Fatiha", ar: "الفاتحة", meaning: "The Opening", verses: 7 },
  { number: 2, name: "Al-Baqarah", ar: "البقرة", meaning: "The Cow", verses: 286 },
  { number: 3, name: "Ali Imran", ar: "آل عمران", meaning: "The Family of Imran", verses: 200 },
  { number: 4, name: "An-Nisa", ar: "النساء", meaning: "The Women", verses: 176 },
  { number: 5, name: "Al-Maida", ar: "المائدة", meaning: "The Table", verses: 120 },
  { number: 6, name: "Al-Anam", ar: "الأنعام", meaning: "The Cattle", verses: 165 },
  { number: 7, name: "Al-Araf", ar: "الأعراف", meaning: "The Heights", verses: 206 },
  { number: 8, name: "Al-Anfal", ar: "الأنفال", meaning: "The Spoils of War", verses: 75 },
  { number: 9, name: "At-Tawbah", ar: "التوبة", meaning: "The Repentance", verses: 129 },
  { number: 10, name: "Yunus", ar: "يونس", meaning: "Jonah", verses: 109 },
  { number: 11, name: "Hud", ar: "هود", meaning: "Hud", verses: 123 },
  { number: 12, name: "Yusuf", ar: "يوسف", meaning: "Joseph", verses: 111 },
  { number: 13, name: "Ar-Rad", ar: "الرعد", meaning: "The Thunder", verses: 43 },
  { number: 14, name: "Ibrahim", ar: "إبراهيم", meaning: "Abraham", verses: 52 },
  { number: 15, name: "Al-Hijr", ar: "الحجر", meaning: "The Rocky Tract", verses: 99 },
  { number: 16, name: "An-Nahl", ar: "النحل", meaning: "The Bees", verses: 128 },
  { number: 17, name: "Al-Isra", ar: "الإسراء", meaning: "The Night Journey", verses: 111 },
  { number: 18, name: "Al-Kahf", ar: "الكهف", meaning: "The Cave", verses: 110 },
  { number: 19, name: "Maryam", ar: "مريم", meaning: "Mary", verses: 98 },
  { number: 20, name: "Taha", ar: "طه", meaning: "Taha", verses: 135 },
  { number: 21, name: "Al-Anbiya", ar: "الأنبياء", meaning: "The Prophets", verses: 112 },
  { number: 22, name: "Al-Hajj", ar: "الحج", meaning: "The Pilgrimage", verses: 78 },
  { number: 23, name: "Al-Muminun", ar: "المؤمنون", meaning: "The Believers", verses: 118 },
  { number: 24, name: "An-Nur", ar: "النور", meaning: "The Light", verses: 64 },
  { number: 25, name: "Al-Furqan", ar: "الفرقان", meaning: "The Criterion", verses: 77 },
  { number: 26, name: "Ash-Shuara", ar: "الشعراء", meaning: "The Poets", verses: 227 },
  { number: 27, name: "An-Naml", ar: "النمل", meaning: "The Ants", verses: 93 },
  { number: 28, name: "Al-Qasas", ar: "القصص", meaning: "The Stories", verses: 88 },
  { number: 29, name: "Al-Ankabut", ar: "العنكبوت", meaning: "The Spider", verses: 69 },
  { number: 30, name: "Ar-Rum", ar: "الروم", meaning: "The Romans", verses: 60 },
  { number: 31, name: "Luqman", ar: "لقمان", meaning: "Luqman", verses: 34 },
  { number: 32, name: "As-Sajdah", ar: "السجدة", meaning: "The Prostration", verses: 30 },
  { number: 33, name: "Al-Ahzab", ar: "الأحزاب", meaning: "The Confederates", verses: 73 },
  { number: 34, name: "Saba", ar: "سبأ", meaning: "Sheba", verses: 54 },
  { number: 35, name: "Fatir", ar: "فاطر", meaning: "The Originator", verses: 45 },
  { number: 36, name: "Ya-Sin", ar: "يس", meaning: "Ya-Sin", verses: 83 },
  { number: 37, name: "As-Saffat", ar: "الصافات", meaning: "The Arrangers", verses: 182 },
  { number: 38, name: "Sad", ar: "ص", meaning: "Sad", verses: 88 },
  { number: 39, name: "Az-Zumar", ar: "الزمر", meaning: "The Troops", verses: 75 },
  { number: 40, name: "Ghafir", ar: "غافر", meaning: "The Forgiver", verses: 85 },
  { number: 41, name: "Fussilat", ar: "فصلت", meaning: "Explained in Detail", verses: 54 },
  { number: 42, name: "Ash-Shura", ar: "الشورى", meaning: "The Consultation", verses: 53 },
  { number: 43, name: "Az-Zukhruf", ar: "الزخرف", meaning: "The Ornaments", verses: 89 },
  { number: 44, name: "Ad-Dukhan", ar: "الدخان", meaning: "The Smoke", verses: 59 },
  { number: 45, name: "Al-Jathiyah", ar: "الجاثية", meaning: "The Crouching", verses: 37 },
  { number: 46, name: "Al-Ahqaf", ar: "الأحقاف", meaning: "The Dunes", verses: 35 },
  { number: 47, name: "Muhammad", ar: "محمد", meaning: "Muhammad", verses: 38 },
  { number: 48, name: "Al-Fath", ar: "الفتح", meaning: "The Victory", verses: 29 },
  { number: 49, name: "Al-Hujurat", ar: "الحجرات", meaning: "The Chambers", verses: 18 },
  { number: 50, name: "Qaf", ar: "ق", meaning: "Qaf", verses: 45 },
  { number: 51, name: "Adh-Dhariyat", ar: "الذاريات", meaning: "The Scatterers", verses: 60 },
  { number: 52, name: "At-Tur", ar: "الطور", meaning: "The Mount", verses: 49 },
  { number: 53, name: "An-Najm", ar: "النجم", meaning: "The Star", verses: 62 },
  { number: 54, name: "Al-Qamar", ar: "القمر", meaning: "The Moon", verses: 55 },
  { number: 55, name: "Ar-Rahman", ar: "الرحمن", meaning: "The Most Merciful", verses: 78 },
  { number: 56, name: "Al-Waqi", ar: "الواقعة", meaning: "The Inevitable", verses: 96 },
  { number: 57, name: "Al-Hadid", ar: "الحديد", meaning: "The Iron", verses: 29 },
  { number: 58, name: "Al-Mujadila", ar: "المجادلة", meaning: "The Pleading Woman", verses: 22 },
  { number: 59, name: "Al-Hashr", ar: "الحشر", meaning: "The Exile", verses: 24 },
  { number: 60, name: "Al-Mumtahina", ar: "الممتحنة", meaning: "The Woman to be Examined", verses: 13 },
  { number: 61, name: "As-Saff", ar: "الصف", meaning: "The Battle Array", verses: 14 },
  { number: 62, name: "Al-Jumua", ar: "الجمعة", meaning: "Friday", verses: 11 },
  { number: 63, name: "Al-Munafiqun", ar: "المنافقون", meaning: "The Hypocrites", verses: 11 },
  { number: 64, name: "At-Taghabun", ar: "التغابن", meaning: "The Mutual Loss", verses: 18 },
  { number: 65, name: "At-Talaq", ar: "الطلاق", meaning: "The Divorce", verses: 12 },
  { number: 66, name: "At-Tahrim", ar: "التحريم", meaning: "The Prohibition", verses: 12 },
  { number: 67, name: "Al-Mulk", ar: "الملك", meaning: "The Dominion", verses: 30 },
  { number: 68, name: "Al-Qalam", ar: "القلم", meaning: "The Pen", verses: 52 },
  { number: 69, name: "Al-Haqqah", ar: "الحاقة", meaning: "The Inevitable Reality", verses: 52 },
  { number: 70, name: "Al-Maarij", ar: "المعارج", meaning: "The Ascending Stairways", verses: 44 },
  { number: 71, name: "Nuh", ar: "نوح", meaning: "Noah", verses: 28 },
  { number: 72, name: "Al-Jinn", ar: "الجن", meaning: "The Jinn", verses: 28 },
  { number: 73, name: "Al-Muzzammil", ar: "المزمل", meaning: "The Enfolded One", verses: 20 },
  { number: 74, name: "Al-Muddaththir", ar: "المدثر", meaning: "The Cloaked One", verses: 56 },
  { number: 75, name: "Al-Qiyamah", ar: "القيامة", meaning: "The Resurrection", verses: 40 },
  { number: 76, name: "Al-Insan", ar: "الإنسان", meaning: "The Man", verses: 31 },
  { number: 77, name: "Al-Mursalat", ar: "المرسلات", meaning: "The Sent Forth", verses: 50 },
  { number: 78, name: "An-Naba", ar: "النبأ", meaning: "The News", verses: 40 },
  { number: 79, name: "An-Naziat", ar: "النازعات", meaning: "The Snatchers", verses: 46 },
  { number: 80, name: "Abasa", ar: "عبس", meaning: "He Frowned", verses: 42 },
  { number: 81, name: "At-Takwir", ar: "التكوير", meaning: "The Darkening", verses: 29 },
  { number: 82, name: "Al-Infitar", ar: "الانفطار", meaning: "The Cleaving", verses: 19 },
  { number: 83, name: "Al-Mutaffifin", ar: "المطففين", meaning: "The Cheaters", verses: 36 },
  { number: 84, name: "Al-Inshiqaq", ar: "الانشقاق", meaning: "The Splitting", verses: 25 },
  { number: 85, name: "Al-Buruj", ar: "البروج", meaning: "The Constellations", verses: 22 },
  { number: 86, name: "At-Tariq", ar: "الطارق", meaning: "The Night Comer", verses: 17 },
  { number: 87, name: "Al-Alaa", ar: "الأعلى", meaning: "The Most High", verses: 19 },
  { number: 88, name: "Al-Ghashiyah", ar: "الغاشية", meaning: "The Overwhelming", verses: 26 },
  { number: 89, name: "Al-Fajr", ar: "الفجر", meaning: "The Dawn", verses: 30 },
  { number: 90, name: "Al-Balad", ar: "البلد", meaning: "The City", verses: 20 },
  { number: 91, name: "Ash-Shams", ar: "الشمس", meaning: "The Sun", verses: 15 },
  { number: 92, name: "Al-Layl", ar: "الليل", meaning: "The Night", verses: 21 },
  { number: 93, name: "Ad-Duhaa", ar: "الضحى", meaning: "The Morning Light", verses: 11 },
  { number: 94, name: "Ash-Sharh", ar: "الشرح", meaning: "The Opening Up", verses: 8 },
  { number: 95, name: "At-Tin", ar: "التين", meaning: "The Fig", verses: 8 },
  { number: 96, name: "Al-Alaq", ar: "العلق", meaning: "The Clot", verses: 19 },
  { number: 97, name: "Al-Qadr", ar: "القدر", meaning: "The Power", verses: 5 },
  { number: 98, name: "Al-Bayyinah", ar: "البينة", meaning: "The Clear Proof", verses: 8 },
  { number: 99, name: "Az-Zalzalah", ar: "الزلزلة", meaning: "The Earthquake", verses: 8 },
  { number: 100, name: "Al-Adiyat", ar: "العاديات", meaning: "The Runners", verses: 11 },
  { number: 101, name: "Al-Qariah", ar: "القارعة", meaning: "The Calamity", verses: 11 },
  { number: 102, name: "At-Takathur", ar: "التكاثر", meaning: "The Rivalry", verses: 8 },
  { number: 103, name: "Al-Asr", ar: "العصر", meaning: "The Time", verses: 3 },
  { number: 104, name: "Al-Humazah", ar: "الهمزة", meaning: "The Slanderer", verses: 9 },
  { number: 105, name: "Al-Fil", ar: "الفيل", meaning: "The Elephant", verses: 5 },
  { number: 106, name: "Quraysh", ar: "قريش", meaning: "Quraysh", verses: 4 },
  { number: 107, name: "Al-Maun", ar: "الماعون", meaning: "The Small Kindnesses", verses: 7 },
  { number: 108, name: "Al-Kawthar", ar: "الكوثر", meaning: "The Abundance", verses: 3 },
  { number: 109, name: "Al-Kafirun", ar: "الكافرون", meaning: "The Disbelievers", verses: 6 },
  { number: 110, name: "An-Nasr", ar: "النصر", meaning: "The Help", verses: 3 },
  { number: 111, name: "Al-Masad", ar: "المسد", meaning: "The Palm Fiber", verses: 5 },
  { number: 112, name: "Al-Ikhlas", ar: "الإخلاص", meaning: "The Sincerity", verses: 4 },
  { number: 113, name: "Al-Falaq", ar: "الفلق", meaning: "The Daybreak", verses: 5 },
  { number: 114, name: "An-Nas", ar: "الناس", meaning: "The People", verses: 6 },
];

export const SURAH_BY_NUMBER: Record<number, SurahInfo> = Object.fromEntries(
  SURAHS.map((s) => [s.number, s]),
);

export const ARABIC_FONT = '"Noto Naskh Arabic", "Amiri", serif';

export function verseKey(surah: number, verse: number) {
  return `${surah}:${verse}`;
}

export function parseVerseKey(key: string) {
  const [surah, verse] = key.split(":").map(Number);
  return { surah, verse };
}
