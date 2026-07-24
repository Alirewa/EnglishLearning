// سیستم چندزبانه — پیش‌فرض انگلیسی، قابل تغییر به فارسی
let lang = 'en';

const FA_DIGITS = ['۰', '۱', '۲', '۳', '۴', '۵', '۶', '۷', '۸', '۹'];

export function setLang(l) {
  lang = l === 'fa' ? 'fa' : 'en';
  document.documentElement.lang = lang;
  document.documentElement.dir = lang === 'fa' ? 'rtl' : 'ltr';
}
export function getLang() {
  return lang;
}
export function t(key, vars) {
  const entry = DICT[key];
  let s = entry ? entry[lang] || entry.en || key : key;
  if (vars) Object.keys(vars).forEach((k) => (s = s.replace(new RegExp('\\{' + k + '\\}', 'g'), vars[k])));
  return s;
}
export function num(n) {
  if (lang === 'fa') return String(n).replace(/\d/g, (d) => FA_DIGITS[d]);
  return String(n);
}

export const WEEKDAYS = [
  { v: 6, key: 'saturday' },
  { v: 0, key: 'sunday' },
  { v: 1, key: 'monday' },
  { v: 2, key: 'tuesday' },
  { v: 3, key: 'wednesday' },
  { v: 4, key: 'thursday' },
  { v: 5, key: 'friday' }
];
export function weekdayLabel(v) {
  const d = WEEKDAYS.find((x) => x.v === Number(v));
  return d ? t(d.key) : '';
}

const DICT = {
  // ---------- nav / titles ----------
  dashboard: { en: 'Dashboard', fa: 'داشبورد' },
  vocabulary: { en: 'Vocabulary', fa: 'واژگان' },
  grammar: { en: 'Grammar', fa: 'گرامر' },
  quiz: { en: 'Quiz', fa: 'آزمون' },
  translate: { en: 'Translate', fa: 'ترجمه' },
  planner: { en: 'Planner', fa: 'برنامه‌ریزی' },
  stats: { en: 'Progress', fa: 'پیشرفت' },
  settings: { en: 'Settings', fa: 'تنظیمات' },
  ai: { en: 'AI Assistant', fa: 'دستیار هوش مصنوعی' },

  // ---------- common ----------
  add: { en: 'Add', fa: 'افزودن' },
  save: { en: 'Save', fa: 'ذخیره' },
  delete: { en: 'Delete', fa: 'حذف' },
  back: { en: 'Back', fa: 'بازگشت' },
  exit: { en: 'Exit', fa: 'خروج' },
  search: { en: 'Search…', fa: 'جستجو…' },
  saved: { en: 'Saved', fa: 'ذخیره شد' },
  pronounce: { en: 'Pronounce', fa: 'تلفظ' },
  test: { en: 'Test', fa: 'تست' },

  // ---------- dashboard ----------
  streak: { en: 'Streak', fa: 'استریک' },
  streakDays: { en: 'Streak (days)', fa: 'استریک (روز)' },
  cardsToReview: { en: 'Cards to review', fa: 'کارت برای مرور' },
  totalWords: { en: 'Total words', fa: 'کل واژگان' },
  todayPractice: { en: "Today's practice", fa: 'تمرین امروز' },
  todayTasks: { en: "Today's tasks", fa: 'تمرین‌های امروز' },
  noTasksDefined: { en: 'No tasks yet. Add one in "Planner".', fa: 'تمرینی تعریف نشده. از بخش «برنامه‌ریزی» اضافه کن.' },
  nextClass: { en: 'Next online class', fa: 'کلاس آنلاین بعدی' },
  noClassDash: { en: 'No class yet. Add one in "Planner".', fa: 'کلاسی ثبت نشده. از بخش «برنامه‌ریزی» اضافه کن.' },
  quickStart: { en: 'Quick start', fa: 'شروع سریع' },
  reviewFlashcards: { en: 'Review flashcards', fa: 'مرور فلش‌کارت' },
  today: { en: 'Today', fa: 'امروز' },
  tomorrow: { en: 'Tomorrow', fa: 'فردا' },
  daysLater: { en: 'in {n} days', fa: '{n} روز دیگر' },

  // ---------- vocabulary ----------
  myWords: { en: 'My words', fa: 'واژگان من' },
  reviewWithCount: { en: 'Review flashcards ({n})', fa: 'مرور فلش‌کارت ({n})' },
  addNewWord: { en: 'Add new word', fa: 'افزودن واژهٔ جدید' },
  englishWord: { en: 'English word', fa: 'واژهٔ انگلیسی' },
  persianMeaning: { en: 'Meaning', fa: 'معنی' },
  exampleOptional: { en: 'Example (optional)', fa: 'مثال (اختیاری)' },
  tagOptional: { en: 'Category / tag (optional)', fa: 'دسته‌بندی / تگ (اختیاری)' },
  tagPlaceholder: { en: 'e.g. verbs, level 1', fa: 'مثلاً: افعال، سطح ۱' },
  autoTranslate: { en: 'Auto-translate meaning', fa: 'ترجمهٔ خودکار معنی' },
  dictionaryBtn: { en: 'Dictionary (IPA / definition)', fa: 'دیکشنری (IPA/معنی)' },
  translating: { en: '… translating', fa: '… در حال ترجمه' },
  searching: { en: '… searching', fa: '… در حال جستجو' },
  searchWords: { en: 'Search words…', fa: 'جستجو در واژگان…' },
  noWordsYet: { en: 'No words added yet.', fa: 'هنوز واژه‌ای اضافه نشده است.' },
  learnedTag: { en: '✓ learned', fa: '✓ یادگرفته' },
  enterEnglishWord: { en: 'Enter the English word', fa: 'واژهٔ انگلیسی را وارد کنید' },
  wordAdded: { en: 'Word added', fa: 'واژه اضافه شد' },
  enterEnglishFirst: { en: 'Enter the English word first', fa: 'ابتدا واژهٔ انگلیسی را وارد کنید' },
  translateFailed: { en: 'Translation failed', fa: 'ترجمه ناموفق بود' },
  notFound: { en: 'Not found', fa: 'یافت نشد' },
  noDefinition: { en: 'No definition found', fa: 'تعریفی یافت نشد' },
  // review
  noCardsToday: { en: "No cards to review today! Come back later or add new words.", fa: 'هیچ کارتی برای مرور امروز نداری! بعداً برگرد یا واژهٔ جدید اضافه کن.' },
  clickToSeeMeaning: { en: 'Click to see the meaning', fa: 'برای دیدن معنی کلیک کن' },
  cardXofY: { en: 'Card {a} of {b}', fa: 'کارت {a} از {b}' },
  reviewDone: { en: "Today's review is done! ({n} cards)", fa: 'مرور امروز تمام شد! ({n} کارت)' },
  backToWords: { en: 'Back to words', fa: 'بازگشت به واژگان' },
  gAgain: { en: 'Again', fa: 'دوباره' },
  gHard: { en: 'Hard', fa: 'سخت' },
  gGood: { en: 'Good', fa: 'خوب' },
  gEasy: { en: 'Easy', fa: 'آسان' },

  // ---------- grammar ----------
  grammarTopics: { en: 'Grammar topics', fa: 'موضوعات گرامر' },
  clickToAddContent: { en: 'Tap a topic for a clear explanation, formula and examples', fa: 'روی هر موضوع بزن تا توضیح ساده، فرمول و مثال ببینی' },
  gDefinition: { en: 'Definition', fa: 'تعریف و توضیح' },
  gFormula: { en: 'Formula', fa: 'فرمول ساخت' },
  gKeyNotes: { en: 'Key notes', fa: 'نکات مهم' },
  gExamples: { en: 'Examples', fa: 'مثال‌ها' },
  gSummary: { en: 'In short', fa: 'جمع‌بندی' },
  gPersonalNote: { en: 'My notes', fa: 'یادداشت شخصی من' },
  gPersonalPlaceholder: { en: 'Write your own notes for this topic…', fa: 'یادداشت خودت را برای این موضوع بنویس…' },
  noteKey: { en: 'Key point', fa: 'نکتهٔ کلیدی' },
  noteWarn: { en: 'Common mistake', fa: 'اشتباه رایج' },
  noteTip: { en: 'Tip', fa: 'نکتهٔ کاربردی' },
  levelBasic: { en: 'Basic', fa: 'پایه' },
  levelIntermediate: { en: 'Intermediate', fa: 'متوسط' },
  levelAdvanced: { en: 'Advanced', fa: 'پیشرفته' },
  contentCount: { en: '{n} content items', fa: '{n} مورد محتوا' },
  emptyClickToAdd: { en: 'Empty — click', fa: 'خالی — کلیک کن' },
  explanationRule: { en: 'Explanation & rule', fa: 'توضیح و قاعده' },
  writeRulePlaceholder: { en: 'Write the rule of this grammar in your own words…', fa: 'قاعدهٔ این گرامر را به زبان خودت بنویس…' },
  saveExplanation: { en: 'Save explanation', fa: 'ذخیرهٔ توضیح' },
  examples: { en: 'Examples', fa: 'مثال‌ها' },
  exampleInputPlaceholder: { en: 'A sample sentence in English', fa: 'یک جملهٔ نمونه به انگلیسی' },
  addExample: { en: 'Add example', fa: 'افزودن مثال' },
  noExamplesYet: { en: 'No examples yet.', fa: 'هنوز مثالی اضافه نشده.' },
  exercises: { en: 'Exercises (Q & A)', fa: 'تمرین‌ها (پرسش و پاسخ)' },
  questionPlaceholder: { en: 'Question / fill-in-the-blank', fa: 'صورت سؤال / جای خالی' },
  correctAnswerPlaceholder: { en: 'Correct answer', fa: 'پاسخ صحیح' },
  addExercise: { en: 'Add exercise', fa: 'افزودن تمرین' },
  noExercisesYet: { en: 'No exercises yet.', fa: 'هنوز تمرینی اضافه نشده.' },
  answerColon: { en: 'Answer: ', fa: 'پاسخ: ' },

  // ---------- quiz ----------
  buildFromWords: { en: 'Build a quiz from your words', fa: 'ساخت آزمون از واژگان' },
  wordsAvailable: { en: 'Words available: {n}', fa: 'تعداد واژگان موجود: {n}' },
  needFourWords: { en: ' — a 4-choice quiz needs at least 4 words.', fa: ' — برای آزمون چهارگزینه‌ای حداقل ۴ واژه لازم است.' },
  quizType: { en: 'Quiz type', fa: 'نوع آزمون' },
  mcEnToFa: { en: '4-choice: English → meaning', fa: 'چهارگزینه‌ای: انگلیسی ← معنی' },
  mcFaToEn: { en: '4-choice: meaning → English', fa: 'چهارگزینه‌ای: معنی ← انگلیسی' },
  typing: { en: 'Typing: see meaning, type English', fa: 'تایپی: معنی را دیده، انگلیسی را تایپ کن' },
  questionCount: { en: 'Number of questions', fa: 'تعداد سؤال' },
  startQuiz: { en: 'Start quiz', fa: 'شروع آزمون' },
  needFourToast: { en: 'A 4-choice quiz needs at least 4 words with meaning', fa: 'برای آزمون چهارگزینه‌ای حداقل ۴ واژه با معنی لازم است' },
  noWordsWithMeaning: { en: 'No words with meaning available', fa: 'واژه‌ای با معنی موجود نیست' },
  questionXofY: { en: 'Question {a} of {b}', fa: 'سؤال {a} از {b}' },
  typeAnswerPlaceholder: { en: 'Type the English answer', fa: 'پاسخ انگلیسی را تایپ کن' },
  check: { en: 'Check', fa: 'بررسی' },
  correct: { en: '✓ Correct', fa: '✓ درست' },
  incorrect: { en: '✗ Wrong — answer: ', fa: '✗ نادرست — پاسخ: ' },
  quizResult: { en: 'Quiz result', fa: 'نتیجهٔ آزمون' },
  accuracy: { en: 'Accuracy', fa: 'دقت' },
  quizAgain: { en: 'Quiz again', fa: 'آزمون دوباره' },

  // ---------- translate ----------
  enToFa: { en: 'English → Persian', fa: 'انگلیسی → فارسی' },
  faToEn: { en: 'Persian → English', fa: 'فارسی → انگلیسی' },
  inputText: { en: 'Input text', fa: 'متن ورودی' },
  inputPlaceholder: { en: 'Enter text…', fa: 'متن را وارد کن…' },
  translateBtn: { en: 'Translate', fa: 'ترجمه' },
  pronounceInput: { en: 'Pronounce input', fa: 'تلفظ ورودی' },
  translationResult: { en: 'Translation', fa: 'نتیجهٔ ترجمه' },
  pronounceResult: { en: 'Pronounce result', fa: 'تلفظ نتیجه' },
  addToVocab: { en: 'Add to vocabulary', fa: 'افزودن به واژگان' },
  enterText: { en: 'Enter some text', fa: 'متنی وارد کن' },
  pronounceEnglishOnly: { en: 'Pronunciation works for English text only', fa: 'تلفظ فقط برای متن انگلیسی فعال است' },
  translateFirst: { en: 'Translate first', fa: 'ابتدا ترجمه کن' },
  addedToVocab: { en: 'Added to vocabulary', fa: 'به واژگان اضافه شد' },

  // ---------- planner ----------
  taskPlaceholder: { en: 'e.g. Review 10 flashcards', fa: 'مثلاً: ۱۰ فلش‌کارت مرور کن' },
  noTaskDefined: { en: 'No task defined. Add a daily task.', fa: 'هنوز تمرینی تعریف نشده. یک تمرین روزانه اضافه کن.' },
  weeklyClasses: { en: 'Weekly online classes', fa: 'کلاس‌های آنلاین هفتگی' },
  weekday: { en: 'Weekday', fa: 'روز هفته' },
  time: { en: 'Time', fa: 'ساعت' },
  note: { en: 'Note', fa: 'یادداشت' },
  classNotePlaceholder: { en: 'e.g. Speaking class', fa: 'مثلاً: کلاس مکالمه' },
  addClass: { en: 'Add class', fa: 'افزودن کلاس' },
  noClassYet: { en: 'No class added yet.', fa: 'هنوز کلاسی ثبت نشده.' },
  classAdded: { en: 'Class saved', fa: 'کلاس ثبت شد' },
  takeNotes: { en: 'Notes', fa: 'یادداشت' },
  classNotesTitle: { en: 'Class notes', fa: 'یادداشت‌های کلاس' },
  sessionDate: { en: 'Session date', fa: 'تاریخ جلسه' },
  noteForSession: { en: 'Notes for this session', fa: 'یادداشت این جلسه' },
  sessionPlaceholder: { en: 'Write down what the teacher said in this session…', fa: 'هرچه استاد در این جلسه گفت را اینجا بنویس…' },
  saveSession: { en: 'Save session notes', fa: 'ذخیرهٔ یادداشت جلسه' },
  pastSessions: { en: 'Past sessions', fa: 'جلسات گذشته' },
  noSessions: { en: 'No session notes yet.', fa: 'هنوز یادداشتی برای این کلاس ثبت نشده.' },
  sessionSaved: { en: 'Session notes saved', fa: 'یادداشت جلسه ذخیره شد' },
  deleteSessionConfirm: { en: 'Delete this session note?', fa: 'یادداشت این جلسه حذف شود؟' },
  newSession: { en: 'New / today', fa: 'جلسهٔ جدید / امروز' },

  // ---------- stats ----------
  learnedWords: { en: 'Learned words', fa: 'واژگان یادگرفته‌شده' },
  quizAccuracy: { en: 'Quiz accuracy', fa: 'دقت آزمون‌ها' },
  activity7days: { en: 'Activity — last 7 days', fa: 'فعالیت ۷ روز اخیر' },
  quizSummary: { en: 'Quiz summary', fa: 'خلاصهٔ آزمون‌ها' },
  quizzesDone: { en: 'Quizzes taken: {n}', fa: 'تعداد آزمون‌های انجام‌شده: {n}' },

  // ---------- settings ----------
  appearance: { en: 'Appearance', fa: 'ظاهر' },
  language: { en: 'Language', fa: 'زبان' },
  theme: { en: 'Theme', fa: 'تم' },
  dark: { en: 'Dark', fa: 'تیره' },
  light: { en: 'Light', fa: 'روشن' },
  accentColor: { en: 'Accent color', fa: 'رنگ تم' },
  fontSize: { en: 'Font size', fa: 'اندازهٔ فونت' },
  small: { en: 'Small', fa: 'کوچک' },
  medium: { en: 'Medium', fa: 'متوسط' },
  large: { en: 'Large', fa: 'بزرگ' },
  font: { en: 'Font', fa: 'فونت' },
  fontVazirmatn: { en: 'Vazirmatn (free)', fa: 'وزیرمتن (رایگان)' },
  fontPelak: { en: 'Pelak', fa: 'پلاک' },
  supportDeveloper: { en: 'Support the developer', fa: 'حمایت از سازنده' },
  githubProfile: { en: 'GitHub · @Alirewa', fa: 'گیت‌هاب · @Alirewa' },
  starOnGithub: { en: 'Star on GitHub to support @Alirewa', fa: 'در گیت‌هاب ستاره بده و از @Alirewa حمایت کن' },
  windowMode: { en: 'Window mode', fa: 'حالت پنجره' },
  fullscreen: { en: 'Fullscreen', fa: 'تمام‌صفحه' },
  windowed: { en: 'Windowed', fa: 'پنجره‌ای' },
  startAtLogin: { en: 'Run at Windows startup', fa: 'اجرا هنگام روشن‌شدن ویندوز' },
  startAtLoginDesc: { en: 'Launch EnglishHub automatically when Windows starts.', fa: 'اجرای خودکار EnglishHub هنگام شروع ویندوز.' },
  pronunciationSettings: { en: 'Pronunciation (Windows voice)', fa: 'تلفظ (صدای ویندوز)' },
  selectVoice: { en: 'Select voice', fa: 'انتخاب صدا' },
  systemDefault: { en: 'System default', fa: 'پیش‌فرض سیستم' },
  noEnglishVoice: { en: 'No English voice found. Install one from Windows settings.', fa: 'صدای انگلیسی پیدا نشد. از تنظیمات ویندوز یک صدای انگلیسی نصب کن.' },
  speechRate: { en: 'Speech rate', fa: 'سرعت تلفظ' },
  testPronunciation: { en: 'Test pronunciation', fa: 'تست تلفظ' },
  translatorSettings: { en: 'Translator', fa: 'مترجم' },
  translatorProvider: { en: 'Translation provider', fa: 'سرویس ترجمه' },
  providerGoogle: { en: 'Google Translate (free)', fa: 'گوگل ترنسلیت (رایگان)' },
  providerMyMemory: { en: 'MyMemory (free)', fa: 'MyMemory (رایگان)' },
  aiSettings: { en: 'AI Assistant', fa: 'دستیار هوش مصنوعی' },
  aiHelpText: {
    en: 'Works with any OpenAI-compatible API (OpenRouter, Groq, Together, etc.). Paste the base URL, your API key and a model name. Your key is stored locally only.',
    fa: 'با هر API سازگار با OpenAI کار می‌کند (OpenRouter، Groq، Together و…). آدرس پایه، کلید API و نام مدل را وارد کن. کلید فقط به‌صورت محلی ذخیره می‌شود.'
  },
  apiBaseUrl: { en: 'API base URL', fa: 'آدرس پایهٔ API' },
  apiKey: { en: 'API key', fa: 'کلید API' },
  model: { en: 'Model', fa: 'مدل' },
  saveAiSettings: { en: 'Save AI settings', fa: 'ذخیرهٔ تنظیمات AI' },
  testConnection: { en: 'Test connection', fa: 'تست اتصال' },
  aiConnected: { en: 'AI connected successfully', fa: 'اتصال AI موفق بود' },
  aiFailed: { en: 'AI connection failed', fa: 'اتصال AI ناموفق بود' },
  data: { en: 'Data', fa: 'داده‌ها' },
  dataDesc: { en: 'All your data is stored locally on this computer.', fa: 'همهٔ داده‌های تو به‌صورت محلی روی همین سیستم ذخیره می‌شوند.' },
  exportJson: { en: 'Export (copy JSON)', fa: 'خروجی گرفتن (کپی JSON)' },
  deleteAll: { en: 'Delete all data', fa: 'حذف همهٔ داده‌ها' },
  deleteConfirm: { en: 'Delete all data? This cannot be undone.', fa: 'همهٔ داده‌ها حذف شوند؟ این کار قابل بازگشت نیست.' },
  allDataDeleted: { en: 'All data deleted', fa: 'همهٔ داده‌ها حذف شد' },
  copyHint: { en: 'To copy: Ctrl+C', fa: 'برای کپی: Ctrl+C' },
  help: { en: 'Help', fa: 'راهنما' },
  helpF11: { en: 'F11 toggles fullscreen.', fa: 'کلید F11 برای تغییر حالت تمام‌صفحه.' },
  helpTranslateOnline: { en: 'Translation needs internet; pronunciation works offline.', fa: 'ترجمه به اینترنت نیاز دارد؛ تلفظ آفلاین کار می‌کند.' },
  helpFlashcards: { en: 'Flashcards are scheduled with spaced repetition.', fa: 'فلش‌کارت‌ها با تکرار فاصله‌دار زمان‌بندی می‌شوند.' },

  // weekdays
  saturday: { en: 'Saturday', fa: 'شنبه' },
  sunday: { en: 'Sunday', fa: 'یکشنبه' },
  monday: { en: 'Monday', fa: 'دوشنبه' },
  tuesday: { en: 'Tuesday', fa: 'سه‌شنبه' },
  wednesday: { en: 'Wednesday', fa: 'چهارشنبه' },
  thursday: { en: 'Thursday', fa: 'پنجشنبه' },
  friday: { en: 'Friday', fa: 'جمعه' },

  // ---------- AI view ----------
  aiNotConfigured: { en: 'AI is not configured yet.', fa: 'دستیار هوش مصنوعی هنوز تنظیم نشده است.' },
  configureInSettings: { en: 'Configure it in Settings → AI Assistant.', fa: 'از بخش تنظیمات → دستیار هوش مصنوعی آن را تنظیم کن.' },
  goToSettings: { en: 'Go to settings', fa: 'رفتن به تنظیمات' },
  chatPlaceholder: { en: 'Ask anything about English…', fa: 'هر سؤالی دربارهٔ انگلیسی بپرس…' },
  send: { en: 'Send', fa: 'ارسال' },
  thinking: { en: 'Thinking…', fa: 'در حال فکر کردن…' },
  clearChat: { en: 'Clear', fa: 'پاک کردن' },
  aiError: { en: 'AI request failed', fa: 'درخواست به AI ناموفق بود' },
  qaExplainGrammar: { en: 'Explain a grammar point', fa: 'توضیح یک نکتهٔ گرامری' },
  qaExamples: { en: 'Give example sentences', fa: 'چند جملهٔ نمونه بده' },
  qaCorrect: { en: 'Correct my writing', fa: 'نوشته‌ام را اصلاح کن' },
  qaConversation: { en: 'Practice conversation', fa: 'تمرین مکالمه' },
  aiPromptGrammar: { en: 'Explain this English grammar point simply with 3 examples: ', fa: 'این نکتهٔ گرامری انگلیسی را ساده با ۳ مثال توضیح بده: ' },
  aiPromptExamples: { en: 'Give 5 example sentences using this word: ', fa: '۵ جملهٔ نمونه با این کلمه بده: ' },
  aiPromptCorrect: { en: 'Correct the grammar and spelling of this text and explain the changes: ', fa: 'گرامر و املای این متن را اصلاح کن و تغییرات را توضیح بده: ' },
  aiPromptConversation: { en: "Let's have a short English conversation for practice. Ask me a question to start.", fa: 'بیا یک مکالمهٔ کوتاه انگلیسی برای تمرین داشته باشیم. برای شروع یک سؤال از من بپرس.' },

  windowExit: { en: 'Exit', fa: 'خروج' },
  minimize: { en: 'Minimize', fa: 'کوچک کردن' },
  toggleFullscreen: { en: 'Toggle fullscreen (F11)', fa: 'تمام‌صفحه (F11)' }
};
