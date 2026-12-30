// Estimated first guesses for a general trivia audience. Each row is scoped
// to its prompt family: Uruguay in football differs from Uruguay in geography.
// Unrated names stay in the middle, never automatically in the top tiers.
const ratings = new Map<string, number>();
function rate(category: string, points: number, names: string) {
  for (const name of names.split("|"))
    ratings.set(category + "/" + name.toLowerCase(), points);
}

rate(
  "Languages",
  16,
  "English|Arabic|Spanish|French|German|Chinese|Japanese|Italian|Russian|Hindi|Portuguese|Korean",
);
rate(
  "Languages",
  31,
  "Dutch|Greek|Turkish|Latin|Swedish|Danish|Norwegian|Thai|Polish|Persian|Hebrew|Bengali|Urdu|Vietnamese|Indonesian|Finnish|Ukrainian|Romanian|Tamil|Swahili|Afrikaans",
);
rate(
  "Languages",
  52,
  "Basque|Hungarian|Welsh|Czech|Zulu|Catalan|Sanskrit|Esperanto|Malay|Icelandic|Croatian|Serbian|Armenian|Georgian|Nepali|Albanian|Mongolian|Irish|Bulgarian|Amharic|Somali|Tibetan",
);
rate(
  "Languages",
  73,
  "Afar|Akan|Yoruba|Xhosa|Azerbaijani|Pashto|Slovak|Navajo|Gujarati|Kannada|Bashkir|Quechua|Hausa|Lao|Marathi|Tatar|Yiddish|Belarusian|Maltese|Maori|Javanese|Manx|Samoan|Malayalam|Fijian|Haitian|Chichewa|Galician|Aymara|Kashmiri|Kazakh|Greenlandic",
);
rate(
  "Languages",
  88,
  "Abkhazian|Ossetian|Bislama|Avar|Bambara|Chamorro|Corsican|Faroese|Guarani|Lingala|Shona|Telugu|Chuvash|Ojibwa|Limburgian|Walloon|Twi|Tigrinya|Assamese|Occitan|Tahitian|Northern Sami|West Frisian|Aragonese",
);
rate(
  "Languages",
  98,
  "Dzongkha|Kuanyama|Volapük|Sichuan Yi|Inupiak|Luba-Katanga|Ndonga|Zhuang|Interlingue",
);

rate(
  "Geography",
  16,
  "United States|United Kingdom|France|Germany|China|Japan|Canada|Brazil|India|Russia|Spain|Italy|Australia|Mexico|Egypt|Argentina|South Africa|Saudi Arabia|South Korea",
);
rate(
  "Geography",
  32,
  "Netherlands|Belgium|Greece|Portugal|Türkiye|Turkey|Sweden|Ireland|Norway|Finland|Denmark|Switzerland|Austria|Poland|Pakistan|Iran|Iraq|United Arab Emirates|Morocco|Algeria|Colombia|Chile|Peru|Indonesia|Thailand|Vietnam|New Zealand|Nigeria|Kenya|Israel|Palestine|North Korea|Ukraine|Singapore|Philippines|Jamaica|Antarctica|Qatar|Jordan|Lebanon|Syria|Afghanistan|Iceland|Cuba|Taiwan",
);
rate(
  "Geography",
  48,
  "Bangladesh|Croatia|Nepal|Fiji|Greenland|Vatican City|Madagascar|Uruguay|Romania|Hungary|Serbia|Czechia|Czech Republic|Ethiopia|Tunisia|Ghana|Malaysia|Sudan|Venezuela|Libya|Oman|Kuwait|Costa Rica|Cyprus|Malta|Monaco|Sri Lanka|Yemen|Zimbabwe|Somalia|Bahrain|Ecuador|Bahamas|Panama",
);
rate(
  "Geography",
  72,
  "Andorra|Liechtenstein|Luxembourg|Bhutan|Burundi|Belize|Mali|Gabon|Malawi|Laos|Albania|Armenia|Mongolia|Tajikistan|Moldova|Guyana|Suriname|Eritrea|Togo|Djibouti|Lesotho|Namibia|Dominica|Vanuatu|Samoa|Palau|Benin|San Marino|Kyrgyzstan|Turkmenistan|Botswana|Guinea-Bissau",
);
rate(
  "Geography",
  88,
  "Eswatini|Seychelles|Comoros|Cabo Verde|Brunei|Kiribati|Nauru|Tuvalu|Micronesia|Solomon Islands|Saint Kitts and Nevis|Marshall Islands|São Tomé and Príncipe|Sao Tome and Principe|Mauritania|Burkina Faso|Equatorial Guinea|East Timor|Saint Lucia|Saint Vincent and the Grenadines",
);
rate(
  "Geography",
  98,
  "Niue|Tokelau|Wallis and Futuna|Pitcairn Islands|Saint Pierre and Miquelon|Tristan da Cunha|Anguilla",
);

rate(
  "Capitals",
  16,
  "Paris|London|Tokyo|Berlin|Rome|Madrid|Moscow|Beijing|Cairo|Washington D.C.|Seoul|New Delhi|Mexico City|Ottawa",
);
rate(
  "Capitals",
  33,
  "Amsterdam|Athens|Lisbon|Vienna|Brussels|Stockholm|Oslo|Helsinki|Copenhagen|Dublin|Canberra|Bangkok|Buenos Aires|Brasilia|Brasília|Ankara|Riyadh|Abu Dhabi|Doha|Baghdad|Damascus|Beirut|Amman|Tehran|Islamabad|Warsaw|Prague|Jakarta|Singapore|Nairobi|Lima|Kyiv|Kiev|Kabul|Manila|Tunis",
);
rate(
  "Capitals",
  71,
  "Rabat|Reykjavik|Reykjavík|Tallinn|Vilnius|Bratislava|Hanoi|Montevideo|Tbilisi|Yerevan|Valletta|Quito|Baku|Kathmandu|Kigali|Lusaka|Bamako|Accra|Dodoma|Dakar|Muscat|Vientiane|Tirana|Maputo|Dhaka|Lagos|Wellington|Sofia|Belgrade",
);
rate(
  "Capitals",
  88,
  "Ulaanbaatar|Bishkek|Thimphu|Paramaribo|Dushanbe|Gaborone|Yamoussoukro|Naypyidaw|Port Vila|Maseru|Windhoek|Ngerulmud|Ouagadougou|Nuku'alofa|Ljubljana|Podgorica",
);
rate(
  "Capitals",
  98,
  "Funafuti|Moroni|Palikir|Majuro|Tarawa|Bandar Seri Begawan|Sri Jayawardenepura Kotte",
);

rate(
  "Chemistry",
  16,
  "Oxygen|Hydrogen|Carbon|Gold|Iron|Silver|Helium|Nitrogen|Copper|Sodium|Calcium|Chlorine",
);
rate(
  "Chemistry",
  32,
  "Aluminum|Aluminium|Lithium|Lead|Zinc|Tin|Mercury|Neon|Sulfur|Sulphur|Magnesium|Potassium|Silicon|Uranium|Platinum|Nickel|Titanium|Fluorine|Phosphorus|Iodine|Argon",
);
rate(
  "Chemistry",
  49,
  "Cobalt|Boron|Bromine|Plutonium|Radium|Arsenic|Chromium|Manganese|Tungsten|Krypton|Xenon|Radon|Barium|Gallium|Beryllium|Francium|Cesium|Caesium|Rubidium|Strontium|Scandium",
);
rate(
  "Chemistry",
  72,
  "Vanadium|Palladium|Selenium|Cadmium|Bismuth|Germanium|Antimony|Zirconium|Iridium|Polonium|Neptunium|Rhodium|Thorium|Astatine|Yttrium|Indium|Tellurium|Oganesson|Molybdenum|Technetium",
);
rate(
  "Chemistry",
  88,
  "Osmium|Rhenium|Promethium|Berkelium|Praseodymium|Samarium|Hafnium|Tantalum|Terbium|Americium|Curium|Einsteinium|Erbium|Ytterbium|Ruthenium|Holmium|Niobium|Dysprosium|Lanthanum|Thallium|Actinium|Protactinium|Gadolinium|Cerium|Europium|Neodymium",
);
rate(
  "Chemistry",
  98,
  "Meitnerium|Roentgenium|Seaborgium|Darmstadtium|Lawrencium|Livermorium|Dubnium|Bohrium|Hassium|Mendelevium|Copernicium|Flerovium|Nihonium|Tennessine|Moscovium|Lutetium|Thulium|Fermium|Nobelium|Californium",
);

rate(
  "World clocks",
  16,
  "New York|Los Angeles|Chicago|Toronto|Mexico City|Denver|Vancouver|Miami|Phoenix|Detroit|Buenos Aires|Sao Paulo",
);
rate(
  "World clocks",
  34,
  "Havana|Lima|Santiago|Bogota|Caracas|Montreal|Argentina|Jamaica|Costa Rica|Panama|Anchorage|Puerto Rico|Indianapolis",
);
rate(
  "World clocks",
  78,
  "Yellowknife|Whitehorse|Goose Bay|La Paz|Dawson|Boa Vista|Juneau|Montevideo|Paramaribo|Iqaluit|Tijuana|Yakutat|Sitka|Moncton|Cambridge Bay",
);
rate(
  "World clocks",
  94,
  "Pangnirtung|Rankin Inlet|Eirunepe|Araguaina|Metlakatla|Indiana|Resolute|Ojinaga|Blanc-Sablon",
);

rate("Football", 15, "Brazil|Argentina|France");
rate("Football", 30, "Germany|Spain|England");
rate("Football", 43, "Italy");
rate("Football", 71, "Uruguay");
rate("Planets", 14, "Earth|Mars|Jupiter");
rate("Planets", 28, "Venus|Saturn|Mercury");
rate("Planets", 44, "Uranus|Neptune");
rate("Months", 15, "January|December|July|May");
rate("Months", 27, "February|March|June|October");
rate("Months", 36, "April|September|August|November");
rate("Animals", 16, "Dragon|Tiger|Dog|Rat");
rate("Animals", 32, "Monkey|Rabbit|Pig|Horse|Snake");
rate("Animals", 49, "Ox|Rooster|Goat");
rate("Zodiac", 18, "Leo|Aries|Scorpio|Gemini");
rate("Zodiac", 31, "Taurus|Cancer|Virgo|Libra|Pisces");
rate("Zodiac", 43, "Aquarius|Capricorn|Sagittarius");

export function estimatePoints(category: string, text: string, name: string) {
  // Simple arithmetic has no reliable rarity signal. Identical tasks pay equally.
  if (category === "Numbers") return 25;
  if (category === "Mathematics") return 50;
  if (category === "Calendar") return 60;
  const base = ratings.get(category + "/" + name.toLowerCase()) ?? 56;
  const letter = text.match(
    /(?:letter |containing |with )“?([A-Z])(?:”|\b)/,
  )?.[1];
  const startsWithClue = letter && name.startsWith(letter);
  return startsWithClue ? Math.max(10, base - 4) : base;
}
