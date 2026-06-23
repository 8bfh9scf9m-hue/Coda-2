// ---------------------------------------------------------------------------
// CHANGE YOUR APP NAME HERE (one place, used everywhere).
// ---------------------------------------------------------------------------
export const APP_NAME = "Coda";
export const APP_TAGLINE = "Look back on every gig you've ever been to.";

// Default assumed length of a concert when none is entered (minutes).
export const DEFAULT_SHOW_MINUTES = 150;

// Currencies the user can choose from (they pick one, it sticks).
export const CURRENCIES: { code: string; symbol: string; label: string }[] = [
  { code: "GBP", symbol: "£", label: "GBP (£)" },
  { code: "USD", symbol: "$", label: "USD ($)" },
  { code: "EUR", symbol: "€", label: "EUR (€)" },
  { code: "AUD", symbol: "A$", label: "AUD (A$)" },
  { code: "CAD", symbol: "C$", label: "CAD (C$)" },
  { code: "JPY", symbol: "¥", label: "JPY (¥)" },
  { code: "SEK", symbol: "kr", label: "SEK (kr)" },
  { code: "NOK", symbol: "kr", label: "NOK (kr)" },
  { code: "DKK", symbol: "kr", label: "DKK (kr)" },
  { code: "CHF", symbol: "Fr", label: "CHF (Fr)" },
];

// Country list for the show form.
export const COUNTRIES: string[] = [
  "United Kingdom", "Ireland", "United States", "Canada", "Mexico",
  "France", "Germany", "Netherlands", "Belgium", "Spain",
  "Portugal", "Italy", "Switzerland", "Austria", "Denmark",
  "Sweden", "Norway", "Finland", "Iceland", "Poland",
  "Czech Republic", "Hungary", "Greece", "Croatia", "Australia",
  "New Zealand", "Japan", "South Korea", "China", "Singapore",
  "Thailand", "India", "Brazil", "Argentina", "Chile",
  "South Africa", "United Arab Emirates", "Other",
];
