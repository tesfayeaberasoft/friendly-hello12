/** Historical Data module (Part 1) — Amharic UI copy. */
export const history = {
  title: "ታሪካዊ መረጃ",
  short: "ታሪክ",
  description: "ያለፉ የትምህርት ዓመታት፣ የአመራር ዘመናትና የክፍሎች እንቅስቃሴዎች በአንድ ቦታ።",
  sampleBadge: "የማሳያ መረጃ",
  sampleNotice: "ይህ ገጽ የሚያሳየው ለማሳያ የተዘጋጀ ናሙና መረጃ ነው፤ አገልጋዩ ሲገናኝ በእውነተኛ ታሪካዊ መዛግብት ይተካል።",
  noAccess: "ታሪካዊ መረጃን ለማየት ፈቃድ የለዎትም።",
  emptyTitle: "ታሪካዊ መረጃ የለም",
  emptyHint: "ይህ ትምህርት ቤት እስካሁን የተዘጋ የትምህርት ዓመት ወይም የተመዘገበ ታሪክ የለውም።",
  noMatch: "በተመረጡት ማጣሪያዎች የተገኘ መዝገብ የለም",
  noMatchHint: "ማጣሪያዎቹን ቀይረው እንደገና ይሞክሩ።",
  tabs: { dashboard: "ማጠቃለያ", students: "የተማሪዎች ታሪክ", education: "የትምህርት ታሪክ", leadership: "የአመራር ታሪክ", departments: "የክፍሎች ታሪክ" },
  calendar: { label: "የቀን መቁጠሪያ", ethiopian: "ኢትዮጵያ (ዓ.ም)", gregorian: "ጎርጎርዮሳዊ (እ.ኤ.አ)", eraEth: "ዓ.ም", eraGreg: "እ.ኤ.አ" },
  filters: {
    title: "ማጣሪያዎች", all: "ሁሉም", academicYear: "የትምህርት ዓመት", financialYear: "የበጀት ዓመት", from: "ከቀን", to: "እስከ ቀን",
    department: "ክፍል (መምሪያ)", division: "ምድብ", level: "ደረጃ", className: "ክፍል", member: "ተማሪ / አባል", status: "ሁኔታ",
    search: "በስም ወይም በመለያ ቁጥር ይፈልጉ…", clear: "ማጣሪያዎችን አጽዳ",
  },
  status: { active: "ንቁ", inactive: "ንቁ ያልሆነ", transferred: "የተዛወረ", graduated: "የተመረቀ", ended: "የተጠናቀቀ", current: "በሥራ ላይ" },
  summary: {
    students: "ታሪካዊ የተማሪ መዛግብት", years: "የትምህርት ዓመታት", financial: "የበጀት ሪፖርቶች", leadership: "የአመራር መዛግብት",
    documents: "በማህደር ያሉ ሰነዶች", departments: "የክፍሎች ታሪካዊ መዛግብት",
  },
  period: "ታሪካዊ ጊዜ",
  categories: "የታሪክ ዘርፎች",
  comingLater: "በቀጣይ ክፍል ይጨመራል",
  cat: { finance: "የፋይናንስ ታሪክ", attendance: "የክትትል ታሪክ", assets: "የንብረት ታሪክ", documents: "ሰነዶችና ማህደር" },
  trends: {
    title: "አዝማሚያዎች", registrations: "የተማሪ ምዝገባ", attendance: "የክትትል መጠን (%)", income: "ገቢ", expense: "ወጪ",
    leadership: "የአመራር ለውጦች", departments: "የክፍሎች እንቅስቃሴ", birr: "ብር",
  },
  student: {
    name: "ሙሉ ስም", id: "መለያ ቁጥር", registered: "የተመዘገበበት ቀን", status: "ሁኔታ", lastLevel: "የመጨረሻ ደረጃ",
    profile: "የተማሪ ታሪካዊ መገለጫ", enrollments: "የዓመት ምዝገባዎችና ደረጃ እድገት", statusChanges: "የሁኔታ ለውጦች",
    attendance: "የክትትል ታሪክ", participation: "የአባልነት ተሳትፎ", present: "የተገኘ", sessions: "ክፍለ ጊዜ", preserved: "ተማሪው ንቁ ባይሆን፣ ቢዛወር ወይም ቢመረቅም ይህ መገለጫ ተጠብቆ ይቆያል።",
  },
  education: {
    year: "ዓመት", className: "ክፍል", teacher: "መምህር", subject: "ትምህርት", schedule: "መርሐ ግብር", lessons: "የተሸፈኑ ትምህርቶች",
    assessments: "ምዘናዎችና ፈተናዎች", average: "አማካይ", passRate: "የማለፍ መጠን", top: "ከፍተኛ ውጤት ያስመዘገበ", teacherChanges: "የመምህር ለውጦች",
    progression: "ወደ ቀጣይ ደረጃ የተሸጋገሩ", detail: "የክፍል ታሪካዊ ዝርዝር",
  },
  leadership: {
    person: "ስም", position: "ኃላፊነት", department: "ክፍል", start: "የተሾመበት", end: "ያበቃበት", responsibilities: "ኃላፊነቶች",
    meetings: "የስብሰባ ተሳትፎ", change: "የመዋቅር ለውጥ", detail: "የአመራር ታሪካዊ ዝርዝር", ongoing: "አሁንም በሥራ ላይ",
  },
  department: {
    title: "ርዕስ", department: "ክፍል", type: "ዓይነት", date: "ቀን", participants: "ተሳታፊዎች", summary: "ማጠቃለያ", detail: "የክፍል እንቅስቃሴ ዝርዝር",
    types: { activity: "እንቅስቃሴ", program: "መርሐ ግብር / ፕሮጀክት", meeting: "ስብሰባ", report: "ወቅታዊ ሪፖርት", responsibility: "ኃላፊነት" },
    names: {
      membership: "አባላት ጉዳይ", education: "ትምህርትና ሥልጠና", communication: "ግንኙነት", secretary: "ጸሐፊ", finance: "ፋይናንስ",
      assets: "ንብረት", mezmur: "መዝሙር", arts: "ኪነ-ጥበብ", development: "ልማት", custom: "ልዩ ክፍል",
    },
  },
} as const;
