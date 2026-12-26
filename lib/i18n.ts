export const LANGUAGES = [
  { code: 'en', short: 'EN', label: 'English' },
  { code: 'yo', short: 'YO', label: 'Yorùbá' },
  { code: 'ig', short: 'IG', label: 'Igbo' },
  { code: 'ha', short: 'HA', label: 'Hausa' },
  { code: 'fr', short: 'FR', label: 'Français' },
] as const

export type LangCode = (typeof LANGUAGES)[number]['code']
export type ActiveLang = Exclude<LangCode, 'en'>

export const LANG_COOKIE = 'edge-lang'

export function normalizeKey(value: string) {
  return value
    .replace(/\s+/g, ' ')
    .replace(/[’‘]/g, "'")
    .replace(/[“”]/g, '"')
    .trim()
}

// Interface phrases translated into the four supported languages. Anything not
// listed here stays in English, so service details and admin content are safe.
const RAW: Record<ActiveLang, Record<string, string>> = {
  yo: {
    Home: 'Ilé',
    Services: 'Iṣẹ́',
    Vehicles: 'Ọkọ̀',
    About: 'Nípa wa',
    Contact: 'Kàn sí wa',
    'Book a service': 'Ṣe àkọsílẹ̀ iṣẹ́',
    'Request a quote': 'Beere ìdíyelé',
    'Roadside help': 'Ìrànlọ́wọ́ ní ọ̀nà',
    'About the workshop': 'Nípa ilé iṣẹ́ náà',
    'WhatsApp us': 'Bá wa sọ̀rọ̀ lórí WhatsApp',
    'WhatsApp the workshop': 'Bá ilé iṣẹ́ sọ̀rọ̀ lórí WhatsApp',
    'Call the workshop': 'Pe ilé iṣẹ́',
    'Staff login': 'Ìwọlé òṣìṣẹ́',
    '24/7 roadside': 'Ìrànlọ́wọ́ ọ̀nà 24/7',
    'Every mile,': 'Máìlì kọ̀ọ̀kan,',
    'sharpened.': 'a mú dára.',
    'Diagnostics, servicing and repairs handled by one accountable crew — quoted before we touch a bolt, and backed for 12 months.':
      'Àyẹ̀wò, ìtọ́jú àti àtúnṣe tí ẹgbẹ́ kan tí ó ń jíhìn ń ṣe — a sọ ìdíyelé kí a tó fọwọ́ kàn án, a sì ṣe àtìlẹ́yìn fún oṣù 12.',
    'Ask a question': 'Béèrè ìbéèrè',
    'See the full service index': 'Wo gbogbo àkójọpọ̀ iṣẹ́',
    'How the workshop runs': 'Bí ilé iṣẹ́ ṣe ń ṣiṣẹ́',
    'See all vehicles': 'Wo gbogbo ọkọ̀',
    'What we put right.': 'Ohun tí a ń túnṣe.',
    'Ten disciplines, one roof. Every job starts with a diagnosis and a fixed quote before we touch a bolt.':
      'Iṣẹ́ mẹ́wàá, ilé kan. Gbogbo iṣẹ́ máa ń bẹ̀rẹ̀ pẹ̀lú àyẹ̀wò àti ìdíyelé tí ó dúró ṣinṣin kí a tó fọwọ́ kàn án.',
    'The standard we hold.': 'Ìlànà tí a ń gbà.',
    'Three steps, no runaround.': 'Ìgbésẹ̀ mẹ́ta, kò sì sí àyíká.',
    'Owners talk. We listen.': 'Àwọn onílé ń sọ̀rọ̀. A ń gbọ́.',
    'Straight answers.': 'Ìdáhùn tààrà.',
    'Ready when you are.': 'A ti ṣetán nígbà tí o bá fẹ́.',
    'The quote is the quote': 'Ìdíyelé ni ìdíyelé',
    'Parts you can trace': 'Àwọn ẹ̀yà tí o lè tọpasẹ̀',
    'Fixed on the first visit': 'A ó tún un ní ìbẹ̀wò àkọ́kọ́',
    'One crew, start to finish': 'Ẹgbẹ́ kan, láti ìbẹ̀rẹ̀ dé òpin',
    'Tell us what it is doing': 'Sọ ohun tí ọkọ̀ ń ṣe fún wa',
    'We inspect and quote': 'A yẹ̀ ẹ́ wò, a sì sọ ìdíyelé',
    'Repair, road test, handover': 'Àtúnṣe, ìdánwò ọ̀nà, ìfisílẹ̀',
    'Full name': 'Orúkọ kíkún',
    Phone: 'Fọ́nù',
    Email: 'Íméèlì',
    Service: 'Iṣẹ́',
    Make: 'Máàkì',
    Model: 'Mọ́dẹ́lì',
    'Year (optional)': 'Ọdún (kì í ṣe dandan)',
    'Email (optional)': 'Íméèlì (kì í ṣe dandan)',
    Continue: 'Tẹ̀síwájú',
    Back: 'Padà',
    'Check availability': 'Wo àkókò tí ó wà',
    'Send quote request': 'Fi ìbéèrè ìdíyelé ránṣẹ́',
    Explore: 'Ṣàwárí',
    'Visit the workshop': 'Bẹ̀ ilé iṣẹ́ wò',
    'Sign in': 'Wọlé',
    'My garage': 'Ilé ọkọ̀ mi',
    Language: 'Èdè',
    'Stay ahead.': 'Má ṣe títẹ́yìn.',
    'Keep your car in good shape.': 'Jẹ́ kí ọkọ̀ rẹ wà ní ipò dáadáa.',
    'Book this service': 'Ṣe àkọsílẹ̀ iṣẹ́ yìí',
    'Full details': 'Ẹ̀kúnrẹ́rẹ́ àlàyé',
    'Search services…': 'Wá iṣẹ́…',
    All: 'Gbogbo',
    Diagnostics: 'Àyẹ̀wò',
    Repairs: 'Àtúnṣe',
    Maintenance: 'Ìtọ́jú',
    Emergency: 'Pàjáwìrì',
    'All services': 'Gbogbo iṣẹ́',
    'Follow the workshop': 'Tẹ̀lé ilé iṣẹ́',
    'Service catalogue': 'Àkójọ iṣẹ́',
    'Vehicles we service': 'Ọkọ̀ tí a ń tọ́jú',
    'Contact & directions': 'Kàn sí wa àti ọ̀nà',
    '24/7 roadside help': 'Ìrànlọ́wọ́ ọ̀nà 24/7',
    Admin: 'Alábòójútó',
    'From the first click to the handover, you always know what is happening and what it costs.':
      'Láti ìtẹ̀wọ́ àkọ́kọ́ dé ìfisílẹ̀, o máa ń mọ ohun tí ń ṣẹlẹ̀ àti iye tí yóò náà.',
    'Every promise below is printed on your invoice, not just this page.':
      'Gbogbo ìlérí tí ó wà nísàlẹ̀ yìí wà lórí ìwé-ẹ̀rí rẹ, kì í ṣe ojú-ìwé yìí nìkan.',
    'What we do': 'Ohun tí a ń ṣe',
    'The promises': 'Àwọn ìlérí',
    'How it works': 'Bí ó ṣe ń ṣiṣẹ́',
    Reviews: 'Àwọn àgbéwọ́n',
    FAQs: 'Àwọn ìbéèrè tí ó wọ́pọ̀',
    'On social': 'Lórí àwùjọ',
    'Follow the work.': 'Tẹ̀lé iṣẹ́ náà.',
    'Job walkthroughs, before-and-after repairs and the occasional workshop dog. Follow along on the platform you already use.':
      'Àkọsílẹ̀ iṣẹ́, àtúnṣe kí àti lẹ́yìn, àti ajá ilé iṣẹ́ lẹ́ẹ̀kọ̀ọ̀kan. Tẹ̀lé wa lórí pẹpẹ tí o ti ń lò.',

  },
  ig: {
    Home: 'Ụlọ',
    Services: 'Ọrụ',
    Vehicles: 'Ụgbọ ala',
    About: 'Banyere anyị',
    Contact: 'Kpọtụrụ anyị',
    'Book a service': 'Debe ọrụ',
    'Request a quote': 'Rịọ ọnụ ahịa',
    'Roadside help': 'Enyemaka n’okporo ụzọ',
    'About the workshop': 'Banyere ebe ọrụ ahụ',
    'WhatsApp us': 'Kpọtụrụ anyị na WhatsApp',
    'WhatsApp the workshop': 'Kpọtụrụ ebe ọrụ na WhatsApp',
    'Call the workshop': 'Kpọọ ebe ọrụ',
    'Staff login': 'Nbanye ndị ọrụ',
    '24/7 roadside': 'Enyemaka ụzọ 24/7',
    'Every mile,': 'Kilomita ọ bụla,',
    'sharpened.': 'a na-eme ka ọ dị nkọ.',
    'Diagnostics, servicing and repairs handled by one accountable crew — quoted before we touch a bolt, and backed for 12 months.':
      'Nchọpụta, nlekọta na nrụzi ka otu ndị na-aza ajụjụ na-arụ — a na-ekwu ọnụ ahịa tupu anyị emetụ ihe aka, anyị na-akwadokwa ya ruo ọnwa 12.',
    'Ask a question': 'Jụọ ajụjụ',
    'See the full service index': 'Lee ndepụta ọrụ niile',
    'How the workshop runs': 'Otu ebe ọrụ si arụ ọrụ',
    'See all vehicles': 'Lee ụgbọ ala niile',
    'What we put right.': 'Ihe anyị na-edozi.',
    'Ten disciplines, one roof. Every job starts with a diagnosis and a fixed quote before we touch a bolt.':
      'Ọrụ iri, otu ụlọ. Ọrụ ọ bụla na-amalite na nchọpụta na ọnụ ahịa guzoro ọtọ tupu anyị emetụ ihe aka.',
    'The standard we hold.': 'Ụkpụrụ anyị na-akwado.',
    'Three steps, no runaround.': 'Nzọụkwụ atọ, enweghị mgbagwoju anya.',
    'Owners talk. We listen.': 'Ndị nwe ụgbọala na-ekwu. Anyị na-anụ.',
    'Straight answers.': 'Azịza kwụ ọtọ.',
    'Ready when you are.': 'Anyị dị njikere mgbe ọ bụla ị dị.',
    'The quote is the quote': 'Ọnụ ahịa ahụ bụ ọ nọ',
    'Parts you can trace': 'Akụkụ ị nwere ike ịchọpụta',
    'Fixed on the first visit': 'A na-edozi ya na nleta mbụ',
    'One crew, start to finish': 'Otu ndị ọrụ, site na mmalite ruo n’ọgwụgwụ',
    'Tell us what it is doing': 'Gwa anyị ihe ụgbọala ahụ na-eme',
    'We inspect and quote': 'Anyị na-enyocha ma kwuo ọnụ ahịa',
    'Repair, road test, handover': 'Nrụzi, nnwale okporo ụzọ, inyefe',
    'Full name': 'Aha zuru ezu',
    Phone: 'Ekwentị',
    Email: 'Email',
    Service: 'Ọrụ',
    Make: 'Ụdị ụgbọala',
    Model: 'Model',
    'Year (optional)': 'Afọ (nhọrọ)',
    'Email (optional)': 'Email (nhọrọ)',
    Continue: 'Gaa n’ihu',
    Back: 'Laghachi',
    'Check availability': 'Lee oge nwere',
    'Send quote request': 'Zipu arịrịọ ọnụ ahịa',
    Explore: 'Nyochaa',
    'Visit the workshop': 'Gaa leta ebe ọrụ',
    'Sign in': 'Banye',
    'My garage': 'Ebe ụgbọala m',
    Language: 'Asụsụ',
    'Stay ahead.': 'Nọ n’ihu mgbe niile.',
    'Keep your car in good shape.': 'Mee ka ụgbọala gị dị mma.',
    'Book this service': 'Debe ọrụ a',
    'Full details': 'Nkọwa zuru ezu',
    'Search services…': 'Chọọ ọrụ…',
    All: 'Niile',
    Diagnostics: 'Nchọpụta',
    Repairs: 'Nrụzi',
    Maintenance: 'Nlekọta',
    Emergency: 'Ihe mberede',
    'All services': 'Ọrụ niile',
    'Follow the workshop': 'Soro ụlọ ọrụ',
    'Service catalogue': 'Ndepụta ọrụ',
    'Vehicles we service': 'Ụgbọ ala anyị na-elekọta',
    'Contact & directions': 'Kpọtụrụ anyị na ụzọ',
    '24/7 roadside help': 'Enyemaka ụzọ 24/7',
    Admin: 'Onye nchịkwa',
    'From the first click to the handover, you always know what is happening and what it costs.':
      'Site na ịpị mbụ ruo n’inyefe, ị na-ama mgbe niile ihe na-eme na ego ole ọ ga-eri.',
    'Every promise below is printed on your invoice, not just this page.':
      'Nkwa ọ bụla dị n’okpuru ebe a ka e bipụtara na akwụkwọ ọnụahịa gị, ọ bụghị naanị na ibe a.',
    'What we do': 'Ihe anyị na-arụ',
    'The promises': 'Nkwa ndị ahụ',
    'How it works': 'Otu o si arụ ọrụ',
    Reviews: 'Ntụgharị uche',
    FAQs: 'Ajụjụ a na-ajụkarị',
    'On social': 'Na mmekọrịta ọha',
    'Follow the work.': 'Soro ọrụ ahụ.',
    'Job walkthroughs, before-and-after repairs and the occasional workshop dog. Follow along on the platform you already use.':
      'Njem ọrụ, nrụzi tupu na mgbe gasịrị, na nkịta ụlọ ọrụ oge ụfọdụ. Soro anyị na ikpo okwu ị na-eji.',

  },
  ha: {
    Home: 'Gida',
    Services: 'Ayyuka',
    Vehicles: 'Motoci',
    About: 'Game da mu',
    Contact: 'Tuntuɓe mu',
    'Book a service': 'Yi rijistar sabis',
    'Request a quote': 'Nemi farashi',
    'Roadside help': 'Taimakon hanya',
    'About the workshop': 'Game da bitar ɗin',
    'WhatsApp us': 'Tuntuɓe mu a WhatsApp',
    'WhatsApp the workshop': 'Tuntuɓi bitar a WhatsApp',
    'Call the workshop': 'Ka kira bitar',
    'Staff login': 'Shigar ma’aikata',
    '24/7 roadside': 'Taimakon hanya 24/7',
    'Every mile,': 'Kowace mil,',
    'sharpened.': 'an yi ta da kyau.',
    'Diagnostics, servicing and repairs handled by one accountable crew — quoted before we touch a bolt, and backed for 12 months.':
      'Bincike, sabis da gyare-gyare ƙungiya ɗaya mai amana ce ke yi — ana faɗin farashi kafin mu taɓa kome, kuma ana ba da tabbaci na watanni 12.',
    'Ask a question': 'Yi tambaya',
    'See the full service index': 'Duba cikakken jerin ayyuka',
    'How the workshop runs': 'Yadda bitar ke gudana',
    'See all vehicles': 'Duba dukkan motoci',
    'What we put right.': 'Abin da muke gyarawa.',
    'Ten disciplines, one roof. Every job starts with a diagnosis and a fixed quote before we touch a bolt.':
      'Sana’o’i goma, rufi ɗaya. Kowane aiki yana farawa da bincike da tabbataccen farashi kafin mu taɓa kome.',
    'The standard we hold.': 'Mizanin da muke riƙewa.',
    'Three steps, no runaround.': 'Matakai uku, babu zagayawa.',
    'Owners talk. We listen.': 'Masu motoci suna magana. Muna saurara.',
    'Straight answers.': 'Amsoshi kai tsaye.',
    'Ready when you are.': 'Muna shirye duk lokacin da ka shirya.',
    'The quote is the quote': 'Farashin shi ne farashin',
    'Parts you can trace': 'Kayan da za ka iya gane su',
    'Fixed on the first visit': 'Ana gyarawa a ziyara ta farko',
    'One crew, start to finish': 'Ƙungiya ɗaya, daga farko zuwa ƙarshe',
    'Tell us what it is doing': 'Faɗa mana abin da motar ke yi',
    'We inspect and quote': 'Muna dubawa mu faɗi farashi',
    'Repair, road test, handover': 'Gyara, gwajin hanya, mika mota',
    'Full name': 'Cikakken suna',
    Phone: 'Waya',
    Email: 'Imel',
    Service: 'Sabis',
    Make: 'Nau’in mota',
    Model: 'Model',
    'Year (optional)': 'Shekara (na zaɓi)',
    'Email (optional)': 'Imel (na zaɓi)',
    Continue: 'Ci gaba',
    Back: 'Baya',
    'Check availability': 'Duba lokacin da ake da shi',
    'Send quote request': 'Aika bukatar farashi',
    Explore: 'Bincika',
    'Visit the workshop': 'Ziyarci bitar',
    'Sign in': 'Shiga',
    'My garage': 'Garejina',
    Language: 'Harshe',
    'Stay ahead.': 'Kasance a gaba.',
    'Keep your car in good shape.': 'Rike motarka cikin kyakkyawan yanayi.',
    'Book this service': 'Yi rijistar wannan sabis ɗin',
    'Full details': 'Cikakken bayani',
    'Search services…': 'Nemo ayyuka…',
    All: 'Duka',
    Diagnostics: 'Bincike',
    Repairs: 'Gyare-gyare',
    Maintenance: 'Kulawa',
    Emergency: 'Gaggawa',
    'All services': 'Dukkan ayyuka',
    'Follow the workshop': 'Bi bitar ɗin',
    'Service catalogue': 'Jerin ayyuka',
    'Vehicles we service': 'Motocin da muke kulawa',
    'Contact & directions': 'Tuntuɓe mu da hanya',
    '24/7 roadside help': 'Taimakon hanya 24/7',
    Admin: 'Admin',
    'From the first click to the handover, you always know what is happening and what it costs.':
      'Daga danna na farko zuwa mika mota, koyaushe kana sane da abin da ke faruwa da kuɗin da zai ci.',
    'Every promise below is printed on your invoice, not just this page.':
      'Duk wa’adin da ke ƙasa an buga shi a kan takardar kuɗinka, ba wannan shafin kawai ba.',
    'What we do': 'Abin da muke yi',
    'The promises': 'Alkawuran',
    'How it works': 'Yadda yake aiki',
    Reviews: 'Sharhi',
    FAQs: 'Tambayoyin da ake yawan yi',
    'On social': 'A shafukan sada zumunta',
    'Follow the work.': 'Bi aikin.',
    'Job walkthroughs, before-and-after repairs and the occasional workshop dog. Follow along on the platform you already use.':
      'Tafiye-tafiyen aiki, gyare-gyare kafin da bayan, da kare bitar lokaci-lokaci. Bi mu a dindalin da kake amfani da shi.',

  },
  fr: {
    Home: 'Accueil',
    Services: 'Services',
    Vehicles: 'Véhicules',
    About: 'À propos',
    Contact: 'Contact',
    'Book a service': 'Réserver un service',
    'Request a quote': 'Demander un devis',
    'Roadside help': 'Assistance routière',
    'About the workshop': 'À propos de l’atelier',
    'WhatsApp us': 'Écrivez-nous sur WhatsApp',
    'WhatsApp the workshop': 'WhatsApp de l’atelier',
    'Call the workshop': 'Appeler l’atelier',
    'Staff login': 'Connexion personnel',
    '24/7 roadside': 'Assistance 24h/24',
    'Every mile,': 'Chaque kilomètre,',
    'sharpened.': 'affiné.',
    'Diagnostics, servicing and repairs handled by one accountable crew — quoted before we touch a bolt, and backed for 12 months.':
      'Diagnostics, entretien et réparations assurés par une seule équipe responsable — devis avant de toucher au moindre boulon, et garantie 12 mois.',
    'Ask a question': 'Poser une question',
    'See the full service index': 'Voir tous les services',
    'How the workshop runs': 'Comment fonctionne l’atelier',
    'See all vehicles': 'Voir tous les véhicules',
    'What we put right.': 'Ce que nous réparons.',
    'Ten disciplines, one roof. Every job starts with a diagnosis and a fixed quote before we touch a bolt.':
      'Dix métiers, un seul toit. Chaque intervention commence par un diagnostic et un devis ferme avant de toucher au moindre boulon.',
    'The standard we hold.': 'Le niveau que nous tenons.',
    'Three steps, no runaround.': 'Trois étapes, zéro détour.',
    'Owners talk. We listen.': 'Nos clients parlent. Nous écoutons.',
    'Straight answers.': 'Des réponses claires.',
    'Ready when you are.': 'Prêts quand vous l’êtes.',
    'The quote is the quote': 'Le devis est le devis',
    'Parts you can trace': 'Des pièces traçables',
    'Fixed on the first visit': 'Réparé dès la première visite',
    'One crew, start to finish': 'Une seule équipe, du début à la fin',
    'Tell us what it is doing': 'Dites-nous ce qui se passe',
    'We inspect and quote': 'Nous inspectons et chiffrons',
    'Repair, road test, handover': 'Réparation, essai routier, remise',
    'Full name': 'Nom complet',
    Phone: 'Téléphone',
    Email: 'E-mail',
    Service: 'Service',
    Make: 'Marque',
    Model: 'Modèle',
    'Year (optional)': 'Année (facultatif)',
    'Email (optional)': 'E-mail (facultatif)',
    Continue: 'Continuer',
    Back: 'Retour',
    'Check availability': 'Voir les disponibilités',
    'Send quote request': 'Envoyer la demande de devis',
    Explore: 'Explorer',
    'Visit the workshop': 'Venir à l’atelier',
    'Sign in': 'Connexion',
    'My garage': 'Mon garage',
    Language: 'Langue',
    'Stay ahead.': 'Gardez une longueur d’avance.',
    'Keep your car in good shape.': 'Gardez votre voiture en pleine forme.',
    'Book this service': 'Réserver ce service',
    'Full details': 'Détails complets',
    'Search services…': 'Rechercher un service…',
    All: 'Tous',
    Diagnostics: 'Diagnostic',
    Repairs: 'Réparations',
    Maintenance: 'Entretien',
    Emergency: 'Urgence',
    'All services': 'Tous les services',
    'Follow the workshop': 'Suivez l’atelier',
    'Service catalogue': 'Catalogue des services',
    'Vehicles we service': 'Véhicules entretenus',
    'Contact & directions': 'Contact et accès',
    '24/7 roadside help': 'Assistance routière 24h/24',
    Admin: 'Admin',
    'From the first click to the handover, you always know what is happening and what it costs.':
      'Du premier clic à la remise des clés, vous savez toujours ce qui se passe et ce que cela coûte.',
    'Every promise below is printed on your invoice, not just this page.':
      'Chaque promesse ci-dessous figure sur votre facture, pas seulement sur cette page.',
    'What we do': 'Ce que nous faisons',
    'The promises': 'Nos engagements',
    'How it works': 'Comment ça marche',
    Reviews: 'Avis',
    FAQs: 'Questions fréquentes',
    'On social': 'Sur les réseaux',
    'Follow the work.': 'Suivez nos travaux.',
    'Job walkthroughs, before-and-after repairs and the occasional workshop dog. Follow along on the platform you already use.':
      'Des interventions en vidéo, des réparations avant/après et le chien de l’atelier à l’occasion. Suivez-nous sur le réseau que vous utilisez déjà.',

  },
}

function build() {
  const output: Record<string, Record<string, string>> = {}
  for (const [lang, phrases] of Object.entries(RAW)) {
    const map: Record<string, string> = {}
    for (const [key, value] of Object.entries(phrases)) map[normalizeKey(key)] = value
    output[lang] = map
  }
  return output
}

const NORMALIZED = build()

export function lookupPhrase(lang: string, key: string): string | null {
  if (!lang || lang === 'en') return null
  return NORMALIZED[lang]?.[normalizeKey(key)] ?? null
}

// Returns the translated phrase, or the original English when we have no entry.
export function t(lang: string, key: string): string {
  return lookupPhrase(lang, key) ?? key
}

export function isLangCode(value: string): value is LangCode {
  return LANGUAGES.some((language) => language.code === value)
}

export function langLabel(lang: LangCode) {
  return LANGUAGES.find((language) => language.code === lang)?.label ?? 'English'
}

export function htmlLang(lang: LangCode) {
  return lang
}
