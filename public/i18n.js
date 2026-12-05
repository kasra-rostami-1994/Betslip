(() => {
  'use strict';
  const STORAGE_KEY = 'betslip:language';
  const translations = {
    'فعال':'Active','تاریخچه':'History','ریسک':'Risk','آمار':'Statistics','سطل':'Trash',
    'اطلاعات کاربری':'Account','خروجی JSON':'Export JSON','ورود JSON':'Import JSON','خروج از حساب':'Sign out',
    'تنظیمات و اعلان تلگرام':'Settings and Telegram notifications','تنظیمات':'Settings','اضافه کردن بلیت':'Add bet',
    'به‌روزرسانی اطلاعات API':'Refresh API data','در حال دریافت اطلاعات منابع…':'Loading data sources…',
    'زنده و مطابق پیش‌بینی':'Live and on track','تمام‌شده و درست':'Finished — correct','اشتباه':'Incorrect',
    'زنده و نزدیک':'Live — close','شروع نشده':'Not started','نتایج بر اساس وقت قانونی (۹۰ دقیقه)':'Results are based on 90 minutes of regular time',
    'بیشترین ریسک':'Highest risk','جدیدترین':'Newest','قدیمی‌ترین':'Oldest','بیشترین ضریب':'Highest odds',
    'بیشترین برد احتمالی':'Highest potential return','انتخاب گروهی':'Bulk select','ورود':'Sign in','ثبت‌نام':'Sign up',
    'نام کاربری (انگلیسی)':'Username (English)','رمز (حداقل ۸ کاراکتر)':'Password (at least 8 characters)',
    'کد دعوت':'Invite code','ادامه':'Continue','حساب ندارید؟ ثبت‌نام':'No account? Sign up','حساب دارید؟ ورود':'Already have an account? Sign in',
    'یک بازی را از چند منبع انتخاب کنید. زمان شروع منابع باید حداکثر ۳ ساعت اختلاف داشته باشد.':'Choose the same match from multiple sources. Kickoff times must be within 3 hours of each other.',
    'جستجوی اسم تیم در منابع':'Search for a team in the sources','ثبت منابع انتخاب‌شده':'Save selected sources','انصراف':'Cancel',
    'افزودن بلیت':'Add bet','چسباندن متن بلیت (از سایت شرط‌بندی)':'Paste bet text (from a betting site)',
    'فرم دستی، بازی به بازی':'Manual form, match by match','متنی دستی (هر خط یک بازی)':'Manual text (one match per line)',
    'نام بلیت':'Bet name','سطح ریسک بلیت':'Bet risk level','بسیار امن':'Very safe','امن':'Safe','متعادل':'Balanced',
    'پرریسک':'High risk','بسیار پرریسک':'Very high risk','یادداشت (اختیاری)':'Note (optional)',
    'مبلغ (USDT)':'Stake (USDT)','ضریب کل (خالی = حاصل‌ضرب)':'Total odds (blank = product)','کش‌اوت':'Cash out',
    'تیم میزبان':'Home team','تیم میهمان':'Away team','ضریب':'Odds','مقدار':'Value','شرط':'Market',
    'افزودن این بازی به بلیت':'Add this match to the bet','ثبت بلیت':'Save bet','بستن':'Close',
    'گل میزبان':'Home goals','گل میهمان':'Away goals','دقیقه (اختیاری)':'Minute (optional)',
    'در حال انجام':'Live','پایان‌یافته (نتیجهٔ ۹۰ دقیقه)':'Finished (90-minute result)',
    'برندهٔ نهایی (برای شرط صعود)':'Advancing team (qualification market)','میزبان صعود کرد':'Home team advanced',
    'میهمان صعود کرد':'Away team advanced','ذخیره':'Save','حذف نتیجهٔ دستی':'Remove manual result',
    'بازنشانی نتیجهٔ ذخیره‌شده':'Reset saved result','پیشنهاد کش‌اوت سایت (USDT)':'Bookmaker cash-out offer (USDT)',
    'اعلان تلگرام':'Telegram notifications','توکن را از BotFather و Chat ID را از getUpdates بگیرید. بعد از ذخیره، زمان‌بند (cron) باید /api/notify را هر چند دقیقه صدا بزند.':'Get your token from BotFather and your Chat ID from getUpdates. After saving, a cron scheduler must call /api/notify every few minutes.',
    'توکن ربات':'Bot token','اعلان‌های خودکار فعال باشد':'Enable automatic notifications','شروع بازی':'Kick-off',
    'گل (با نام گل‌زن و دقیقه)':'Goal (scorer and minute)','پایان بازی':'Full time',
    'خلاصهٔ دوره‌ای: خاموش':'Periodic summary: Off','خلاصهٔ وضعیت هر ۱۵ دقیقه':'Status summary every 15 minutes',
    'خلاصهٔ وضعیت هر ۳۰ دقیقه':'Status summary every 30 minutes','خلاصهٔ وضعیت هر ساعت':'Status summary every hour',
    'پیام آزمایشی':'Test message','اجرای آزمایشی اعلان‌ها':'Run notification test','فعال‌سازی دستورات ربات':'Activate bot commands',
    'رمز اشتباه است':'Incorrect password','ذخیره نشد:':'Could not save:','خطا در اتصال به سرور یا دیتابیس:':'Server or database connection error:',
    'دریافت نتایج زنده ناموفق بود':'Could not retrieve live results','منابع':'Sources','منابع و نتایج متفاوت':'Sources disagree on the result',
    'منابع دریافت نتیجه':'Result sources','میزبان':'Home','میهمان':'Away','انتخاب دستی بازی':'Select match manually',
    'ویرایش منابع بازی':'Edit match sources','ثبت نتیجهٔ نهایی':'Enter final result','ورود دستی نتیجه':'Enter result manually',
    'تطبیق با:':'Matched with:','کلیک = ورود دستی نتیجه':'click to enter result manually','منبع: دستی':'Source: manual',
    'منبع: ذخیره‌شده':'Source: saved','پایان':'Finished','پایان ۹۰′ (وقت اضافه بود)':'Finished after 90 minutes (extra time played)',
    '۹۰′ تمام؛ وقت اضافه':'90 minutes — extra time','تعویق/لغو':'Postponed/cancelled','تعویق/لغو شده':'Postponed/cancelled',
    'زمان نامشخص':'Time unknown','در منابع نیست':'Not found in sources','در انتظار':'Pending','از دست رفته':'Lost','برنده شد':'Won',
    'بازی اشتباه (زنده)':'incorrect live match','بازی زنده':'live match','بازی‌ها':'Matches','ساخت':'Created','بایگانی':'Archived',
    'تا':'to','احتمال تقریبی':'Estimated probability','مبلغ':'Stake','برد احتمالی':'Potential return',
    'برد تسویه‌شده':'Settled return','ضریب':'Odds','درست':'correct','مطابق':'on track','نزدیک':'close',
    'بازی':'match','بازی‌ها':'matches','از':'of','ویرایش':'Edit','لغو اشتراک':'Unshare','حذف':'Delete',
    'به‌صورت خودکار بایگانی شد':'Automatically archived','بلیت‌های حذف‌شده ۳۰ روز نگه داشته می‌شوند.':'Deleted bets are kept for 30 days.',
    'خالی کردن سطل':'Empty trash','روز پیش':'days ago','روز تا حذف نهایی':'days until permanent deletion',
    'برای همیشه حذف شود؟':'Delete permanently?','بلیت به سطل زباله برود؟ (۳۰ روز قابل بازگردانی است)':'Move this bet to trash? (Can be restored for 30 days)',
    'هنوز تمام نشده؛ بایگانی شود؟':'This bet is not finished yet. Archive it anyway?',
    'بعضی از این بلیت‌ها هنوز تمام نشده‌اند؛ همه بایگانی شوند؟':'Some selected bets are not finished. Archive all of them?',
    'هیچ بازی‌ای تشخیص داده نشد؛ قالب را بررسی کنید.':'No matches were detected. Please check the format.',
    'حداقل یک بازی باید در بلیت بماند.':'At least one match must remain in the bet.',
    'حداقل یک بازی به بلیت اضافه کنید.':'Add at least one match to the bet.',
    'مقدار شرط نامعتبر است.':'Invalid market value.','نام هر دو تیم، ضریب (بزرگ‌تر از ۱) و حداقل یک شرط لازم است.':'Both team names, odds greater than 1, and at least one market are required.',
    'گل هر دو تیم را وارد کنید.':'Enter both teams’ goals.','فایل JSON معتبر نیست.':'Invalid JSON file.',
    'بلیت جدید از':'new bets from','بلیتِ فایل افزوده شود؟ (بلیت‌های تکراری نادیده گرفته می‌شوند)':'bets in the file will be imported? (Duplicates will be ignored)',
    'آخرین اجرای زمان‌بند:':'Last scheduler run:','دقیقه پیش':'minutes ago','زمان‌بند هنوز هیچ‌بار اجرا نشده؛ بدون آن اعلان خودکار ارسال نمی‌شود.':'The scheduler has not run yet. Automatic notifications will not be sent until it runs.',
    'ذخیره شد.':'Saved.','در حال اجرا…':'Running…','در حال فعال‌سازی…':'Activating…','خطا:':'Error:',
    'رویداد منابع:':'Source events:','بازی‌های بلیت‌های فعال:':'Matches in active bets:','پیام ارسال‌شده:':'Messages sent:',
    'زنده':'live','پیدا‌نشده':'not found','منبع انتخاب شده':'source selected','منبع انتخاب شده':'sources selected',
    'هنوز منبعی انتخاب نشده است.':'No sources selected yet.','موردی پیدا نشد؛ نام یا املای دیگری را جستجو کنید.':'No matches found. Try another name or spelling.',
    'زمان شروع این بازی بیش از ۳ ساعت با منابع انتخاب‌شده اختلاف دارد.':'This match’s kickoff differs from the selected sources by more than 3 hours.',
    'حداقل یک منبع را انتخاب کنید.':'Select at least one source.','لینک کپی شد:':'Link copied:',
    'لینک عمومی این بلیت غیرفعال شود؟':'Disable this bet’s public link?','برای تغییر جهت دوباره کلیک کنید':'Click again to reverse the sort order',
    'مرتب‌سازی':'Sort','بازنشانی مرتب‌سازی این جدول به حالت پیش‌فرض':'Reset this table’s sorting to default',
    'باز کردن':'Expand','جمع کردن':'Collapse','جدول':'table','برای تغییر جایگاه جدول بکشید':'Drag to rearrange this table',
    'جابجایی جدول':'Reorder table','نمودار آماری':'Statistics chart','بخش':'section',
    'تعداد بلیت‌هایی که هنوز تسویه نشده‌اند.':'Number of bets that have not been settled yet.',
    'مجموع مبلغ شرط‌های بلیت‌های فعال؛ هنوز سود قطعی نیست.':'Total stake across active bets; this is not confirmed profit.',
    'مجموع برد احتمالی ثبت‌شده برای بلیت‌های فعال؛ نتیجه تضمین‌شده نیست.':'Total potential return recorded for active bets; not guaranteed.',
    'برد احتمالی منهای مبلغ شرط؛ فقط در صورت برد همه بلیت‌ها.':'Potential return minus stake; only if every bet wins.',
    'احتمال تقریبی برد:':'Estimated chance of winning:','خوش‌بینانه است؛ حاشیهٔ سود سایت لحاظ نشده':'Optimistic estimate; bookmaker margin is not included',
    'برد در صورت نگه‌داشتن:':'Return if held:','ارزش مورد انتظار نگه‌داشتن:':'Expected value of holding:',
    'پیشنهاد کش‌اوت:':'Cash-out offer:','راهنمای تقریبی است، نه توصیهٔ مالی.':'This is an estimate, not financial advice.',
    'دقیقاً':'Exactly','گل':'goals','نتیجهٔ دقیق':'Correct score','هندیکپ':'Handicap',
    'برد':'Win','مساوی':'Draw','یا مساوی':'or draw','بدون مساوی':'Draw no bet','هر دو تیم گل می‌زنند':'Both teams to score',
    'حداقل یک تیم گل نمی‌زند':'At least one team not to score','صعود':'To qualify','کل بازی':'match result',
    'گل‌های':'Goals for','مجموع گل':'Total goals','بالای':'Over','زیر':'Under','نیم‌برد':'Half won',
    'بازگشت وجه':'Push','نیم‌باخت':'Half lost','میزان ریسک':'Risk level','ریسک بلیت':'Bet risk',
    'حساب':'Account','در معرض خطر:':'At risk:','بلیت':'bet','بلیت‌ها':'bets','برد احتمالی':'Potential return',
    'انتخاب همه':'Select all','پایان':'Done','از دست رفته':'Lost','برنده شد':'Won',
    'به‌روزرسانی':'Refresh','عدم دسترسی:':'Unavailable:','خطای نامشخص':'Unknown error',
    'در حال دریافت':'Loading','دریافت موفق':'Received successfully','آخرین به‌روزرسانی':'Last updated',
    'منابع فعال':'Active sources','نامعتبر است یا اشتراک‌گذاری آن لغو شده است.':'This link is invalid or sharing has been disabled.',
    'این لینک معتبر نیست یا اشتراک‌گذاری آن لغو شده است.':'This link is invalid or sharing has been disabled.',
    'روشن':'On','خاموش':'Off','بله':'Yes','خیر':'No'
  };
  const keys = Object.keys(translations).sort((a,b)=>b.length-a.length);
  const digitMap = {'۰':'0','۱':'1','۲':'2','۳':'3','۴':'4','۵':'5','۶':'6','۷':'7','۸':'8','۹':'9','٫':'.','٬':','};
  const toEnglish = value => {
    let out = String(value);
    for (const key of keys) out = out.split(key).join(translations[key]);
    return out.replace(/[۰-۹٫٬]/g, c => digitMap[c] || c);
  };
  let language = 'fa';
  const getLanguage = () => language;
  function translateNode(node) {
    if (language !== 'en' || !node || node.nodeType !== Node.TEXT_NODE) return;
    const parent = node.parentElement;
    if (!parent || /^(SCRIPT|STYLE|TEXTAREA|CODE|PRE)$/i.test(parent.tagName)) return;
    const original = node.nodeValue;
    const translated = toEnglish(original);
    if (translated !== original) node.nodeValue = translated;
  }
  function translateElement(root) {
    if (language !== 'en' || !root) return;
    if (root.nodeType === Node.TEXT_NODE) { translateNode(root); return; }
    if (root.nodeType !== Node.ELEMENT_NODE && root !== document) return;
    const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
    while (walker.nextNode()) translateNode(walker.currentNode);
    if (root.querySelectorAll) {
      root.querySelectorAll('[placeholder],[title],[aria-label]').forEach(el => {
        for (const attr of ['placeholder','title','aria-label']) {
          const value = el.getAttribute(attr);
          if (value) el.setAttribute(attr, toEnglish(value));
        }
      });
    }
    if (root.nodeType === Node.ELEMENT_NODE) {
      for (const attr of ['placeholder','title','aria-label']) {
        const value = root.getAttribute(attr);
        if (value) root.setAttribute(attr, toEnglish(value));
      }
    }
  }
  function setLanguage(next, persist=true) {
    language = next === 'en' ? 'en' : 'fa';
    document.documentElement.lang = language;
    document.documentElement.dir = language === 'en' ? 'ltr' : 'rtl';
    document.body.classList.toggle('lang-en', language === 'en');
    if (persist) { try { localStorage.setItem(STORAGE_KEY, language); } catch (_) {} }
    const toggle = document.getElementById('langToggle');
    if (toggle) {
      toggle.textContent = language === 'en' ? 'فارسی' : 'English';
      toggle.setAttribute('aria-label', language === 'en' ? 'Switch to Persian' : 'Switch to English');
      toggle.title = language === 'en' ? 'Switch to Persian' : 'Switch to English';
    }
    translateElement(document.body);
    window.dispatchEvent(new CustomEvent('betslip:languagechange', {detail:{language}}));
  }
  try { language = localStorage.getItem(STORAGE_KEY) === 'en' ? 'en' : 'fa'; } catch (_) {}
  const observer = new MutationObserver(records => {
    if (language !== 'en') return;
    for (const record of records) {
      if (record.type === 'characterData') translateNode(record.target);
      record.addedNodes && record.addedNodes.forEach(node => translateElement(node));
    }
  });
  observer.observe(document.body, {subtree:true,childList:true,characterData:true});
  document.getElementById('langToggle')?.addEventListener('click', () => setLanguage(language === 'en' ? 'fa' : 'en'));
  setLanguage(language, false);
  window.BetslipI18n = {getLanguage, setLanguage, translate:()=>translateElement(document.body), t:key=>translations[key]||key};
})();