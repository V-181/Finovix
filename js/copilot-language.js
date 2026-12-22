const copilotLanguages = {
  match: ["Automatic"],
  en: ["English"],
  hinglish: ["Hinglish"],
  hi: ["हिन्दी · Hindi", "Hindi", /\p{Script=Devanagari}/u],
  mr: ["मराठी · Marathi", "Marathi", /\p{Script=Devanagari}/u],
  ne: ["नेपाली · Nepali", "Nepali", /\p{Script=Devanagari}/u],
  bn: ["বাংলা · Bengali", "Bengali", /\p{Script=Bengali}/u],
  as: ["অসমীয়া · Assamese", "Assamese", /\p{Script=Bengali}/u],
  ta: ["தமிழ் · Tamil", "Tamil", /\p{Script=Tamil}/u],
  te: ["తెలుగు · Telugu", "Telugu", /\p{Script=Telugu}/u],
  kn: ["ಕನ್ನಡ · Kannada", "Kannada", /\p{Script=Kannada}/u],
  ml: ["മലയാളം · Malayalam", "Malayalam", /\p{Script=Malayalam}/u],
  gu: ["ગુજરાતી · Gujarati", "Gujarati", /\p{Script=Gujarati}/u],
  pa: ["ਪੰਜਾਬੀ · Punjabi", "Punjabi in Gurmukhi", /\p{Script=Gurmukhi}/u],
  or: ["ଓଡ଼ିଆ · Odia", "Odia", /\p{Script=Oriya}/u],
  ur: ["اردو · Urdu", "Urdu", /\p{Script=Arabic}/u],
};

function detectCopilotLanguage(question, fallback = "match") {
  const unquoted = question.replace(/"[^"]*"|“[^”]*”/g, " ");
  const text = /\p{L}/u.test(unquoted) ? unquoted : question;
  const letters = text.match(/\p{L}/gu) || [];
  for (const [code, [, , script]] of Object.entries(copilotLanguages)) {
    if (!script || code === "mr" || code === "ne" || code === "hi" || code === "as" || code === "bn") continue;
    if (letters.filter(letter => script.test(letter)).length >= 3) return code;
  }
  if (letters.filter(letter => copilotLanguages.bn[2].test(letter)).length >= 3) return "match";
  const hindiLetters = text.match(/(?=\p{L})\p{Script=Devanagari}/gu)?.length || 0;
  if (hindiLetters >= 2) return "hi";
  if (/\b(kya|kaise|kaunsa|kaunse|kaunsi|kitna|kitne|kitni|kyun|mera|meri|mere|mujhe|tumhara|aapka|agar|farq|farak|batao|bataiye|bachega|chahiye|karun|karoon|sakta|sakti|rupaye|hai|hain|nahi|nahin|aur)\b/i.test(text))
    return "hinglish";
  if (/\b(what|why|how|when|where|which|who|can|could|should|explain|calculate|tell|show|compare|give|please|difference|meaning|example|examples|the|without|with)\b/i.test(text))
    return "en";
  return fallback;
}

if (typeof module === "object") module.exports = Object.assign(detectCopilotLanguage, { languages: copilotLanguages });
