import { qLang, qt } from "./i18n";
import { globalAyahNumber } from "./quran";

/**
 * Reciters of the AlQuran Cloud / Islamic Network audio CDN (the live list is
 * https://api.alquran.cloud/v1/edition/format/audio).
 *
 *  - "ayah":        Arabic recitation, one MP3 per ayah
 *                   https://cdn.islamic.network/quran/audio/{bitrate}/{id}/{ayahNumber}.mp3
 *                   (ayahNumber is 1–6236 across the whole Quran).
 *  - "translation": a translation read aloud, same one-MP3-per-ayah layout.
 *  - "surah":       one MP3 per surah, so no ayah-by-ayah features (ayah repeat,
 *                   ayah highlighting) while it plays
 *                   https://cdn.islamic.network/quran/audio-surah/{bitrate}/{id}/{surahNumber}.mp3
 *
 * `bitrates` is an ordered list of candidates. The player tries each in turn
 * if a file fails to load, so a wrong guess just costs one extra request.
 */
export type ReciterKind = "ayah" | "translation" | "surah";

export type Reciter = {
  id: string;
  /** English name (also the fallback for every language). */
  name: string;
  /** Arabic-script name, shown in the Arabic and Persian interface. */
  arName?: string;
  kind: ReciterKind;
  bitrates: number[];
};

type Row = readonly [id: string, name: string, arName: string];

const BITRATES_UNKNOWN = [128, 64, 192, 48, 32, 40];

const fromRows = (rows: readonly Row[], kind: ReciterKind): Reciter[] =>
  rows.map(([id, name, arName]) => ({ id, name, arName, kind, bitrates: BITRATES_UNKNOWN }));

/** Original reciters, with the bitrates known to exist for each. */
const CORE: Reciter[] = [
  { id: "ar.alafasy", name: "Mishary Alafasy", arName: "مشاري العفاسي", kind: "ayah", bitrates: [128, 64] },
  { id: "ar.abdulbasitmurattal", name: "Abdul Basit (Murattal)", arName: "عبد الباسط عبد الصمد (مرتل)", kind: "ayah", bitrates: [192, 64, 128] },
  { id: "ar.abdurrahmaansudais", name: "Abdurrahmaan As-Sudais", arName: "عبدالرحمن السديس", kind: "ayah", bitrates: [192, 128, 64] },
  { id: "ar.husary", name: "Mahmoud Khalil Al-Husary", arName: "محمود خليل الحصري", kind: "ayah", bitrates: [128, 64] },
  { id: "ar.minshawi", name: "Mohamed Siddiq Al-Minshawi", arName: "محمد صديق المنشاوي", kind: "ayah", bitrates: [128, 64] },
  { id: "ar.mahermuaiqly", name: "Maher Al-Muaiqly", arName: "ماهر المعيقلي", kind: "ayah", bitrates: [128, 64] },
  { id: "ar.saoodshuraym", name: "Saud Ash-Shuraim", arName: "سعود الشريم", kind: "ayah", bitrates: [64, 128] },
  { id: "ar.shaatree", name: "Abu Bakr Ash-Shaatree", arName: "أبو بكر الشاطري", kind: "ayah", bitrates: [128, 64] },
  { id: "ar.hudhaify", name: "Ali Al-Hudhaify", arName: "علي بن عبدالرحمن الحذيفي", kind: "ayah", bitrates: [128, 64] },
  { id: "ar.ahmedajamy", name: "Ahmed Al-Ajamy", arName: "أحمد بن علي العجمي", kind: "ayah", bitrates: [128, 64] },
  { id: "ar.muhammadayyoub", name: "Muhammad Ayyoub", arName: "محمد أيوب", kind: "ayah", bitrates: [128, 64] },
  { id: "ar.muhammadjibreel", name: "Muhammad Jibreel", arName: "محمد جبريل", kind: "ayah", bitrates: [128, 64] },
];

const AYAH_MORE: readonly Row[] = [
  ["ar.abdullahbasfar", "Abdullah Basfar", "عبد الله بصفر"],
  ["ar.abdulsamad", "Abdul Samad", "عبدالباسط عبدالصمد"],
  ["ar.hanirifai", "Hani Rifai", "هاني الرفاعي"],
  ["ar.husarymujawwad", "Husary (Mujawwad)", "محمود خليل الحصري (المجود)"],
  ["ar.minshawimujawwad", "Minshawi (Mujawwad)", "محمد صديق المنشاوي (المجود)"],
  ["ar.ibrahimakhbar", "Ibrahim Akhdar", "إبراهيم الأخضر"],
  ["ar.parhizgar", "Shahriar Parhizgar", "شهریار پرهیزگار"],
  ["ar.aymanswoaid", "Ayman Sowaid", "أيمن سويد"],
  ["ar.alafasy-2", "Mishary Alafasy (version 2)", "مشاري العفاسي (النسخة 2)"],
  ["ar.husary-2", "Mahmoud Khalil Al-Husary (version 2)", "محمود خليل الحصري (النسخة 2)"],
  ["ar.mahermuaiqly-2", "Maher Al-Muaiqly (version 2)", "ماهر المعيقلي (النسخة 2)"],
  ["ar.hudhaify-2", "Ali Al-Hudhaify (version 2)", "علي بن عبدالرحمن الحذيفي (النسخة 2)"],
  ["ar.husarymujawwad-2", "Husary Mujawwad (version 2)", "محمود خليل الحصري المجود (النسخة 2)"],
  ["ar.minshawi-2", "Mohamed Siddiq Al-Minshawi (version 2)", "محمد صديق المنشاوي (النسخة 2)"],
  ["ar.muhammadayyoub-2", "Muhammad Ayyoub (version 2)", "محمد أيوب (النسخة 2)"],
  ["ar.muhammadjibreel-2", "Muhammad Jibreel (version 2)", "محمد جبريل (النسخة 2)"],
];

const TRANSLATION_AUDIO: readonly Row[] = [
  ["en.walk", "Ibrahim Walk — English translation", "Ibrahim Walk"],
  ["fa.hedayatfarfooladvand", "Hedayatfar — Persian translation (Fooladvand)", "فولادوند (با صدای هدایت‌فر)"],
  ["ur.khan", "Shamshad Ali Khan — Urdu translation", "شمشاد علی خان"],
  ["zh.chinese", "Chinese translation", "中文"],
  ["fr.leclerc", "Youssouf Leclerc — French translation", "Youssouf Leclerc"],
  ["ru.kuliev-audio", "Elmir Kuliev — Russian translation", "Эльмир Кулиев"],
  ["ru.kuliev-audio-2", "Elmir Kuliev — Russian translation (version 2)", "Эльмир Кулиев 2"],
  ["kk.khalifahaltai-audio", "Khalifah Altai — Kazakh translation", "Халифа Алтай"],
  ["tr.vakfi-audio", "Diyanet Vakfı — Turkish translation", "Diyanet Vakfı"],
  ["uz.sodik-audio", "Muhammad Sodik — Uzbek translation", "Мухаммад Содик"],
];

const SURAH_AUDIO: readonly Row[] = [
  ["ar.abdulazizazzahrani", "Abdul Aziz az-Zahrani", "عبد العزيز الزهراني"],
  ["ar.abdulbariaththubaity", "Abdul Bari ath-Thubaity", "عبد الباري الثبيتي"],
  ["ar.abdulbarimohammed", "Abdul Bari Mohammed", "عبد الباري محمد"],
  ["ar.abdulbasitmujawwad", "Abdul Basit Abdus-Samad (Mujawwad)", "عبد الباسط عبد الصمد (مجوَّد)"],
  ["ar.abdulbasitmurattal-surah", "Abdul Basit Abdus-Samad (Murattal, full surah)", "عبد الباسط عبد الصمد (مرتَّل)"],
  ["ar.abdulkareemalhazmi", "Abdul Kareem al-Hazmi", "عبد الكريم الحازمي"],
  ["ar.abdullahalmatrood", "Abdullah al-Matrood", "عبد الله المطرود"],
  ["ar.abdullahawadaljuhani", "Abdullah Awad al-Juhani", "عبد الله عواد الجهني"],
  ["ar.abdullahbasfar-surah", "Abdullah Basfar (full surah)", "عبد الله بصفر (سورة كاملة)"],
  ["ar.abdullahkhayat", "Abdullah Khayat", "عبد الله خياط"],
  ["ar.abdullahkhulaifi", "Abdullah al-Khulaifi", "عبد الله الخليفي"],
  ["ar.abdulmohsenalharthy", "Abdul Mohsen al-Harthy", "عبد المحسن الحارثي"],
  ["ar.abdulmunimabdulmubdi", "Abdul Munim Abdul Mubdi", "عبد المنعم عبد المبدئ"],
  ["ar.abdulwadoodhaneef", "Abdul Wadood Haneef", "عبد الودود حنيف"],
  ["ar.abdurrasheedsufiabialhaarithanalkasaaee", "Abdur-Rasheed Sufi (Abul-Harith from al-Kisa'i)", "عبد الرشيد صوفي (أبو الحارث عن الكسائي)"],
  ["ar.abdurrasheedsufiaddoorianabiamr", "Abdur-Rasheed Sufi (ad-Doori from Abu Amr)", "عبد الرشيد صوفي (الدوري عن أبي عمرو)"],
  ["ar.abdurrasheedsufishubahanasim", "Abdur-Rasheed Sufi (Shu'bah from Asim)", "عبد الرشيد صوفي (شعبة عن عاصم)"],
  ["ar.abdurrasheedsufisoosi", "Abdur-Rasheed Sufi (as-Soosi)", "عبد الرشيد صوفي (السوسي)"],
  ["ar.abuabdullahmuniraltounsi", "Abu Abdullah Munir at-Tounsi", "أبو عبد الله منير التونسي"],
  ["ar.abubakraldhabi", "Abu Bakr adh-Dhabi", "أبو بكر الذهبي"],
  ["ar.adilkalbani", "Adil al-Kalbani", "عادل الكلباني"],
  ["ar.ahmadalhawashy", "Ahmad al-Hawashy", "أحمد الحواشي"],
  ["ar.ahmadkhaderaltarabulsi", "Ahmad Khader at-Tarabulsi", "أحمد خضر الطرابلسي"],
  ["ar.ahmadsulaiman", "Ahmad Sulaiman", "أحمد سليمان"],
  ["ar.ahmedalajmi", "Ahmed al-Ajmi", "أحمد العجمي"],
  ["ar.ahmedalhammad", "Ahmed al-Hammad", "أحمد الحماد"],
  ["ar.ahmedalmisbahi", "Ahmed al-Misbahi", "أحمد المصباحي"],
  ["ar.ahmedamir", "Ahmed Amir", "أحمد عامر"],
  ["ar.ahmedmohamedsalama", "Ahmed Mohamed Salama", "أحمد محمد سلامة"],
  ["ar.ahmedsaber", "Ahmed Saber", "أحمد صابر"],
  ["ar.alafasy-surah", "Mishary Rashid Alafasy (full surah)", "مشاري راشد العفاسي (سورة كاملة)"],
  ["ar.alashryomran", "al-Ashry Omran", "العشري عمران"],
  ["ar.alfatehmuhammadzubair", "al-Fateh Muhammad Zubair", "الفاتح محمد الزبير"],
  ["ar.alhusaynialazazi", "al-Husayni al-Azazi", "الحسيني العزازي"],
  ["ar.alhusaynialazazichildren", "al-Husayni al-Azazi (with children)", "الحسيني العزازي (مع الأطفال)"],
  ["ar.aliabdurrahmanalhuthaify", "Ali Abdur-Rahman al-Huthaify", "علي عبد الرحمن الحذيفي"],
  ["ar.aliabdurrahmanalhuthaifyqaloon", "Ali Abdur-Rahman al-Huthaify (Qaloon)", "علي عبد الرحمن الحذيفي (قالون)"],
  ["ar.alihajjajsouissi", "Ali Hajjaj Souissi", "علي حجاج السويسي"],
  ["ar.alzainmohamedahmed", "al-Zain Mohamed Ahmed", "الزين محمد أحمد"],
  ["ar.aymanswed", "Ayman Swed", "أيمن سويد"],
  ["ar.azizalili", "Aziz Alili", "عزيز عليلي"],
  ["ar.basselabdulrahmanraoui", "Bassel Abdul-Rahman ar-Raoui", "باسل عبد الرحمن الراوي"],
  ["ar.benkirane", "Benkirane", "بنكيران"],
  ["ar.darwishfarajdarwishalattar", "Darwish Faraj Darwish al-Attar", "درويش فرج درويش العطار"],
  ["ar.emadalmansary", "Emad al-Mansary", "عماد المنصري"],
  ["ar.ezzatsabri", "Ezzat Sabri", "عزت صبري"],
  ["ar.faresabbad", "Fares Abbad", "فارس عباد"],
  ["ar.fouadalkhamiri", "Fouad al-Khamiri", "فؤاد الخامري"],
  ["ar.hamadsinan", "Hamad Sinan", "حمد سنان"],
  ["ar.hamdyalsayedtolbasaad", "Hamdy al-Sayed Tolba Saad", "حمدي السيد طلبة سعد"],
  ["ar.haniarrifai", "Hani ar-Rifai (full surah)", "هاني الرفاعي (سورة كاملة)"],
  ["ar.hasanhashem", "Hasan Hashem", "حسن هاشم"],
  ["ar.hassansaleh", "Hassan Saleh", "حسن صالح"],
  ["ar.hatemfarid", "Hatem Farid", "حاتم فريد"],
  ["ar.ibrahimalakhdar", "Ibrahim al-Akhdar (full surah)", "إبراهيم الأخضر (سورة كاملة)"],
  ["ar.ibrahimaldossari", "Ibrahim ad-Dossari", "إبراهيم الدوسري"],
  ["ar.ibrahimaljormy", "Ibrahim al-Jormy", "إبراهيم الجرمي"],
  ["ar.ilhantok", "Ilhan Tok", "إلهان توك"],
  ["ar.imadzuhairhafez", "Imad Zuhair Hafez", "عماد زهير حافظ"],
  ["ar.jamaanalosaimi", "Jamaan al-Osaimi", "جمعان العصيمي"],
  ["ar.jamalshakerabdullah", "Jamal Shaker Abdullah", "جمال شاكر عبد الله"],
  ["ar.jazzaalswaileh", "Jazza al-Swaileh", "جزاع الصويلح"],
  ["ar.kamel", "Kamel", "كامل"],
  ["ar.khaledalqahtani", "Khaled al-Qahtani", "خالد القحطاني"],
  ["ar.khaledbarakat", "Khaled Barakat", "خالد بركات"],
  ["ar.khalidabdulkafi", "Khalid Abdul-Kafi", "خالد عبد الكافي"],
  ["ar.khalidaljalil", "Khalid al-Jalil", "خالد الجليل"],
  ["ar.khalidalmohanna", "Khalid al-Mohanna", "خالد المهنا"],
  ["ar.khalifaaltunaiji", "Khalifa at-Tunaiji", "خليفة الطنيجي"],
  ["ar.laayounelkouchi", "Laayoun el-Kouchi", "العيون الكوشي"],
  ["ar.lesaintcorantraduitenfrancais", "Le Saint Coran traduit en français", "القرآن الكريم مترجمًا بالفرنسية"],
  ["ar.mahershakhashiro", "Maher Shakhashiro", "ماهر شخاشيرو"],
  ["ar.mahmoodalrifai", "Mahmood al-Rifai", "محمود الرفاعي"],
  ["ar.mahmoudalialbanna", "Mahmoud Ali al-Banna", "محمود علي البنا"],
  ["ar.mahmoudelsheimy", "Mahmoud el-Sheimy", "محمود الشيمي"],
  ["ar.mahmoudsaaddarouich", "Mahmoud Saad Darouich", "محمود سعد درويش"],
  ["ar.mahmoudsayedeltayeb", "Mahmoud Sayed el-Tayeb", "محمود سيد الطيب"],
  ["ar.misharyrashidalafasy", "Mishary Rashid Alafasy (version 2, full surah)", "مشاري راشد العفاسي (النسخة 2، سورة كاملة)"],
  ["ar.moeedhalharthi", "Moeedh al-Harthi", "معيض الحارثي"],
  ["ar.mohamedabdelaziz", "Mohamed Abdel-Aziz", "محمد عبد العزيز"],
  ["ar.mohamedabdelhakimsaadalabdullah", "Mohamed Abdel-Hakim Saad al-Abdullah", "محمد عبد الحكيم سعد العبد الله"],
  ["ar.mohamedaljaberyalheyani", "Mohamed al-Jabery al-Heyani", "محمد الجابري الحياني"],
  ["ar.mohamedalmohisni", "Mohamed al-Mohisni", "محمد المحيسني"],
  ["ar.mohamedelkantaoui", "Mohamed el-Kantaoui", "محمد القنطاوي"],
  ["ar.mohamedhassan", "Mohamed Hassan", "محمد حسان"],
  ["ar.mohamedmaabad", "Mohamed Maabad", "محمد معبد"],
  ["ar.mohamedosmankhan", "Mohamed Osman Khan", "محمد عثمان خان"],
  ["ar.mohamedshaabanabuqarn", "Mohamed Shaaban Abu Qarn", "محمد شعبان أبو قرن"],
  ["ar.mohamedtablawi", "Mohamed at-Tablawi", "محمد الطبلاوي"],
  ["ar.mohammadismaeelalmuqaddim", "Mohammad Ismaeel al-Muqaddim", "محمد إسماعيل المقدم"],
  ["ar.mohammadrachadalshareef", "Mohammad Rachad al-Shareef", "محمد رشاد الشريف"],
  ["ar.mohammedbinsalehabuzaid", "Mohammed bin Saleh Abu Zaid", "محمد بن صالح أبو زيد"],
  ["ar.muftahalsaltany", "Muftah al-Saltany", "مفتاح السلطني"],
  ["ar.muhammadabdulkareem", "Muhammad Abdul-Kareem", "محمد عبد الكريم"],
  ["ar.muhammadalaalimaldokali", "Muhammad al-Aalim ad-Dokali", "محمد العالم الدوكالي"],
  ["ar.muhammadalluhaidan", "Muhammad al-Luhaidan", "محمد اللحيدان"],
  ["ar.muhammadalmehysni", "Muhammad al-Mehysni", "محمد المحيسني"],
  ["ar.muhammadalsubayyil", "Muhammad as-Subayyil", "محمد السبيل"],
  ["ar.muhammadanwarshahat", "Muhammad Anwar Shahat", "محمد أنور شحات"],
  ["ar.muhammadayyub", "Muhammad Ayyub (full surah)", "محمد أيوب (سورة كاملة)"],
  ["ar.muhammadsalehalimshah", "Muhammad Saleh Alim Shah", "محمد صالح عالم شاه"],
  ["ar.muhammadsiddiqalminshawimujawwad", "Muhammad Siddiq al-Minshawi (Mujawwad, full surah)", "محمد صديق المنشاوي (مجوَّد، سورة كاملة)"],
  ["ar.muhammadsulaimanpatel", "Muhammad Sulaiman Patel", "محمد سليمان باتل"],
  ["ar.musabilal", "Musa Bilal", "موسى بلال"],
  ["ar.mustafaallahouni", "Mustafa al-Lahouni", "مصطفى اللاهوني"],
  ["ar.mustafaismail", "Mustafa Ismail", "مصطفى إسماعيل"],
  ["ar.mustafaraadalazzawi", "Mustafa Raad al-Azzawi", "مصطفى رعد العزاوي"],
  ["ar.mustaphagharbi", "Mustapha Gharbi", "مصطفى غربي"],
  ["ar.nabilarrifai", "Nabil ar-Rifai", "نبيل الرفاعي"],
  ["ar.nasseralqatami", "Nasser al-Qatami", "ناصر القطامي"],
  ["ar.neamahalhassan", "Neamah al-Hassan", "نعمة الحسن"],
  ["ar.obeikan", "al-Obeikan", "العبيكان"],
  ["ar.omaralkazabri", "Omar al-Kazabri", "عمر القزابري"],
  ["ar.osamabinalialghanim", "Osama bin Ali al-Ghanim", "أسامة بن علي الغانم"],
  ["ar.rachidbelalia", "Rachid Belalia", "رشيد بلعالية"],
  ["ar.saberabdulhakam", "Saber Abdul-Hakam", "صابر عبد الحكم"],
  ["ar.sadaqatali", "Sadaqat Ali", "صداقت علي"],
  ["ar.sahlyasin", "Sahl Yasin", "سهل ياسين"],
  ["ar.saidalshaalan", "Said ash-Shaalan", "سعيد الشعلان"],
  ["ar.salahalbudair", "Salah al-Budair", "صلاح البدير"],
  ["ar.salahalhashem", "Salah al-Hashem", "صلاح الهاشم"],
  ["ar.salahbaothman", "Salah Ba-Othman", "صلاح باعثمان"],
  ["ar.samirbelaachya", "Samir Belaachya", "سمير بلعشية"],
  ["ar.saudalshuraim", "Saud ash-Shuraim (full surah)", "سعود الشريم (سورة كاملة)"],
  ["ar.sayedramadan", "Sayed Ramadan", "سيد رمضان"],
  ["ar.shahriarparhizgar", "Shahriar Parhizgar (full surah)", "شهريار پرهيزگار (سورة كاملة)"],
  ["ar.sudaisshuraymnaeemsultan", "Sudais & Shuraym (with Naeem Sultan translation)", "السديس والشريم (مع ترجمة نعيم سلطان)"],
  ["ar.tamerislam", "Tamer Islam", "تامر إسلام"],
  ["ar.tareqabdulganidaawob", "Tareq Abdul-Gani Daawob", "طارق عبد الغني دعوب"],
  ["ar.tawfeeqassayegh", "Tawfeeq as-Sayegh", "توفيق الصايغ"],
  ["ar.turkiebeidalmarri", "Turki Ebeid al-Marri", "تركي عبيد المري"],
  ["ar.waeldesouky", "Wael ad-Desouky", "وائل الدسوقي"],
  ["ar.waelradwanqureshi", "Wael Radwan Qureshi", "وائل رضوان قريشي"],
  ["ar.waleedidreesalmaneese", "Waleed Idrees al-Maneese", "وليد إدريس المنيسي"],
  ["ar.waleednaehi", "Waleed an-Naehi", "وليد الناهي"],
  ["ar.waleedsamiraliabdulmajidsorour", "Waleed Samir Ali Abdul-Majid Sorour", "وليد سمير علي عبد المجيد سرور"],
  ["ar.walidalshatti", "Walid ash-Shatti", "وليد الشطي"],
  ["ar.walidfathibashta", "Walid Fathi Bashta", "وليد فتحي بشتة"],
  ["ar.yahyahawwa", "Yahya Hawwa", "يحيى حوى"],
  ["ar.yassenaljazairi", "Yassen al-Jazairi", "ياسين الجزائري"],
  ["ar.yasseraldossari", "Yasser ad-Dossari", "ياسر الدوسري"],
  ["ar.yasseralmazroyee", "Yasser al-Mazroyee", "ياسر المزروعي"],
  ["ar.yasserqureshi", "Yasser Qureshi", "ياسر قريشي"],
  ["ar.yassersalama", "Yasser Salama", "ياسر سلامة"],
  ["ar.yassersarhaneldeeb", "Yasser Sarhan el-Deeb", "ياسر سرحان الديب"],
  ["ar.yousufalshoaey", "Yousuf ash-Shoaey", "يوسف الشويعي"],
  ["ar.yousufbinnoahahmad", "Yousuf bin Noah Ahmad", "يوسف بن نوح أحمد"],
  ["en.misharyrashidalafasyenglishtranslationsaheehibrahimwalk", "Mishary Alafasy with Saheeh International translation (Ibrahim Walk)", "مشاري العفاسي مع ترجمة صحيح إنترناشيونال"],
  ["en.muhammadayyubenglishtranslationmuhsinkhanmikaalwaters", "Muhammad Ayyub with Muhsin Khan translation (Mikaal Waters)", "محمد أيوب مع ترجمة محسن خان"],
  ["en.sudaisandshuraymenglishtranslationpickthallaslamathar", "Sudais & Shuraym with Pickthall translation (Aslam Athar)", "السديس والشريم مع ترجمة بيكتهول"],
  ["my.hashimtinmyint", "Hashim Tin Myint — Burmese translation", "Hashim Tin Myint"],
];

export const RECITERS: Reciter[] = [
  ...CORE,
  ...fromRows(AYAH_MORE, "ayah"),
  ...fromRows(TRANSLATION_AUDIO, "translation"),
  ...fromRows(SURAH_AUDIO, "surah"),
];

export const DEFAULT_RECITER_ID = RECITERS[0].id;

export function getReciter(id: string): Reciter {
  return RECITERS.find((r) => r.id === id) ?? RECITERS[0];
}

/** True when the reciter only has one MP3 per surah (no ayah-level audio). */
export function isSurahReciter(id: string): boolean {
  return getReciter(id).kind === "surah";
}

/** Reciter name in the current interface language (English, or Arabic script for ar/fa). */
export function reciterName(id: string): string {
  const r = getReciter(id);
  const fallback = ["ar", "fa"].includes(qLang()) && r.arName ? r.arName : r.name;
  // i18next treats "." as a separator, so ids use "_" as the key (snake_case).
  return qt(`reciters.${r.id.replace(/[.-]/g, "_")}`, { defaultValue: fallback });
}

/** Candidate URLs for one ayah, best first. */
export function ayahAudioUrls(
  reciterId: string,
  surah: number,
  ayah: number,
): string[] {
  const r = getReciter(reciterId);
  const n = globalAyahNumber(surah, ayah);
  return r.bitrates.map(
    (b) => `https://cdn.islamic.network/quran/audio/${b}/${r.id}/${n}.mp3`,
  );
}

/** Candidate URLs for a whole surah (surah-level reciters), best first. */
export function surahAudioUrls(reciterId: string, surah: number): string[] {
  const r = getReciter(reciterId);
  return r.bitrates.map(
    (b) => `https://cdn.islamic.network/quran/audio-surah/${b}/${r.id}/${surah}.mp3`,
  );
}

/** URLs for what the player is playing: an ayah, or the whole surah for surah-level reciters. */
export function trackAudioUrls(reciterId: string, surah: number, ayah: number): string[] {
  return isSurahReciter(reciterId)
    ? surahAudioUrls(reciterId, surah)
    : ayahAudioUrls(reciterId, surah, ayah);
}
