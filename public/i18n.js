(() => {
  'use strict';
  const STORAGE_KEY = 'betslip:language';
  const translations = {
    'فعال':'Active','تاریخچه':'History','ریسک':'Risk','آمار':'Statistics','سطل':'Trash',
    'اطلاعات کاربری':'Account','خروجی JSON':'Export JSON','ورود JSON':'Import JSON','خروج از حساب':'Sign out',
    'تنظیمات و اعلان تلگرام':'Settings and Telegram notifications','تنظیمات':'Settings','اضافه کردن بلیت':'Add bet',
    'به‌روزرسانی اطلاعات API':'Refresh API data',
    'وضعیت API ها':'API status','در حال دریافت اطلاعات منابع…':'Loading data sources…',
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
    'روشن':'On','خاموش':'Off','بله':'Yes','خیر':'No',
    'بستن جزئیات ▴':'Hide details ▴','جزئیات بازی‌ها ▾':'Match details ▾','کپی لینک':'Copy link','اشتراک‌گذاری':'Share',
    'بازگردانی':'Restore','بایگانی':'Archive','خودکار':'Automatic','انتخاب بلیت':'Select bet','حذف فیلتر':'Clear filter',
    'فیلتر:':'Filter:','بلیتی نیست. با «+ بلیت» شروع کنید.':'No bets yet. Start with “+ Add bet”.','سطل خالی است.':'Trash is empty.',
    'دسته‌بندی':'Category','تعداد شرط':'Selections','دقت':'Accuracy','میانگین ضریب':'Average odds','تعداد بلیت':'Bets',
    'درصد برد':'Win rate','سود / زیان':'Profit / loss','در این بازه داده‌ای برای نمایش وجود ندارد.':'No data to display for this period.',
    'گروه':'groups','مرتب‌سازی:':'Sort:','تعداد':'Count','بازنشانی ترتیب':'Reset order',
    'برای این بازه هنوز بلیت تمام‌شده‌ای ثبت نشده است.':'No settled bets have been recorded for this period.',
    'هفتهٔ':'Week of','سود / زیان هر دوره':'Profit / loss per period','سود / زیان تجمعی':'Cumulative profit / loss',
    'بازده سرمایه (ROI)':'Return on investment (ROI)','مبلغ کل شرط‌ها':'Total stake','مبلغ بازگشتی':'Returned amount',
    '۷ روز اخیر':'Last 7 days','۳۰ روز اخیر':'Last 30 days','۹۰ روز اخیر':'Last 90 days','یک سال اخیر':'Last year',
    'همهٔ زمان‌ها':'All time','خودکار':'Automatic','روزانه':'Daily','هفتگی':'Weekly','ماهانه':'Monthly',
    'ستونی':'Bar','خطی':'Line','ناحیه‌ای':'Area','دسته‌بندی':'Category','تعداد شرط':'Selections',
    'تعداد بلیت':'Bets','درصد برد':'Win rate','سود / زیان':'Profit / loss','بازنشانی مرتب‌سازی این جدول به حالت پیش‌فرض':'Reset this table’s sorting to default',
    'در این بازه داده‌ای برای نمایش وجود ندارد.':'No data to display for this period.','برای این بازه هنوز بلیت تمام‌شده‌ای ثبت نشده است.':'No settled bets have been recorded for this period.',
    'بلیت تسویه‌شده':'Settled bets','برد':'Wins','باخت':'Losses','پس از کسر مبلغ شرط':'After deducting stake',
    'واحد پول حساب':'Account currency','مجموع بازگشتی':'Total returned','فقط بلیت‌های برنده':'Winning bets only',
    'میانگین ضریب بلیت‌ها':'Average bet odds','میانگین مبلغ بلیت':'Average bet stake','مجموع شرط ÷ تعداد بلیت':'Total stake ÷ number of bets',
    'میانگین بازی در بلیت':'Average matches per bet','تعداد بازی‌های هر بلیت':'Matches per bet','بهترین نتیجه':'Best result',
    'سود خالص یک بلیت':'Net profit on one bet','بدترین نتیجه':'Worst result','زیان خالص یک بلیت':'Net loss on one bet',
    'روند فعلی':'Current streak','بلیت‌های متوالی اخیر':'Consecutive recent bets','برد پیاپی':'wins in a row','باخت پیاپی':'losses in a row',
    'بیشترین برد / باخت پیاپی':'Longest win / loss streak','در بازهٔ انتخاب‌شده':'In selected period',
    'بیشترین افت سرمایه':'Maximum drawdown','از اوج سود تجمعی':'From peak cumulative profit','دقت بازی‌به‌بازی':'Selection accuracy',
    'نتیجهٔ بازی‌ها ثبت نشده':'Match results not recorded','برتری نسبت به ضرایب':'Edge over odds','شاخص‌های کلیدی':'Key metrics',
    'آمار و تحلیل':'Statistics & analysis','عملکرد بلیت‌ها و کیفیت پیش‌بینی‌ها در یک نگاه':'Bet performance and prediction quality at a glance',
    'بازهٔ زمانی':'Date range','تفکیک زمانی':'Time grouping','چیدمان جدول‌ها':'Table layout','دو ستونه':'Two columns','تک‌ستونه':'One column',
    'شاخص نمودار':'Chart metric','نوع نمودار':'Chart type','نمودار عملکرد':'Performance chart',
    'شاخص و نوع نمودار را تغییر دهید؛ برای توضیح هر شاخص روی آن مکث کنید.':'Change the metric and chart type. Hover over a metric for an explanation.',
    'مدیریت نمایش و ترتیب جدول‌ها':'Manage table visibility and order',
    'جدول‌های موردنیاز را روشن یا خاموش کنید. برای تغییر ترتیب، از دستگیرهٔ جابه‌جایی هر جدول استفاده کنید.':'Show or hide tables. Use each table’s drag handle to change the order.',
    'هیچ جدولی برای نمایش انتخاب نشده است. از بخش مدیریت جدول‌ها، جدول‌های موردنیاز را فعال کنید.':'No tables selected. Enable the tables you need in table management.',
    'بلیت‌های فعال':'Active bets','این ارقام از سود و زیان قطعی جدا هستند.':'These figures are separate from settled profit and loss.',
    'مجموع مبلغ درگیر':'Total stake committed','برد احتمالی در صورت موفقیت همه':'Potential return if all win',
    'سود احتمالی خالص در صورت برد همه':'Potential net profit if all win','بلیت فعال':'Active bet',
    'عملکرد بر اساس لیگ':'Performance by league','عملکرد بر اساس ضریب':'Performance by odds',
    'درستی بر اساس نوع بازار':'Accuracy by market type','درستی بر اساس ضریب':'Accuracy by odds',
    'عملکرد بر اساس تعداد بازی بلیت':'Performance by number of matches','عملکرد بر اساس روز هفته':'Performance by weekday',
    'عملکرد بر اساس برچسب':'Performance by tag','بدون برچسب':'Untagged','نامشخص':'Unknown',
    'یکشنبه':'Sunday','دوشنبه':'Monday','سه‌شنبه':'Tuesday','چهارشنبه':'Wednesday','پنجشنبه':'Thursday','جمعه':'Friday','شنبه':'Saturday',
    'ترکیبی':'Combined','برد/مساوی':'Win/draw','شانس دوگانه':'Double chance','مجموع گل':'Total goals',
    'گل تیمی':'Team goals','هر دو گل':'Both teams to score','گل دقیق':'Exact goals',
    'بحرانی':'Critical','نزدیک به پیش‌بینی':'Close to prediction','زنده و مطابق':'Live and on track',
    'در انتظار شروع':'Awaiting start','برنده (آمادهٔ بایگانی)':'Won (ready to archive)','باخت قطعی (تا پایان بازی)':'Lost (match finished)',
    'پای اشتباهِ زنده':'At-risk live selection','بلیت‌ها سوخته':'Bets lost','مطابق پیش‌بینی':'On track',
    'در معرض خطر:':'At risk:','بلیت فعالی نیست.':'No active bets.','بلیت فعال':'Active bet',
    'نمایش بلیت‌های شامل این بازی':'Show bets containing this match','نمایش این بلیت':'Show this bet',
    'بلیت سوخته':'Lost bet','انتخاب گروهی':'Bulk select','خروج از انتخاب':'Exit selection',
    'بلیت به‌دلیل باخت قطعی خودکار به بایگانی رفت.':'bet(s) automatically archived due to a confirmed loss.',
    'در متن':'The text says','بازی نوشته شده ولی':'matches, but','بازی تشخیص داده شد.':'matches were detected.',
    'ضریب کل (':'Total odds (',') با حاصل‌ضرب ضرایب بازی‌ها (':') do not match the product of match odds (',
    ') نمی‌خواند؛ شاید بازی‌ای جا افتاده باشد.':'). A match may be missing.',
    'نام بلیت (اختیاری؛ خالی = نام سایت شرط‌بندی)':'Bet name (optional; blank = bookmaker name)',
    'بازی را «ویرایش» یا «حذف» کنید یا بازی تازه اضافه کنید. برای محاسبهٔ خودکار ضریب از روی بازی‌ها، فیلد ضریب کل را خالی بگذارید.':'Edit or delete this match, or add a new one. Leave total odds blank to calculate them from match odds.',
    'برای هر بازی: نام تیم‌ها، ضریب و یک یا چند شرط (ترکیبی) را بزنید، سپس «افزودن این بازی».':'For each match, enter team names, odds, and one or more markets, then select “Add this match”.',
    'هر خط: Home - Away | پیش‌بینی | ضریب (کدها: 1، X، 2، 1X، X2، O2.5، U3.5، BY، T3، S2-1، Q1، 1&O2.5 …)':'Each line: Home - Away | prediction | odds (codes: 1, X, 2, 1X, X2, O2.5, U3.5, BY, T3, S2-1, Q1, 1&O2.5 …)',
    'متن بلیت را همان‌طور که از سایت کپی کرده‌اید بچسبانید؛ چند بلیت پشت‌سرهم هم قبول است.':'Paste the bet text exactly as copied from the bookmaker. Multiple consecutive bets are supported.',
    'شرط‌ها (همه باید برقرار باشند):':'Markets (all must be met):','برد میزبان':'Home win','برد میهمان':'Away win','میزبان یا مساوی':'Home or draw',
    'مساوی یا میهمان':'Draw or away','مجموع گل بالای … (مقدار: 2.5)':'Total goals over … (value: 2.5)',
    'مجموع گل زیر … (مقدار: 3.5)':'Total goals under … (value: 3.5)','گل میزبان بالای …':'Home team goals over …',
    'گل میزبان زیر …':'Home team goals under …','گل میهمان بالای …':'Away team goals over …','گل میهمان زیر …':'Away team goals under …',
    'صعود میزبان (کل بازی، با وقت اضافه و پنالتی)':'Home team to qualify (including extra time and penalties)',
    'صعود میهمان (کل بازی)':'Away team to qualify (including extra time)','تعداد دقیق کل گل … (مقدار: 3)':'Exact total goals … (value: 3)',
    'نتیجهٔ دقیق … (مقدار: 2-1)':'Correct score … (value: 2-1)','هندیکپ میزبان … (مقدار: -1.5)':'Home handicap … (value: -1.5)',
    'هندیکپ میهمان … (مقدار: +0.5)':'Away handicap … (value: +0.5)',
    'بازی به بلیت':'match to the bet','نام تیم‌ها':'team names','ضریب (بزرگ‌تر از ۱)':'odds (greater than 1)',
    'این ارقام از سود و زیان قطعی جدا هستند.':'These figures are separate from settled profit and loss.',
    'در انتظار دریافت وضعیت منابع…':'Waiting for source status…','آخرین بررسی':'Last checked',
    'سطل خالی است.':'Trash is empty.','حذف دائمی':'Delete permanently','روز تا حذف نهایی':'days until permanent deletion',
    'مبلغ پیشنهادی سایت را وارد کنید.':'Enter the bookmaker’s offer.','کش‌اوت از ارزش مورد انتظارِ نگه‌داشتن بیشتر است':'Cash-out is higher than the expected value of holding',
    'نگه‌داشتن ارزش مورد انتظار بیشتری دارد':'Holding has a higher expected value','احتمال لازم برای ارزش نگه‌داشتن:':'Win probability needed to justify holding:',
    'دریافت نتایج زنده ناموفق بود':'Failed to retrieve live results','نتایج بر اساس وقت قانونی':'Results based on regular time',
    'انتخاب گروهی':'Bulk select','فیلتر':'Filter','بازی‌های بلیت‌های فعال':'Matches in active bets',
    'در این بازه داده‌ای برای نمایش وجود ندارد.':'No data is available for this period.',
    'جزئیات بازی‌ها':'Match details','بستن جزئیات':'Hide details','کپی لینک':'Copy link','اشتراک‌گذاری':'Share',
    'بازگردانی':'Restore','بایگانی':'Archive','همهٔ برچسب‌ها':'All tags','فیلتر:':'Filter:','حذف فیلتر':'Clear filter',
    'بلیتی نیست. با «+ بلیت» شروع کنید.':'No bets yet. Start with “+ Add bet”.','سطل خالی است.':'Trash is empty.',
    'دسته‌بندی':'Category','تعداد شرط':'Selections','دقت':'Accuracy','میانگین ضریب':'Average odds','تعداد بلیت':'Bets',
    'درصد برد':'Win rate','در این بازه داده‌ای برای نمایش وجود ندارد.':'No data to display for this period.',
    'برای این بازه هنوز بلیت تمام‌شده‌ای ثبت نشده است.':'No settled bets have been recorded for this period.',
    'هفتهٔ':'Week of','سود / زیان هر دوره':'Profit / loss per period','سود / زیان تجمعی':'Cumulative profit / loss',
    'بازده سرمایه (ROI)':'Return on investment (ROI)','مبلغ کل شرط‌ها':'Total stake','مبلغ بازگشتی':'Returned amount',
    '۷ روز اخیر':'Last 7 days','۳۰ روز اخیر':'Last 30 days','۹۰ روز اخیر':'Last 90 days','یک سال اخیر':'Last year','همهٔ زمان‌ها':'All time',
    'روزانه':'Daily','هفتگی':'Weekly','ماهانه':'Monthly','ستونی':'Bar','خطی':'Line','ناحیه‌ای':'Area',
    'بلیت تسویه‌شده':'Settled bets','پس از کسر مبلغ شرط':'After deducting stake','واحد پول حساب':'Account currency',
    'مجموع بازگشتی':'Total returned','فقط بلیت‌های برنده':'Winning bets only','میانگین ضریب بلیت‌ها':'Average bet odds',
    'میانگین مبلغ بلیت':'Average bet stake','مجموع شرط ÷ تعداد بلیت':'Total stake ÷ number of bets',
    'میانگین بازی در بلیت':'Average matches per bet','تعداد بازی‌های هر بلیت':'Matches per bet','بهترین نتیجه':'Best result',
    'سود خالص یک بلیت':'Net profit on one bet','بدترین نتیجه':'Worst result','زیان خالص یک بلیت':'Net loss on one bet',
    'روند فعلی':'Current streak','بلیت‌های متوالی اخیر':'Consecutive recent bets','برد پیاپی':'wins in a row','باخت پیاپی':'losses in a row',
    'بیشترین برد / باخت پیاپی':'Longest win / loss streak','در بازهٔ انتخاب‌شده':'In selected period','بیشترین افت سرمایه':'Maximum drawdown',
    'از اوج سود تجمعی':'From peak cumulative profit','دقت بازی‌به‌بازی':'Selection accuracy','نتیجهٔ بازی‌ها ثبت نشده':'Match results not recorded',
    'برتری نسبت به ضرایب':'Edge over odds','شاخص‌های کلیدی':'Key metrics','آمار و تحلیل':'Statistics & analysis',
    'عملکرد بلیت‌ها و کیفیت پیش‌بینی‌ها در یک نگاه':'Bet performance and prediction quality at a glance',
    'بازهٔ زمانی':'Date range','تفکیک زمانی':'Time grouping','چیدمان جدول‌ها':'Table layout','دو ستونه':'Two columns','تک‌ستونه':'One column',
    'شاخص نمودار':'Chart metric','نوع نمودار':'Chart type','نمودار عملکرد':'Performance chart',
    'شاخص و نوع نمودار را تغییر دهید؛ برای توضیح هر شاخص روی آن مکث کنید.':'Change the metric and chart type. Hover over a metric for an explanation.',
    'مدیریت نمایش و ترتیب جدول‌ها':'Manage table visibility and order',
    'جدول‌های موردنیاز را روشن یا خاموش کنید. برای تغییر ترتیب، از دستگیرهٔ جابه‌جایی هر جدول استفاده کنید.':'Show or hide tables. Use each table’s drag handle to change the order.',
    'هیچ جدولی برای نمایش انتخاب نشده است. از بخش مدیریت جدول‌ها، جدول‌های موردنیاز را فعال کنید.':'No tables selected. Enable the tables you need in table management.',
    'بلیت‌های فعال':'Active bets','این ارقام از سود و زیان قطعی جدا هستند.':'These figures are separate from settled profit and loss.',
    'مجموع مبلغ درگیر':'Total stake committed','برد احتمالی در صورت موفقیت همه':'Potential return if all win',
    'سود احتمالی خالص در صورت برد همه':'Potential net profit if all win','عملکرد بر اساس لیگ':'Performance by league',
    'عملکرد بر اساس ضریب':'Performance by odds','درستی بر اساس نوع بازار':'Accuracy by market type',
    'عملکرد بر اساس تعداد بازی بلیت':'Performance by number of matches','عملکرد بر اساس روز هفته':'Performance by weekday',
    'عملکرد بر اساس برچسب':'Performance by tag','بدون برچسب':'Untagged','نامشخص':'Unknown',
    'یکشنبه':'Sunday','دوشنبه':'Monday','سه‌شنبه':'Tuesday','چهارشنبه':'Wednesday','پنجشنبه':'Thursday','جمعه':'Friday','شنبه':'Saturday',
    'ترکیبی':'Combined','برد/مساوی':'Win/draw','شانس دوگانه':'Double chance','گل تیمی':'Team goals','هر دو گل':'Both teams to score','گل دقیق':'Exact goals',
    'بحرانی':'Critical','نزدیک به پیش‌بینی':'Close to prediction','زنده و مطابق':'Live and on track','در انتظار شروع':'Awaiting start',
    'برنده (آمادهٔ بایگانی)':'Won (ready to archive)','باخت قطعی (تا پایان بازی)':'Lost (match finished)',
    'پای اشتباهِ زنده':'At-risk live selection','بلیت‌ها سوخته':'Bets lost','مطابق پیش‌بینی':'On track',
    'نمایش بلیت‌های شامل این بازی':'Show bets containing this match','نمایش این بلیت':'Show this bet','بلیت سوخته':'Lost bet',
    'در متن':'The text says','بازی نوشته شده ولی':'matches, but','بازی تشخیص داده شد.':'matches were detected.',
    'نام بلیت (اختیاری؛ خالی = نام سایت شرط‌بندی)':'Bet name (optional; blank = bookmaker name)',
    'بازی را «ویرایش» یا «حذف» کنید یا بازی تازه اضافه کنید. برای محاسبهٔ خودکار ضریب از روی بازی‌ها، فیلد ضریب کل را خالی بگذارید.':'Edit or delete this match, or add a new one. Leave total odds blank to calculate them from match odds.',
    'برای هر بازی: نام تیم‌ها، ضریب و یک یا چند شرط (ترکیبی) را بزنید، سپس «افزودن این بازی».':'For each match, enter team names, odds, and one or more markets, then select “Add this match”.',
    'هر خط: Home - Away | پیش‌بینی | ضریب (کدها: 1، X، 2، 1X، X2، O2.5، U3.5، BY، T3، S2-1، Q1، 1&O2.5 …)':'Each line: Home - Away | prediction | odds (codes: 1, X, 2, 1X, X2, O2.5, U3.5, BY, T3, S2-1, Q1, 1&O2.5 …)',
    'متن بلیت را همان‌طور که از سایت کپی کرده‌اید بچسبانید؛ چند بلیت پشت‌سرهم هم قبول است.':'Paste the bet text exactly as copied from the bookmaker. Multiple consecutive bets are supported.',
    'شرط‌ها (همه باید برقرار باشند):':'Markets (all must be met):','برد میزبان':'Home win','برد میهمان':'Away win','میزبان یا مساوی':'Home or draw',
    'مساوی یا میهمان':'Draw or away','مجموع گل بالای … (مقدار: 2.5)':'Total goals over … (value: 2.5)',
    'مجموع گل زیر … (مقدار: 3.5)':'Total goals under … (value: 3.5)','گل میزبان بالای …':'Home team goals over …',
    'گل میزبان زیر …':'Home team goals under …','گل میهمان بالای …':'Away team goals over …','گل میهمان زیر …':'Away team goals under …',
    'صعود میزبان (کل بازی، با وقت اضافه و پنالتی)':'Home team to qualify (including extra time and penalties)',
    'صعود میهمان (کل بازی)':'Away team to qualify (including extra time)','تعداد دقیق کل گل … (مقدار: 3)':'Exact total goals … (value: 3)',
    'نتیجهٔ دقیق … (مقدار: 2-1)':'Correct score … (value: 2-1)','هندیکپ میزبان … (مقدار: -1.5)':'Home handicap … (value: -1.5)',
    'هندیکپ میهمان … (مقدار: +0.5)':'Away handicap … (value: +0.5)',
    'در انتظار دریافت وضعیت منابع…':'Waiting for source status…','آخرین بررسی':'Last checked','مبلغ پیشنهادی سایت را وارد کنید.':'Enter the bookmaker’s offer.',
    'کش‌اوت از ارزش مورد انتظارِ نگه‌داشتن بیشتر است':'Cash-out is higher than the expected value of holding',
    'نگه‌داشتن ارزش مورد انتظار بیشتری دارد':'Holding has a higher expected value',
    'احتمال لازم برای ارزش نگه‌داشتن:':'Win probability needed to justify holding:',
    'رویداد منابع:':'Source events:','بازی‌های بلیت‌های فعال:':'Matches in active bets:','پیام ارسال‌شده:':'Messages sent:',
    'پایان (دستی)':'Finished (manual)','زنده (دستی)':'Live (manual)','عدم دسترسی:':'Unavailable:','بلیت فعالی نیست.':'No active bets.',
    'نتایج بر اساس وقت قانونی':'Results based on regular time','بلیت‌های حذف‌شده ۳۰ روز نگه داشته می‌شوند.':'Deleted bets are kept for 30 days.',
    'پایان':'Finished','زنده':'Live','تعویق/لغو':'Postponed/cancelled',
    'ماشین‌حساب کش‌اوت · ':'Cash-out calculator · ','انتخاب منابع':'Select sources',
    'برای همیشه حذف شود؟':'Delete permanently?','بلیت به سطل زباله برود؟ (۳۰ روز قابل بازگردانی است)':'Move this bet to trash? (It can be restored for 30 days)',
    'هنوز تمام نشده؛ بایگانی شود؟':'This bet is not finished. Archive it anyway?',
    'بعضی از این بلیت‌ها هنوز تمام نشده‌اند؛ همه بایگانی شوند؟':'Some selected bets are not finished. Archive all of them?',
    'لینک عمومی این بلیت غیرفعال شود؟':'Disable this bet’s public link?','حداقل یک بازی باید در بلیت بماند.':'At least one match must remain in the bet.',
    'حداقل یک بازی به بلیت اضافه کنید.':'Add at least one match to the bet.','هیچ بازی‌ای تشخیص داده نشد؛ قالب را بررسی کنید.':'No matches detected. Please check the format.',
    'با همین حالت ثبت شود؟':'Save anyway?','گل هر دو تیم را وارد کنید.':'Enter both teams’ goals.',
    'زمان شروع این بازی بیش از ۳ ساعت با منابع انتخاب‌شده اختلاف دارد.':'This match kickoff differs from the selected sources by more than 3 hours.',
    'حداقل یک منبع را انتخاب کنید.':'Select at least one source.','لینک:':'Link:',
    'بلیت به‌دلیل باخت قطعی خودکار به بایگانی رفت.':'bet(s) automatically archived due to a confirmed loss.',
    'سود / زیان':'Profit / loss','برد احتمالی':'Potential return','احتمال تقریبی':'Estimated probability',
    'برندهٔ نهایی (برای شرط صعود)':'Advancing team (qualification market)','میزبان صعود کرد':'Home team advanced','میهمان صعود کرد':'Away team advanced',
    'حذف دائمی':'Delete permanently','آخرین اجرای زمان‌بند:':'Last scheduler run:','زمان‌بند هنوز هیچ‌بار اجرا نشده؛ بدون آن اعلان خودکار ارسال نمی‌شود.':'The scheduler has not run yet. Automatic notifications will not be sent until it runs.',
    'حساب ندارید؟ ثبت‌نام':'No account? Sign up','حساب دارید؟ ورود':'Already have an account? Sign in',
    'توکن ذخیره شده؛ برای تغییر، توکن جدید را وارد کنید':'Token saved. Enter a new token to replace it',
    'رویداد منابع:':'Source events:','بازی‌های بلیت‌های فعال:':'Matches in active bets:','پیام ارسال‌شده:':'Messages sent:',
    'پایان ۹۰′ (وقت اضافه بود)':'Finished after 90 minutes (extra time played)','۹۰′ تمام؛ وقت اضافه':'90 minutes — extra time',
    'تطبیق با:':'Matched with:','انتخاب دستی بازی':'Select match manually','ویرایش منابع بازی':'Edit match sources',
    'ثبت نتیجهٔ نهایی':'Enter final result','منبع: دستی':'Source: manual','منبع: ذخیره‌شده':'Source: saved',
    'میزبان':'Home','میهمان':'Away','در منابع نیست':'Not found in sources','زمان نامشخص':'Time unknown',
    'منابع و نتایج متفاوت':'Sources disagree on the result','منابع دریافت نتیجه':'Result sources',
    'در انتظار دریافت وضعیت منابع…':'Waiting for source status…','در حال دریافت اطلاعات منابع…':'Loading data sources…',
    'بلیت فعالی نیست.':'No active bets.','بلیتی نیست. با «+ بلیت» شروع کنید.':'No bets yet. Start with “+ Add bet”.',
    'دریافت نتایج زنده ناموفق بود':'Failed to retrieve live results','خطا در اتصال به سرور یا دیتابیس:':'Server or database connection error:',
    'رمز اشتباه است':'Incorrect password','ذخیره نشد:':'Could not save:','فایل JSON معتبر نیست.':'Invalid JSON file.',
    '+ شرط':'+ Market','شرط‌ها':'Markets','شرط':'Market','ثبت‌نام':'Sign up','ورود':'Sign in',
    'نام بلیت':'Bet name','سطح ریسک بلیت':'Bet risk level','یادداشت (اختیاری)':'Note (optional)',
    'رمز (حداقل ۸ کاراکتر)':'Password (at least 8 characters)','ضریب کل (خالی = حاصل‌ضرب)':'Total odds (blank = product)',
    'پیشنهاد کش‌اوت سایت (USDT)':'Bookmaker cash-out offer (USDT)','دقیقه (اختیاری)':'Minute (optional)',
    'گل میزبان':'Home goals','گل میهمان':'Away goals','تیم میزبان':'Home team','تیم میهمان':'Away team',
    'میزبان صعود کرد':'Home team advanced','میهمان صعود کرد':'Away team advanced',
    'انتخاب گروهی':'Bulk select','بیشترین برد احتمالی':'Highest potential return','بیشترین ضریب':'Highest odds',
    'نتایج بر اساس وقت قانونی (۹۰ دقیقه)':'Results are based on 90 minutes of regular time',
    'توکن ذخیره شده؛ برای تغییر، توکن جدید را وارد کنید':'Token saved. Enter a new token to replace it',
    'حساب ندارید؟ ثبت‌نام':'No account? Sign up','حساب دارید؟ ورود':'Already have an account? Sign in',
    'به‌روزرسانی اطلاعات API':'Refresh API data','در حال دریافت اطلاعات منابع…':'Loading data sources…',
    'انتخاب منابع':'Select sources','انصراف':'Cancel','ثبت منابع انتخاب‌شده':'Save selected sources',
    'افزودن این بازی به بلیت':'Add this match to the bet','ثبت بلیت':'Save bet','بستن':'Close',
    'برد ':'Win ','گل‌های ':'Goals for ','مجموع گل ':'Total goals ','صعود ':'To qualify ','هندیکپ ':'Handicap ',
    'بالای ':'Over ','زیر ':'Under ','دقیقاً ':'Exactly ','نتیجهٔ دقیق ':'Correct score ',
    '۱ بازی':'1 match','۲ تا ۳ بازی':'2 to 3 matches','۴ تا ۵ بازی':'4 to 5 matches','۶ بازی و بیشتر':'6 or more matches',
    'زیر 1.20':'Under 1.20','1.20 تا 1.49':'1.20 to 1.49','1.50 تا 1.99':'1.50 to 1.99','2.00 به بالا':'2.00 and above',
    'پایان (دستی)':'Finished (manual)','زنده (دستی)':'Live (manual)','بازی اشتباه (زنده)':'incorrect live match',
    'بازی زنده':'live match','بازی‌ها':'matches','بازی':'match','از دست رفته':'Lost','برنده شد':'Won',
    'در انتظار':'Pending','تعویق/لغو شده':'Postponed/cancelled','میزبان':'Home','میهمان':'Away',
    'تعداد بلیت‌هایی که نتیجه نهایی آن‌ها برد یا باخت ثبت شده و در محاسبات این بازه قرار گرفته‌اند.':'Number of bets with a recorded win or loss included in this date range.',
    'تعداد بلیت‌های برنده تقسیم بر کل بلیت‌های تسویه‌شده، ضربدر ۱۰۰. این شاخص در سطح بلیت محاسبه می‌شود، نه تک‌تک بازی‌ها.':'Winning bets divided by all settled bets, multiplied by 100. This metric is calculated per bet, not per individual match.',
    'مجموع مبالغ بازگشتی بلیت‌های برنده منهای مجموع مبلغ شرط بلیت‌های تسویه‌شده.':'Total returns from winning bets minus the total stakes of settled bets.',
    'بازده سرمایه: سود یا زیان خالص تقسیم بر کل مبلغ شرط، ضربدر ۱۰۰. امکان مقایسه عملکرد در بازه‌هایی با مبالغ شرط متفاوت را می‌دهد.':'Return on investment: net profit or loss divided by total stake, multiplied by 100. It allows comparison across periods with different stake amounts.',
    'برتری نسبت به احتمال ضمنی ضرایب: ':'Edge over the implied probability of odds: ','واحد درصد':'percentage points',
    'برای محاسبه به نتایج بازی‌های بایگانی‌شده نیاز است.':'Archived match results are required for this calculation.',
    'نرخ موفقیت بلیت‌ها':'Bet success rate','سود خالص ÷ مجموع شرط':'Net profit ÷ total stake',
    'مجموع شرط':'Total stake','مجموع شرط‌ها':'Total stakes','میانگین مبلغ بلیت':'Average bet stake',
    'تعداد بلیت‌های فعال؛ هنوز سود قطعی نیست.':'Active bets; this is not confirmed profit.',
    'نمای کلی عملکرد بلیت‌های تسویه‌شده؛ برای معنی هر شاخص روی کارت مکث کنید.':'Overview of settled bet performance. Hover over each metric for an explanation.',
    'برای توضیح هر شاخص روی کارت مکث کنید.':'Hover over each metric for an explanation.',
    'بازهٔ زمانی':'Date range','بازه‌های زمانی':'time periods','بلیت تسویه‌شده':'Settled bet',
    'سود / زیان':'Profit / loss','درصد برد':'Win rate','مجموع بازگشتی':'Total returned',
    'تعداد انتخاب':'Selections','بلیت‌های فعال':'Active bets','بلیت حذف‌شده':'Deleted bet',
    'پایان‌یافته':'Finished','تمام‌شده':'Finished','شروع نشده':'Not started','شروع‌نشده':'Not started',
    'بلیت‌های حذف‌شده ۳۰ روز نگه داشته می‌شوند.':'Deleted bets are kept for 30 days.',
    'روز پیش':'days ago','روز تا حذف نهایی':'days until permanent deletion',
    'بازی‌های شامل این بلیت':'Matches in this bet','نتیجهٔ نهایی':'Final result',
    'مقدار شرط نامعتبر است.':'Invalid market value.','نام هر دو تیم، ضریب (بزرگ‌تر از ۱) و حداقل یک شرط لازم است.':'Both team names, odds greater than 1, and at least one market are required.',
    'زمان شروع این بازی بیش از ۳ ساعت با منابع انتخاب‌شده اختلاف دارد.':'This match kickoff differs from the selected sources by more than 3 hours.',
    'هنوز منبعی انتخاب نشده است.':'No sources selected yet.','موردی پیدا نشد؛ نام یا املای دیگری را جستجو کنید.':'No matches found. Try another name or spelling.',
    'این لینک معتبر نیست یا اشتراک‌گذاری آن لغو شده است.':'This link is invalid or sharing has been disabled.',
    'خلاصهٔ وضعیت هر ۱۵ دقیقه':'Status summary every 15 minutes','خلاصهٔ وضعیت هر ۳۰ دقیقه':'Status summary every 30 minutes',
    'خلاصهٔ وضعیت هر ساعت':'Status summary every hour','خلاصهٔ دوره‌ای: خاموش':'Periodic summary: Off',
    'گل (با نام گل‌زن و دقیقه)':'Goal (scorer and minute)','شروع بازی':'Kick-off','پایان بازی':'Full time',
    'در حال فعال‌سازی…':'Activating…','در حال اجرا…':'Running…','پیام آزمایشی':'Test message',
    'اجرای آزمایشی اعلان‌ها':'Run notification test','فعال‌سازی دستورات ربات':'Activate bot commands',
    'اطلاعات کاربری':'Account','تنظیمات':'Settings','اضافه کردن بلیت':'Add bet',
    'زنده و مطابق پیش‌بینی':'Live and on track','تمام‌شده و درست':'Finished — correct','زنده و نزدیک':'Live — close',
    'اشتباه':'Incorrect','شروع نشده':'Not started','در انتظار':'Pending','در انتظار شروع':'Awaiting start',
    'منابع':'Sources','منابع دریافت نتیجه':'Result sources','منابع و نتایج متفاوت':'Sources disagree on the result',
    'ثبت نتیجهٔ نهایی':'Enter final result','انتخاب دستی بازی':'Select match manually','ویرایش منابع بازی':'Edit match sources',
    'مرتب‌سازی':'Sort','برای تغییر جهت دوباره کلیک کنید':'Click again to reverse the sort order',
    'باز کردن':'Expand','جمع کردن':'Collapse','جدول':'table','بخش':'section',
    'بحرانی':'Critical','نزدیک':'Close','در انتظار':'Pending',
    'مطابق پیش‌بینی':'On track','تمام‌شده و درست':'Finished — correct','بلیت‌ها سوخته':'Bets lost',
    'عدم دسترسی:':'Unavailable:','دریافت موفق':'Received successfully'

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
  const originalText = new WeakMap();
  const originalAttributes = new WeakMap();
  const appliedAttributes = new WeakMap();
  const userDataSelector = '.match-ticket-team b,.team-side b,.league-name,.country-name,.round-name,.user-content,.bet-title,.bet h2,.nm,#ovt,#mt';
  function translateNode(node) {
    if (!node || node.nodeType !== Node.TEXT_NODE) return;
    const parent = node.parentElement;
    if (!parent || /^(SCRIPT|STYLE|TEXTAREA|CODE|PRE)$/i.test(parent.tagName) || parent.closest(userDataSelector)) return;
    if (!originalText.has(node)) originalText.set(node, node.nodeValue);
    const original = originalText.get(node);
    if (parent.closest('.stats-name') && !translations[original.trim()]) return;
    const translated = language === 'en' ? toEnglish(original) : original;
    if (node.nodeValue !== translated) node.nodeValue = translated;
  }
  function translateElement(root) {
    if (!root) return;
    if (root.nodeType === Node.TEXT_NODE) { translateNode(root); return; }
    if (root.nodeType !== Node.ELEMENT_NODE && root !== document) return;
    const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
    while (walker.nextNode()) translateNode(walker.currentNode);
    const elements = [];
    if (root.nodeType === Node.ELEMENT_NODE) elements.push(root);
    if (root.querySelectorAll) elements.push(...root.querySelectorAll('[placeholder],[title],[aria-label],[data-tip]'));
    for (const el of elements) {
      let saved = originalAttributes.get(el);
      if (!saved) { saved = {}; originalAttributes.set(el, saved); }
      for (const attr of ['placeholder','title','aria-label','data-tip']) {
        const value = el.getAttribute(attr);
        if (value && saved[attr] === undefined) saved[attr] = value;
        if (saved[attr] !== undefined) {
          const next = language === 'en' ? toEnglish(saved[attr]) : saved[attr];
          let applied = appliedAttributes.get(el); if (!applied) { applied = {}; appliedAttributes.set(el, applied); }
          applied[attr] = next;
          if (el.getAttribute(attr) !== next) el.setAttribute(attr, next);
        }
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
    if (toggle) toggle.textContent = language === 'en' ? 'فارسی' : 'English';
    translateElement(document.body);
    if (toggle) {
      const label = language === 'en' ? 'Switch to Persian' : 'Switch to English';
      toggle.setAttribute('aria-label', label);
      toggle.title = label;
      let saved=originalAttributes.get(toggle);if(!saved){saved={};originalAttributes.set(toggle,saved)}
      saved['aria-label']=label;saved.title=label;
      let applied=appliedAttributes.get(toggle);if(!applied){applied={};appliedAttributes.set(toggle,applied)}
      applied['aria-label']=label;applied.title=label;
    }
    window.dispatchEvent(new CustomEvent('betslip:languagechange', {detail:{language}}));
  }
  try { language = localStorage.getItem(STORAGE_KEY) === 'en' ? 'en' : 'fa'; } catch (_) {}
  const nativeAlert = window.alert.bind(window), nativeConfirm = window.confirm.bind(window), nativePrompt = window.prompt.bind(window);
  window.alert = message => nativeAlert(language === 'en' ? toEnglish(message) : message);
  window.confirm = message => nativeConfirm(language === 'en' ? toEnglish(message) : message);
  window.prompt = (message, value) => nativePrompt(language === 'en' ? toEnglish(message) : message, value);
  const observer = new MutationObserver(records => {
    for (const record of records) {
      if (record.type === 'characterData') translateNode(record.target);
      if (record.type === 'attributes') {
        const el=record.target,attr=record.attributeName,applied=appliedAttributes.get(el);
        if (!applied || applied[attr] !== el.getAttribute(attr)) {
          let saved=originalAttributes.get(el); if(!saved){saved={};originalAttributes.set(el,saved)}
          saved[attr]=el.getAttribute(attr);
          translateElement(el);
        }
      }
      record.addedNodes && record.addedNodes.forEach(node => translateElement(node));
    }
  });
  observer.observe(document.body, {subtree:true,childList:true,characterData:true,attributes:true,attributeFilter:['placeholder','title','aria-label','data-tip']});
  document.getElementById('langToggle')?.addEventListener('click', () => setLanguage(language === 'en' ? 'fa' : 'en'));
  setLanguage(language, false);
  window.BetslipI18n = {getLanguage, setLanguage, translate:()=>translateElement(document.body), t:key=>translations[key]||key};
})();