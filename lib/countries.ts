export type WorldRegion = "Africa" | "Americas" | "Asia" | "Europe" | "Oceania";

export const WORLD_REGIONS: ("All" | WorldRegion)[] = [
  "All",
  "Africa",
  "Americas",
  "Asia",
  "Europe",
  "Oceania",
];

export const VOTER_TITLES = [
  "Citizen",
  "Ambassador",
  "Delegate",
  "Patriot",
  "Diplomat",
  "Consul",
  "Envoy",
  "Supporter",
] as const;

export type CountryData = {
  code: string;
  name: string;
  flagEmoji: string;
  region: WorldRegion;
};

// Standard Unicode country flag emoji generator from ISO 3166-1 alpha-2 code
export function codeToFlagEmoji(code: string): string {
  if (!code || code.length !== 2) return "🏳️";
  const upper = code.toUpperCase();
  const first = 0x1F1E6 + upper.charCodeAt(0) - 65;
  const second = 0x1F1E6 + upper.charCodeAt(1) - 65;
  return String.fromCodePoint(first, second);
}

export function getFlagUrl(code: string): string {
  return `https://flagcdn.com/w80/${code.toLowerCase()}.png`;
}

export function getFlagSvgUrl(code: string): string {
  return `https://flagcdn.com/${code.toLowerCase()}.svg`;
}

export const COUNTRIES: CountryData[] = [
  { code: "AF", name: "Afghanistan", flagEmoji: "🇦🇫", region: "Asia" },
  { code: "AL", name: "Albania", flagEmoji: "🇦🇱", region: "Europe" },
  { code: "DZ", name: "Algeria", flagEmoji: "🇩🇿", region: "Africa" },
  { code: "AD", name: "Andorra", flagEmoji: "🇦🇩", region: "Europe" },
  { code: "AO", name: "Angola", flagEmoji: "🇦🇴", region: "Africa" },
  { code: "AG", name: "Antigua and Barbuda", flagEmoji: "🇦🇬", region: "Americas" },
  { code: "AR", name: "Argentina", flagEmoji: "🇦🇷", region: "Americas" },
  { code: "AM", name: "Armenia", flagEmoji: "🇦🇲", region: "Asia" },
  { code: "AU", name: "Australia", flagEmoji: "🇦🇺", region: "Oceania" },
  { code: "AT", name: "Austria", flagEmoji: "🇦🇹", region: "Europe" },
  { code: "AZ", name: "Azerbaijan", flagEmoji: "🇦🇿", region: "Asia" },
  { code: "BS", name: "Bahamas", flagEmoji: "🇧🇸", region: "Americas" },
  { code: "BH", name: "Bahrain", flagEmoji: "🇧🇭", region: "Asia" },
  { code: "BD", name: "Bangladesh", flagEmoji: "🇧🇩", region: "Asia" },
  { code: "BB", name: "Barbados", flagEmoji: "🇧🇧", region: "Americas" },
  { code: "BY", name: "Belarus", flagEmoji: "🇧🇾", region: "Europe" },
  { code: "BE", name: "Belgium", flagEmoji: "🇧🇪", region: "Europe" },
  { code: "BZ", name: "Belize", flagEmoji: "🇧🇿", region: "Americas" },
  { code: "BJ", name: "Benin", flagEmoji: "🇧🇯", region: "Africa" },
  { code: "BT", name: "Bhutan", flagEmoji: "🇧🇹", region: "Asia" },
  { code: "BO", name: "Bolivia", flagEmoji: "🇧🇴", region: "Americas" },
  { code: "BA", name: "Bosnia and Herzegovina", flagEmoji: "🇧🇦", region: "Europe" },
  { code: "BW", name: "Botswana", flagEmoji: "🇧🇼", region: "Africa" },
  { code: "BR", name: "Brazil", flagEmoji: "🇧🇷", region: "Americas" },
  { code: "BN", name: "Brunei", flagEmoji: "🇧🇳", region: "Asia" },
  { code: "BG", name: "Bulgaria", flagEmoji: "🇧🇬", region: "Europe" },
  { code: "BF", name: "Burkina Faso", flagEmoji: "🇧🇫", region: "Africa" },
  { code: "BI", name: "Burundi", flagEmoji: "🇧🇮", region: "Africa" },
  { code: "CV", name: "Cabo Verde", flagEmoji: "🇨🇻", region: "Africa" },
  { code: "KH", name: "Cambodia", flagEmoji: "🇰🇭", region: "Asia" },
  { code: "CM", name: "Cameroon", flagEmoji: "🇨🇲", region: "Africa" },
  { code: "CA", name: "Canada", flagEmoji: "🇨🇦", region: "Americas" },
  { code: "CF", name: "Central African Republic", flagEmoji: "🇨🇫", region: "Africa" },
  { code: "TD", name: "Chad", flagEmoji: "🇹🇩", region: "Africa" },
  { code: "CL", name: "Chile", flagEmoji: "🇨🇱", region: "Americas" },
  { code: "CN", name: "China", flagEmoji: "🇨🇳", region: "Asia" },
  { code: "CO", name: "Colombia", flagEmoji: "🇨🇴", region: "Americas" },
  { code: "KM", name: "Comoros", flagEmoji: "🇰🇲", region: "Africa" },
  { code: "CG", name: "Congo", flagEmoji: "🇨🇬", region: "Africa" },
  { code: "CD", name: "DR Congo", flagEmoji: "🇨🇩", region: "Africa" },
  { code: "CR", name: "Costa Rica", flagEmoji: "🇨🇷", region: "Americas" },
  { code: "CI", name: "Côte d'Ivoire", flagEmoji: "🇨🇮", region: "Africa" },
  { code: "HR", name: "Croatia", flagEmoji: "🇭🇷", region: "Europe" },
  { code: "CU", name: "Cuba", flagEmoji: "🇨🇺", region: "Americas" },
  { code: "CY", name: "Cyprus", flagEmoji: "🇨🇾", region: "Asia" },
  { code: "CZ", name: "Czech Republic", flagEmoji: "🇨🇿", region: "Europe" },
  { code: "DK", name: "Denmark", flagEmoji: "🇩🇰", region: "Europe" },
  { code: "DJ", name: "Djibouti", flagEmoji: "🇩🇯", region: "Africa" },
  { code: "DM", name: "Dominica", flagEmoji: "🇩🇲", region: "Americas" },
  { code: "DO", name: "Dominican Republic", flagEmoji: "🇩🇴", region: "Americas" },
  { code: "EC", name: "Ecuador", flagEmoji: "🇪🇨", region: "Americas" },
  { code: "EG", name: "Egypt", flagEmoji: "🇪🇬", region: "Africa" },
  { code: "SV", name: "El Salvador", flagEmoji: "🇸🇻", region: "Americas" },
  { code: "GQ", name: "Equatorial Guinea", flagEmoji: "🇬🇶", region: "Africa" },
  { code: "ER", name: "Eritrea", flagEmoji: "🇪🇷", region: "Africa" },
  { code: "EE", name: "Estonia", flagEmoji: "🇪🇪", region: "Europe" },
  { code: "SZ", name: "Eswatini", flagEmoji: "🇸🇿", region: "Africa" },
  { code: "ET", name: "Ethiopia", flagEmoji: "🇪🇹", region: "Africa" },
  { code: "FJ", name: "Fiji", flagEmoji: "🇫🇯", region: "Oceania" },
  { code: "FI", name: "Finland", flagEmoji: "🇫🇮", region: "Europe" },
  { code: "FR", name: "France", flagEmoji: "🇫🇷", region: "Europe" },
  { code: "GA", name: "Gabon", flagEmoji: "🇬🇦", region: "Africa" },
  { code: "GM", name: "Gambia", flagEmoji: "🇬🇲", region: "Africa" },
  { code: "GE", name: "Georgia", flagEmoji: "🇬🇪", region: "Asia" },
  { code: "DE", name: "Germany", flagEmoji: "🇩🇪", region: "Europe" },
  { code: "GH", name: "Ghana", flagEmoji: "🇬🇭", region: "Africa" },
  { code: "GR", name: "Greece", flagEmoji: "🇬🇷", region: "Europe" },
  { code: "GD", name: "Grenada", flagEmoji: "🇬🇩", region: "Americas" },
  { code: "GT", name: "Guatemala", flagEmoji: "🇬🇹", region: "Americas" },
  { code: "GN", name: "Guinea", flagEmoji: "🇬🇳", region: "Africa" },
  { code: "GW", name: "Guinea-Bissau", flagEmoji: "🇬🇼", region: "Africa" },
  { code: "GY", name: "Guyana", flagEmoji: "🇬🇾", region: "Americas" },
  { code: "HT", name: "Haiti", flagEmoji: "🇭🇹", region: "Americas" },
  { code: "HN", name: "Honduras", flagEmoji: "🇭🇳", region: "Americas" },
  { code: "HU", name: "Hungary", flagEmoji: "🇭🇺", region: "Europe" },
  { code: "IS", name: "Iceland", flagEmoji: "🇮🇸", region: "Europe" },
  { code: "IN", name: "India", flagEmoji: "🇮🇳", region: "Asia" },
  { code: "ID", name: "Indonesia", flagEmoji: "🇮🇩", region: "Asia" },
  { code: "IR", name: "Iran", flagEmoji: "🇮🇷", region: "Asia" },
  { code: "IQ", name: "Iraq", flagEmoji: "🇮🇶", region: "Asia" },
  { code: "IE", name: "Ireland", flagEmoji: "🇮🇪", region: "Europe" },
  { code: "IL", name: "Israel", flagEmoji: "🇮🇱", region: "Asia" },
  { code: "IT", name: "Italy", flagEmoji: "🇮🇹", region: "Europe" },
  { code: "JM", name: "Jamaica", flagEmoji: "🇯🇲", region: "Americas" },
  { code: "JP", name: "Japan", flagEmoji: "🇯🇵", region: "Asia" },
  { code: "JO", name: "Jordan", flagEmoji: "🇯🇴", region: "Asia" },
  { code: "KZ", name: "Kazakhstan", flagEmoji: "🇰🇿", region: "Asia" },
  { code: "KE", name: "Kenya", flagEmoji: "🇰🇪", region: "Africa" },
  { code: "KI", name: "Kiribati", flagEmoji: "🇰🇮", region: "Oceania" },
  { code: "KP", name: "North Korea", flagEmoji: "🇰🇵", region: "Asia" },
  { code: "KR", name: "South Korea", flagEmoji: "🇰🇷", region: "Asia" },
  { code: "KW", name: "Kuwait", flagEmoji: "🇰🇼", region: "Asia" },
  { code: "KG", name: "Kyrgyzstan", flagEmoji: "🇰🇬", region: "Asia" },
  { code: "LA", name: "Laos", flagEmoji: "🇱🇦", region: "Asia" },
  { code: "LV", name: "Latvia", flagEmoji: "🇱🇻", region: "Europe" },
  { code: "LB", name: "Lebanon", flagEmoji: "🇱🇧", region: "Asia" },
  { code: "LS", name: "Lesotho", flagEmoji: "🇱🇸", region: "Africa" },
  { code: "LR", name: "Liberia", flagEmoji: "🇱🇷", region: "Africa" },
  { code: "LY", name: "Libya", flagEmoji: "🇱🇾", region: "Africa" },
  { code: "LI", name: "Liechtenstein", flagEmoji: "🇱🇮", region: "Europe" },
  { code: "LT", name: "Lithuania", flagEmoji: "🇱🇹", region: "Europe" },
  { code: "LU", name: "Luxembourg", flagEmoji: "🇱🇺", region: "Europe" },
  { code: "MG", name: "Madagascar", flagEmoji: "🇲🇬", region: "Africa" },
  { code: "MW", name: "Malawi", flagEmoji: "🇲🇼", region: "Africa" },
  { code: "MY", name: "Malaysia", flagEmoji: "🇲🇾", region: "Asia" },
  { code: "MV", name: "Maldives", flagEmoji: "🇲🇻", region: "Asia" },
  { code: "ML", name: "Mali", flagEmoji: "🇲🇱", region: "Africa" },
  { code: "MT", name: "Malta", flagEmoji: "🇲🇹", region: "Europe" },
  { code: "MH", name: "Marshall Islands", flagEmoji: "🇲🇭", region: "Oceania" },
  { code: "MR", name: "Mauritania", flagEmoji: "🇲🇷", region: "Africa" },
  { code: "MU", name: "Mauritius", flagEmoji: "🇲🇺", region: "Africa" },
  { code: "MX", name: "Mexico", flagEmoji: "🇲🇽", region: "Americas" },
  { code: "FM", name: "Micronesia", flagEmoji: "🇫🇲", region: "Oceania" },
  { code: "MD", name: "Moldova", flagEmoji: "🇲🇩", region: "Europe" },
  { code: "MC", name: "Monaco", flagEmoji: "🇲🇨", region: "Europe" },
  { code: "MN", name: "Mongolia", flagEmoji: "🇲🇳", region: "Asia" },
  { code: "ME", name: "Montenegro", flagEmoji: "🇲🇪", region: "Europe" },
  { code: "MA", name: "Morocco", flagEmoji: "🇲🇦", region: "Africa" },
  { code: "MZ", name: "Mozambique", flagEmoji: "🇲🇿", region: "Africa" },
  { code: "MM", name: "Myanmar", flagEmoji: "🇲🇲", region: "Asia" },
  { code: "NA", name: "Namibia", flagEmoji: "🇳🇦", region: "Africa" },
  { code: "NR", name: "Nauru", flagEmoji: "🇳🇷", region: "Oceania" },
  { code: "NP", name: "Nepal", flagEmoji: "🇳🇵", region: "Asia" },
  { code: "NL", name: "Netherlands", flagEmoji: "🇳🇱", region: "Europe" },
  { code: "NZ", name: "New Zealand", flagEmoji: "🇳🇿", region: "Oceania" },
  { code: "NI", name: "Nicaragua", flagEmoji: "🇳🇮", region: "Americas" },
  { code: "NE", name: "Niger", flagEmoji: "🇳🇪", region: "Africa" },
  { code: "NG", name: "Nigeria", flagEmoji: "🇳🇬", region: "Africa" },
  { code: "MK", name: "North Macedonia", flagEmoji: "🇲🇰", region: "Europe" },
  { code: "NO", name: "Norway", flagEmoji: "🇳🇴", region: "Europe" },
  { code: "OM", name: "Oman", flagEmoji: "🇴🇲", region: "Asia" },
  { code: "PK", name: "Pakistan", flagEmoji: "🇵🇰", region: "Asia" },
  { code: "PW", name: "Palau", flagEmoji: "🇵🇼", region: "Oceania" },
  { code: "PS", name: "Palestine", flagEmoji: "🇵🇸", region: "Asia" },
  { code: "PA", name: "Panama", flagEmoji: "🇵🇦", region: "Americas" },
  { code: "PG", name: "Papua New Guinea", flagEmoji: "🇵🇬", region: "Oceania" },
  { code: "PY", name: "Paraguay", flagEmoji: "🇵🇾", region: "Americas" },
  { code: "PE", name: "Peru", flagEmoji: "🇵🇪", region: "Americas" },
  { code: "PH", name: "Philippines", flagEmoji: "🇵🇭", region: "Asia" },
  { code: "PL", name: "Poland", flagEmoji: "🇵🇱", region: "Europe" },
  { code: "PT", name: "Portugal", flagEmoji: "🇵🇹", region: "Europe" },
  { code: "QA", name: "Qatar", flagEmoji: "🇶🇦", region: "Asia" },
  { code: "RO", name: "Romania", flagEmoji: "🇷🇴", region: "Europe" },
  { code: "RU", name: "Russia", flagEmoji: "🇷🇺", region: "Europe" },
  { code: "RW", name: "Rwanda", flagEmoji: "🇷🇼", region: "Africa" },
  { code: "KN", name: "Saint Kitts and Nevis", flagEmoji: "🇰🇳", region: "Americas" },
  { code: "LC", name: "Saint Lucia", flagEmoji: "🇱🇨", region: "Americas" },
  { code: "VC", name: "Saint Vincent and the Grenadines", flagEmoji: "🇻🇨", region: "Americas" },
  { code: "WS", name: "Samoa", flagEmoji: "🇼🇸", region: "Oceania" },
  { code: "SM", name: "San Marino", flagEmoji: "🇸🇲", region: "Europe" },
  { code: "ST", name: "Sao Tome and Principe", flagEmoji: "🇸🇹", region: "Africa" },
  { code: "SA", name: "Saudi Arabia", flagEmoji: "🇸🇦", region: "Asia" },
  { code: "SN", name: "Senegal", flagEmoji: "🇸🇳", region: "Africa" },
  { code: "RS", name: "Serbia", flagEmoji: "🇷🇸", region: "Europe" },
  { code: "SC", name: "Seychelles", flagEmoji: "🇸🇨", region: "Africa" },
  { code: "SL", name: "Sierra Leone", flagEmoji: "🇸🇱", region: "Africa" },
  { code: "SG", name: "Singapore", flagEmoji: "🇸🇬", region: "Asia" },
  { code: "SK", name: "Slovakia", flagEmoji: "🇸🇰", region: "Europe" },
  { code: "SI", name: "Slovenia", flagEmoji: "🇸🇮", region: "Europe" },
  { code: "SB", name: "Solomon Islands", flagEmoji: "🇸🇧", region: "Oceania" },
  { code: "SO", name: "Somalia", flagEmoji: "🇸🇴", region: "Africa" },
  { code: "ZA", name: "South Africa", flagEmoji: "🇿🇦", region: "Africa" },
  { code: "SS", name: "South Sudan", flagEmoji: "🇸🇸", region: "Africa" },
  { code: "ES", name: "Spain", flagEmoji: "🇪🇸", region: "Europe" },
  { code: "LK", name: "Sri Lanka", flagEmoji: "🇱🇰", region: "Asia" },
  { code: "SD", name: "Sudan", flagEmoji: "🇸🇩", region: "Africa" },
  { code: "SR", name: "Suriname", flagEmoji: "🇸🇷", region: "Americas" },
  { code: "SE", name: "Sweden", flagEmoji: "🇸🇪", region: "Europe" },
  { code: "CH", name: "Switzerland", flagEmoji: "🇨🇭", region: "Europe" },
  { code: "SY", name: "Syria", flagEmoji: "🇸🇾", region: "Asia" },
  { code: "TW", name: "Taiwan", flagEmoji: "🇹🇼", region: "Asia" },
  { code: "TJ", name: "Tajikistan", flagEmoji: "🇹🇯", region: "Asia" },
  { code: "TZ", name: "Tanzania", flagEmoji: "🇹🇿", region: "Africa" },
  { code: "TH", name: "Thailand", flagEmoji: "🇹🇭", region: "Asia" },
  { code: "TL", name: "Timor-Leste", flagEmoji: "🇹🇱", region: "Asia" },
  { code: "TG", name: "Togo", flagEmoji: "🇹🇬", region: "Africa" },
  { code: "TO", name: "Tonga", flagEmoji: "🇹🇴", region: "Oceania" },
  { code: "TT", name: "Trinidad and Tobago", flagEmoji: "🇹🇹", region: "Americas" },
  { code: "TN", name: "Tunisia", flagEmoji: "🇹🇳", region: "Africa" },
  { code: "TR", name: "Turkey", flagEmoji: "🇹🇷", region: "Asia" },
  { code: "TM", name: "Turkmenistan", flagEmoji: "🇹🇲", region: "Asia" },
  { code: "TV", name: "Tuvalu", flagEmoji: "🇹🇻", region: "Oceania" },
  { code: "UG", name: "Uganda", flagEmoji: "🇺🇬", region: "Africa" },
  { code: "UA", name: "Ukraine", flagEmoji: "🇺🇦", region: "Europe" },
  { code: "AE", name: "United Arab Emirates", flagEmoji: "🇦🇪", region: "Asia" },
  { code: "GB", name: "United Kingdom", flagEmoji: "🇬🇧", region: "Europe" },
  { code: "US", name: "United States", flagEmoji: "🇺🇸", region: "Americas" },
  { code: "UY", name: "Uruguay", flagEmoji: "🇺🇾", region: "Americas" },
  { code: "UZ", name: "Uzbekistan", flagEmoji: "🇺🇿", region: "Asia" },
  { code: "VU", name: "Vanuatu", flagEmoji: "🇻🇺", region: "Oceania" },
  { code: "VA", name: "Vatican City", flagEmoji: "🇻🇦", region: "Europe" },
  { code: "VE", name: "Venezuela", flagEmoji: "🇻🇪", region: "Americas" },
  { code: "VN", name: "Vietnam", flagEmoji: "🇻🇳", region: "Asia" },
  { code: "YE", name: "Yemen", flagEmoji: "🇾🇪", region: "Asia" },
  { code: "ZM", name: "Zambia", flagEmoji: "🇿🇲", region: "Africa" },
  { code: "ZW", name: "Zimbabwe", flagEmoji: "🇿🇼", region: "Africa" },
];

const COUNTRY_MAP = new Map(COUNTRIES.map((c) => [c.code.toUpperCase(), c]));

export function getCountryByCode(code: string): CountryData | undefined {
  if (!code) return undefined;
  return COUNTRY_MAP.get(code.toUpperCase());
}

export function searchCountries(query: string, region: string = "All"): CountryData[] {
  const trimmed = query.trim().toLowerCase();
  let list = COUNTRIES;
  if (region && region !== "All") {
    list = list.filter((c) => c.region === region);
  }
  if (!trimmed) return list;
  return list.filter(
    (c) =>
      c.name.toLowerCase().includes(trimmed) ||
      c.code.toLowerCase().includes(trimmed)
  );
}
