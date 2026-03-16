# 🍁 Payroll CA — Canadian Payroll Calculator

A React Native / Expo app for calculating Canadian payroll deductions.
Covers all provinces & territories using official CRA T4032 2025 rates.

---

## Features

### Earnings Inputs
- Regular / Base Pay
- Bonus (supplemental pay)
- Vacation / Holiday Pay
- Taxable Benefits (auto allowance, group life, etc.)

### Deductions
- **Pre-tax:** RRSP, Union Dues, Group Benefits, Other (reduces income tax only — NOT CPP/EI base)
- **Pension Adjustment** (T4 Box 52 — affects RRSP room, not cash)
- **Post-tax:** Charitable donations, garnishments, etc.

### Statutory Calculations (CRA T4032 2025)
- **CPP / QPP** including CPP2 / QPP2 second additional contributions
- **EI** with Quebec reduced rate
- **QPIP** (Quebec Parental Insurance Plan) — separate from EI for QC
- **Federal Income Tax** with TD1 claim codes 0–10
- **Provincial / Territorial Income Tax** for all 13 provinces & territories
  - Ontario surtax included
  - Quebec uses QPP + QPIP instead of CPP/EI

### Results / Pay Stub
- Net pay highlighted
- Insurable Earnings (per period + annualized)
- Pensionable Earnings (per period + annualized)
- CPP/EI annual maximums progress bars
- Employer cost summary (CPP match + EI ×1.4)
- Annual projections
- Effective federal / provincial / total tax rates with visual bar

### Pay Frequencies
- Weekly (52×/year)
- Bi-Weekly (26×/year)
- Semi-Monthly (24×/year)
- Monthly (12×/year)

### Auto-Update Architecture
The app ships with bundled 2025 CRA rates. On launch it attempts to fetch
a `rates.json` from your configured CDN URL. If unavailable, bundled rates
are used silently. Update `RATES_URL` in `src/data/craRates.js` with your
hosted endpoint.

---

## Setup & Installation

### Prerequisites
- Node.js 18+
- npm or yarn
- Expo CLI: `npm install -g expo-cli`
- For Android: Android Studio + Android SDK, or Expo Go app on device

### Install

```bash
cd PayrollCA
npm install
```

### Run (Development)

```bash
# Start Metro bundler
npx expo start

# Open on Android emulator or device
npx expo start --android

# Open on iOS simulator
npx expo start --ios

# Open in web browser
npx expo start --web
```

### Build Android APK (Production)

Using EAS Build (recommended):
```bash
npm install -g eas-cli
eas login
eas build:configure
eas build --platform android
```

Or local build (requires Android SDK):
```bash
npx expo run:android
```

---

## Project Structure

```
PayrollCA/
├── App.js                          # Root: tab navigation, state, calculate button
├── app.json                        # Expo configuration
├── package.json
├── src/
│   ├── data/
│   │   └── craRates.js             # All CRA 2025 rates + fetchLatestRates()
│   ├── engine/
│   │   └── PayrollEngine.js        # Core calculation logic (CPP, EI, income tax)
│   ├── theme/
│   │   └── theme.js                # Colors, typography, spacing tokens
│   ├── components/
│   │   └── UI.js                   # Shared components: inputs, cards, stub rows
│   └── screens/
│       ├── EarningsScreen.js       # Tab 1: earnings input
│       ├── DeductionsScreen.js     # Tab 2: pre/post-tax deductions
│       ├── SetupScreen.js          # Tab 3: frequency, province, TD1, YTD
│       └── ResultsScreen.js        # Tab 4: full pay stub + analytics
```

---

## CRA Rate Sources

| Item | Rate | Max | Source |
|------|------|-----|--------|
| CPP Employee | 5.95% | $4,034.10 | T4032-2025 |
| CPP2 Employee | 4.00% | $396.00 | T4032-2025 |
| CPP YMPE | — | $71,300 | CRA 2025 |
| CPP YAMPE | — | $81,200 | CRA 2025 |
| EI Employee | 1.66% | $1,090.62 | T4032-2025 |
| EI MIE | — | $65,700 | CRA 2025 |
| EI Quebec | 1.34% | $880.38 | T4032-2025 |
| QPP Employee | 6.40% | $4,348.84 | Revenu Québec 2025 |
| QPIP Employee | 0.494% | $484.12 | Revenu Québec 2025 |
| Federal BPA | — | $16,129 | CRA 2025 |

Federal brackets, provincial brackets, and BPAs for all 13 provinces/territories
are in `src/data/craRates.js`.

---

## Disclaimer

This application uses published CRA T4032 payroll deduction tables for estimation
purposes only. Always verify payroll deductions using:
- CRA's official **Payroll Deductions Online Calculator (PDOC)**:
  https://www.canada.ca/en/revenue-agency/services/e-services/e-services-businesses/payroll-deductions-online-calculator.html
- **Revenu Québec** TP-1015.3 tables for Quebec employees

Consult a certified payroll professional (CPM/PCP) for compliance advice.

---

## License

MIT — Free to use, modify, and distribute.
