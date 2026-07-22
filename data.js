// רשימת השחקנים - הפועל תל אביב
// כל שחקן: מספר חולצה, שם מלא בעברית, ושתי תמונות שונות בתיקיית photos/
// חשוב: שמות קבצי התמונות הם לפי מספר החולצה + a/b, למשל photos/1-1.jpg ו-photos/1-2.jpg עבור שחקן מספר 1

const PLAYERS = [
  { number: 1,  name: "דור בנימיני",        photos: ["photos/1-1.jpg",  "photos/1-2.jpg"] },
  { number: 4,  name: "צ'יקו אלבס",         photos: ["photos/4-1.jpg",  "photos/4-2.jpg"] },
  { number: 5,  name: "פרנאן מאיימבו",       photos: ["photos/5-1.jpg",  "photos/5-2.jpg"] },
  { number: 6,  name: "אנדריאן קרייב",       photos: ["photos/6-1.jpg",  "photos/6-2.jpg"] },
  { number: 7,  name: "רוי קורין",          photos: ["photos/7-1.jpg",  "photos/7-2.jpg"] },
  { number: 8,  name: "יונתן פרבר",          photos: ["photos/8-1.jpg",  "photos/8-2.jpg"] },
  { number: 9,  name: "עמנואל בואטנג",       photos: ["photos/9-1.jpg",  "photos/9-2.jpg"] },
  { number: 10, name: "שאנדה סילבה",         photos: ["photos/10-1.jpg", "photos/10-2.jpg"] },
  { number: 11, name: "סתיו טוריאל",         photos: ["photos/11-1.jpg", "photos/11-2.jpg"] },
  { number: 14, name: "אל ים קנצפולסקי",     photos: ["photos/14-1.jpg", "photos/14-2.jpg"] },
  { number: 15, name: "רועי אלקוקין",        photos: ["photos/15-1.jpg", "photos/15-2.jpg"] },
  { number: 16, name: "דורון ליידנר",        photos: ["photos/16-1.jpg", "photos/16-2.jpg"] },
  { number: 18, name: "טל ארצ'ל",           photos: ["photos/18-1.jpg", "photos/18-2.jpg"] },
  { number: 19, name: "אנאס מחאמיד",         photos: ["photos/19-1.jpg", "photos/19-2.jpg"] },
  { number: 20, name: "אור ישראלוב",         photos: ["photos/20-1.jpg", "photos/20-2.jpg"] },
  { number: 21, name: "שחר פיבן",           photos: ["photos/21-1.jpg", "photos/21-2.jpg"] },
  { number: 22, name: "אסף צור",            photos: ["photos/22-1.jpg", "photos/22-2.jpg"] },
  { number: 23, name: "עמית למקין",          photos: ["photos/23-1.jpg", "photos/23-2.jpg"] },
  { number: 27, name: "מור בוסקילה",         photos: ["photos/27-1.jpg", "photos/27-2.jpg"] },
  { number: 44, name: "דניאל דאפה",          photos: ["photos/44-1.jpg", "photos/44-2.jpg"] },
  { number: 51, name: "עומרי אלטמן",         photos: ["photos/51-1.jpg", "photos/51-2.jpg"] },
  { number: 97, name: "מרקוס קוקו",          photos: ["photos/97-1.jpg", "photos/97-2.jpg"] },
  { number: 98, name: "לוקאס פלקאו",         photos: ["photos/98-1.jpg", "photos/98-2.jpg"] },
];
