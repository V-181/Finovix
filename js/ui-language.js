(() => {
  const key = "finovix.uiLanguage";
  const languages = { en: "English", hi: "हिन्दी", ta: "தமிழ்", gu: "ગુજરાતી", mr: "मराठी" };
  let language = "en";
  try {
    const saved = localStorage.getItem(key);
    if (Object.hasOwn(languages, saved)) language = saved;
  } catch {}
  const hindi = new Map(`
Cash flow|नकदी प्रवाह
Chart range|चार्ट की अवधि
Financial health|वित्तीय स्थिति
out of 100|100 में से
Explain score|स्कोर की जानकारी
Total balance|कुल शेष राशि
Monthly income|मासिक आय
Monthly expenses|मासिक खर्च
Total savings|कुल बचत
vs last month|पिछले महीने की तुलना में
Recent transactions|हाल के लेन-देन
30-day cash flow forecast|30 दिनों का नकदी प्रवाह अनुमान
Spending by category|श्रेणी के अनुसार खर्च
Analysis month|विश्लेषण का महीना
Monthly budgets|मासिक बजट
Limits renew each month.|सीमाएँ हर महीने रीसेट होती हैं।
Tell us what to call you.|अपना नाम बताएँ।
Enter a valid 10-digit mobile number.|10 अंकों का मान्य मोबाइल नंबर दर्ज करें।
Use a password between 8 and 128 characters.|8 से 128 अक्षरों का पासवर्ड चुनें।
Enter your password.|अपना पासवर्ड दर्ज करें।
Something went wrong. Please try again.|कुछ गलत हुआ। फिर कोशिश करें।
Password recovery is temporarily unavailable.|पासवर्ड वापस पाने की सुविधा अभी उपलब्ध नहीं है।
Savings growth curve compared with the money you put in|जमा राशि और बचत की बढ़त का चार्ट
Illustration at 12% a year, compounded monthly. Not a promise of returns.|यह उदाहरण 12% वार्षिक दर और मासिक चक्रवृद्धि पर आधारित है। वास्तविक रिटर्न अलग हो सकता है।
Symbol (e.g. TCS)|शेयर प्रतीक (जैसे TCS)
Go|देखें
Remove|हटाएँ
No transactions|कोई लेन-देन नहीं
No upcoming payments|कोई आगामी भुगतान नहीं
Cloud save failed. Check your connection before leaving this page.|क्लाउड में सहेजा नहीं जा सका। पेज छोड़ने से पहले इंटरनेट कनेक्शन जाँचें।
Forgot password?|पासवर्ड भूल गए?
Dashboard|डैशबोर्ड
Transactions|लेन-देन
My Plans|मेरी योजनाएँ
Spending Analytics|खर्च का विश्लेषण
Savings Goals|बचत के लक्ष्य
Investment Insights|निवेश की जानकारी
Notifications|सूचनाएँ
Settings|सेटिंग्स
Profile|प्रोफ़ाइल
Cash Flow Forecast|नकदी प्रवाह का अनुमान
Scam Alerts|धोखाधड़ी की चेतावनियाँ
Business News|व्यापार समाचार
Personal Finance|व्यक्तिगत वित्त
Local AI|स्थानीय एआई
Demo Workspace|डेमो कार्यक्षेत्र
Preferences|प्राथमिकताएँ
Interface language|इंटरफ़ेस की भाषा
Reply language|जवाब की भाषा
Automatic|स्वचालित
Cloud workspace|क्लाउड कार्यक्षेत्र
Install FINOVIX|FINOVIX इंस्टॉल करें
Install app|ऐप इंस्टॉल करें
Export JSON|JSON निर्यात करें
Import JSON|JSON आयात करें
Export CSV|CSV निर्यात करें
Import CSV|CSV आयात करें
Reset demo data|डेमो डेटा रीसेट करें
Start empty|खाली खाते से शुरू करें
Changing currency relabels amounts without conversion.|मुद्रा बदलने से केवल उसका चिह्न बदलता है। रकम का रूपांतरण नहीं होता।
Your financial records are saved to your signed-in FINOVIX account in MongoDB. Export a backup before deleting your account or leaving the service.|आपके वित्तीय रिकॉर्ड MongoDB में आपके FINOVIX खाते में सहेजे जाते हैं। खाता हटाने या सेवा छोड़ने से पहले बैकअप निर्यात करें।
Change|बदलें
Theme|थीम
Toggle theme|थीम बदलें
Toggle navigation|मेनू खोलें या बंद करें
Switch theme|थीम बदलें
Switch to light theme|हल्की थीम चुनें
Switch to dark theme|गहरी थीम चुनें
Dark|गहरी
Light|हल्की
System|सिस्टम
Currency|मुद्रा
Search|खोजें
Search transactions|लेन-देन खोजें
Pages and records|पेज और रिकॉर्ड
Sign out|साइन आउट करें
Sign in|साइन इन करें
Create account|खाता बनाएँ
Welcome back|फिर से स्वागत है
Start your money plan|अपनी वित्तीय योजना शुरू करें
Create your secure FINOVIX account.|अपना सुरक्षित FINOVIX खाता बनाएँ।
Sign in to your personal finance workspace.|अपने व्यक्तिगत वित्त कार्यक्षेत्र में साइन इन करें।
Pick up where your budget left off.|अपना बजट वहीं से जारी रखें जहाँ छोड़ा था।
Account|खाता
Your name|आपका नाम
Phone number|फ़ोन नंबर
Password|पासवर्ड
At least 8 characters|कम से कम 8 अक्षर
Show password|पासवर्ड दिखाएँ
Hide password|पासवर्ड छिपाएँ
Show|दिखाएँ
Hide|छिपाएँ
Keep me signed in|मुझे साइन इन रखें
Forgot password?|पासवर्ड भूल गए?
One moment…|एक क्षण…
or|या
Explore with a guest session|अतिथि के रूप में देखें
Skip to sign in|सीधे साइन इन पर जाएँ
About FINOVIX|FINOVIX के बारे में
Your money, your intelligence|आपका पैसा, आपकी समझ
Know where every rupee goes.|जानें कि हर रुपया कहाँ जाता है।
Track spending, set budgets and see your cash flow before it happens, so every rupee has a job before it leaves.|अपने खर्च पर नज़र रखें, बजट बनाएँ और पहले से जानें कि आपका पैसा कब आएगा और कहाँ खर्च होगा।
Your account and financial records are stored in your FINOVIX workspace. Sign out when using a shared device.|आपका खाता और वित्तीय रिकॉर्ड FINOVIX कार्यक्षेत्र में सहेजे जाते हैं। साझा डिवाइस पर काम पूरा होने के बाद साइन आउट करें।
Save each month|हर महीने बचाएँ
In 10 years, about|10 वर्षों में, लगभग
What you put in|आपकी जमा राशि
Growth over time|समय के साथ बढ़त
Monthly savings amount|मासिक बचत राशि
Habits|आदतें
Habit|आदत
Account-based cloud storage|खाते से जुड़ा क्लाउड स्टोरेज
Budgets with early warnings|समय से पहले चेतावनी देने वाले बजट
Cash-flow forecasts|नकदी प्रवाह के अनुमान
Income|आय
Expense|खर्च
Expenses|खर्च
Balance|शेष राशि
Net cash flow|शुद्ध नकदी प्रवाह
Amount|राशि
Date|तारीख
Type|प्रकार
Category|श्रेणी
Name|नाम
Title|नाम
Save|सहेजें
Edit|संपादित करें
Delete|हटाएँ
Cancel|रद्द करें
Confirm|पुष्टि करें
Clear|साफ़ करें
Close|बंद करें
Choose file|फ़ाइल चुनें
Edit profile|प्रोफ़ाइल संपादित करें
Edit expected payment|अपेक्षित भुगतान संपादित करें
Add transaction|लेन-देन जोड़ें
Add expected payment|अपेक्षित भुगतान जोड़ें
Add investment|निवेश जोड़ें
Add budget|बजट जोड़ें
Add goal|लक्ष्य जोड़ें
+ Add budget|+ बजट जोड़ें
+ Contribute|+ योगदान दें
Budget|बजट
Budgets|बजट
Food|खाना
Shopping|खरीदारी
Transport|यातायात
Entertainment|मनोरंजन
Education|शिक्षा
Healthcare|स्वास्थ्य सेवा
Bills|बिल
Others|अन्य
Monthly spending|मासिक खर्च
Monthly payment reminder|मासिक भुगतान अनुस्मारक
View all →|सभी देखें →
Open forecast|अनुमान खोलें
Open cash flow forecast|नकदी प्रवाह का अनुमान खोलें
Projected cash balance|अनुमानित नकदी शेष
Starting cash|शुरुआती नकदी
Current plan|वर्तमान योजना
Lowest balance|सबसे कम शेष राशि
Day 30 balance|30वें दिन की शेष राशि
View daily balances and payments|दैनिक शेष और भुगतान देखें
What-if|वैकल्पिक स्थिति
What-if simulator|वैकल्पिक स्थिति का अनुमान
Test a change|बदलाव आज़माएँ
Add an extra purchase|एक अतिरिक्त खरीद जोड़ें
Purchase amount|खरीद राशि
Scenario date|वैकल्पिक तारीख
Run scenario|अनुमान देखें
Try a scenario|विकल्प आज़माएँ
Clear scenario|विकल्प हटाएँ
Original forecast|मूल अनुमान
Scenario forecast|बदलाव के बाद का अनुमान
Lowest end-of-day balance|दिन के अंत में सबसे कम शेष
Change in lowest balance|सबसे कम शेष में बदलाव
Expected payments|अपेक्षित भुगतान
No payments|कोई भुगतान नहीं
No upcoming payments yet.|अभी कोई आगामी भुगतान नहीं है।
No projected shortfall in the next 30 days.|अगले 30 दिनों में नकदी की कमी का अनुमान नहीं है।
Estimates use your recorded cash balance and the expected payments below. Balances are calculated at the end of each day.|ये अनुमान आपकी दर्ज नकदी और नीचे दिए गए अपेक्षित भुगतानों पर आधारित हैं। शेष राशि हर दिन के अंत के लिए दिखाई जाती है।
Try an extra purchase or move a planned expense to another day. Your saved records stay the same.|अतिरिक्त खरीद जोड़कर देखें या नियोजित खर्च की तारीख बदलकर देखें। आपके सहेजे गए रिकॉर्ड वैसे ही रहेंगे।
Add expected income and bills here. These entries are separate from your transaction ledger.|अपेक्षित आय और बिल यहाँ जोड़ें। इनका हिसाब आपके लेन-देन से अलग रखा जाता है।
Market candles|बाज़ार कैंडल चार्ट
Manual portfolio|दर्ज निवेश पोर्टफ़ोलियो
Holdings|निवेश होल्डिंग्स
AI Stock Intelligence|एआई शेयर विश्लेषण
Your AI Financial Action Plan|आपकी एआई वित्तीय कार्ययोजना
Global Scam & Fraud Intelligence|दुनिया भर की धोखाधड़ी की जानकारी
Check cash coverage|जाँचें कि भुगतानों के लिए पर्याप्त नकदी है
Urgent|तत्काल
High priority|उच्च प्राथमिकता
Medium priority|मध्यम प्राथमिकता
Optional improvement|वैकल्पिक सुधार
Low|कम
Medium|मध्यम
High|अधिक
Company or ticker|कंपनी या शेयर का प्रतीक
All markets|सभी बाज़ार
All sectors|सभी क्षेत्र
Risk preference|जोखिम की पसंद
Conservative|कम जोखिम
Moderate|मध्यम जोखिम
Aggressive|अधिक जोखिम
Price|भाव
Volume|कारोबार की मात्रा
Market cap|बाज़ार पूँजीकरण
Day %|दैनिक बदलाव %
Data currently unavailable|डेटा अभी उपलब्ध नहीं है
Loading…|लोड हो रहा है…
Updating…|अपडेट हो रहा है…
Retry|फिर कोशिश करें
Refresh|ताज़ा करें
Search / Refresh|खोजें या ताज़ा करें
Show all|सभी दिखाएँ
Show less|कम दिखाएँ
Score and risks|स्कोर और जोखिम
Insufficient data|पर्याप्त डेटा नहीं
Watchlist candidate|नज़र रखने योग्य
Strong research candidate|आगे शोध के लिए उपयुक्त
Global|वैश्विक
India|भारत
United States|संयुक्त राज्य अमेरिका
United Kingdom|यूनाइटेड किंगडम
Europe|यूरोप
North America|उत्तर अमेरिका
Asia|एशिया
Southeast Asia|दक्षिण-पूर्व एशिया
Middle East|मध्य पूर्व
All categories|सभी श्रेणियाँ
All industries|सभी उद्योग
Technology|प्रौद्योगिकी
Finance|वित्त
Manufacturing|विनिर्माण
Why does this matter?|यह क्यों मायने रखता है?
Protect yourself|अपनी सुरक्षा करें
Official warning|आधिकारिक चेतावनी
Reported incident|प्रकाशित घटना
Allegation|आरोप
No matches from available sources.|उपलब्ध स्रोतों में कोई मेल नहीं मिला।
Data currently unavailable. Use Refresh to retry.|डेटा अभी उपलब्ध नहीं है। फिर कोशिश करने के लिए ताज़ा करें।
General finance questions|सामान्य वित्तीय सवाल
Ask Copilot|FinoChat से सवाल करें
Ask FinoChat|FinoChat से पूछें
Ask FinoChat...|FinoChat से पूछें…
Send|भेजें
Send question|सवाल भेजें
Type a question or follow-up…|सवाल या अगला सवाल लिखें…
Include my FINOVIX summary|मेरा FINOVIX सारांश शामिल करें
Review my plan with FinoChat|FinoChat के साथ मेरी योजना देखें
Enable summary sharing in FinoChat for AI review|एआई समीक्षा के लिए FinoChat में सारांश साझा करना चालू करें
Ask a financial question in your preferred language. Selecting a reply language uses Gemini. Your summary is shared only if you enable it below.|अपनी पसंद की भाषा में वित्तीय सवाल पूछें। जवाब की भाषा चुनने पर Gemini का उपयोग होता है। आपका सारांश तभी साझा होता है जब आप नीचे इसकी अनुमति देते हैं।
When enabled, the server sends Gemini an aggregate summary from your FINOVIX account. Raw transaction records and account identifiers are not sent.|इसे चालू करने पर सर्वर आपके FINOVIX खाते का समेकित सारांश Gemini को भेजता है। मूल लेन-देन और खाता पहचानकर्ता साझा नहीं होते।
Gemini also receives up to three recent exchanges from this chat.|Gemini को इस बातचीत के तीन हालिया सवाल-जवाब भी मिल सकते हैं।
`.trim().split("\n").map(entry => entry.split("|")));
  const phrases = [
    [/^Last (\d+) months$/, "पिछले $1 महीने"],
    [/^First shortfall of (.+) on (.+)\.$/, "$2 को पहली बार $1 की कमी का अनुमान है।"],
    [/^Try moving (.+)$/, "$1 की तारीख बदलकर देखें"],
    [/^Move (.+)$/, "$1 की तारीख बदलें"],
    [/^Theme · (.+)$/, "थीम · $1"],
    [/^Currency · (.+)$/, "मुद्रा · $1"],
    [/^Updated (.+)$/, "अपडेट का समय · $1"],
    [/^Published (.+)$/, "प्रकाशन का समय · $1"],
    [/^Next · (.+)$/, "अगला कदम · $1"],
  ];
  const dictionary = language === "hi" ? hindi : new Map(Object.entries(window.finovixTranslations?.[language] || {}));
  for (const [key, value] of Object.entries(window.finovixExtra?.[language] || {})) {
    if (!dictionary.has(key)) dictionary.set(key, value);
  }
  const fragments = [...dictionary.keys()].filter(k => /[a-z]/i.test(k) && !k.includes("$"))
    .sort((a,b) => b.length - a.length)
    .map(k => k.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"));
  const pattern = fragments.length && new RegExp("(?<![a-zA-Z])(?:" + fragments.join("|") + ")(?![a-zA-Z])", "g");
  const templates = ["Last $1 months", "First shortfall of $1 on $2.", "Try moving $1", "Move $1",
    "Theme · $1", "Currency · $1", "Updated $1", "Published $1", "Next · $1"];
  const localizedPhrases = language === "hi" ? phrases : phrases.map(([pattern], index) =>
    [pattern, dictionary.get(templates[index])]
  );
  function translate(value) {
    const label = value.trim();
    const direct = dictionary.get(label);
    if (direct) return value.replace(label, direct);
    for (const [pattern, replacement] of localizedPhrases) {
      if (replacement && pattern.test(label)) return value.replace(label, label.replace(pattern, replacement));
    }
    return pattern ? value.replace(pattern, key => dictionary.get(key)) : value;
  }
  const options = Object.entries(languages).map(([code, name]) =>
    '<option lang="' + code + '" value="' + code + '"' + (code === language ? " selected" : "") + '>' + name + '</option>'
  ).join("");
  window.finovixLanguageControl = () =>
    '<label>Interface language<select data-ui-language>' + options + '</select></label>';
  window.finovixLanguageButton = () =>
    '<label class="language-button" title="Interface language">' +
    '<svg width="21" height="21" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" aria-hidden="true"><circle cx="12" cy="12" r="9.5"/><ellipse cx="12" cy="12" rx="4.2" ry="9.5"/><path d="M2.5 12h19"/></svg>' +
    '<select data-ui-language aria-label="' + (dictionary.get("Interface language") || "Interface language") + '">' + options + '</select></label>';
  window.finovixLocale = language + "-IN";
  document.documentElement.lang = language;
  document.addEventListener("change", ({ target }) => {
    if (!target.matches("select[data-ui-language]") || target.value === language) return;
    try {
      localStorage.setItem(key, target.value);
      location.reload();
    } catch {
      target.value = language;
    }
  });
  if (document.getElementById("guest")) {
    document.getElementById("guest").insertAdjacentHTML("afterend", window.finovixLanguageControl());
    const picker = document.querySelector("[data-ui-language]");
    document.getElementById("theme").insertAdjacentHTML("beforebegin", window.finovixLanguageButton());
    picker.style.cssText = "display:block;margin:6px 0 0;width:100%;font:inherit;color:inherit;background:transparent;border:1px solid currentColor;border-radius:8px;padding:6px";
  }
  window.finovixLiteral = escaped => '<span translate="no">' + escaped + '</span>';
  window.finovixText = language === "en" ? value => value : translate;
  if (language === "en") return;
  const translated = new WeakMap();
  const excluded = "script, style, textarea, #chat, [translate=no], [data-ui-language], #copilot-language";
  const attributes = ["aria-label", "title", "placeholder", "alt"];
  function translateElement(element) {
    if (element.closest(excluded)) return;
    const previous = translated.get(element) || {};
    for (const attribute of attributes) {
      const value = element.getAttribute(attribute);
      if (value && previous[attribute] !== value) {
        const localized = translate(value);
        previous[attribute] = localized;
        translated.set(element, previous);
        if (localized !== value) element.setAttribute(attribute, localized);
      }
    }
  }
  function translateText(node) {
    const parent = node.parentElement;
    if (!parent || parent.closest(excluded) || translated.get(node) === node.data) return;
    const localized = translate(node.data);
    if (localized === node.data) return;
    if (parent.tagName === "OPTION" && !parent.hasAttribute("value")) parent.value = parent.value;
    translated.set(node, localized);
    node.data = localized;
  }
  function translateTree(node) {
    if (node.nodeType === Node.TEXT_NODE) return translateText(node);
    if (node.nodeType !== Node.ELEMENT_NODE) return;
    translateElement(node);
    for (const child of node.querySelectorAll("[aria-label], [title], [placeholder], [alt]")) translateElement(child);
    const walker = document.createTreeWalker(node, NodeFilter.SHOW_TEXT);
    while (walker.nextNode()) translateText(walker.currentNode);
  }
  translateTree(document.body);
  new MutationObserver(records => {
    for (const record of records) {
      if (record.type === "attributes") translateElement(record.target);
      else if (record.type === "characterData") translateText(record.target);
      else record.addedNodes.forEach(translateTree);
    }
  }).observe(document.body, { subtree: true, childList: true, characterData: true, attributes: true, attributeFilter: attributes });
  if (document.getElementById("guest")) document.title = translate("Sign in") + " · FINOVIX AI";
})();
