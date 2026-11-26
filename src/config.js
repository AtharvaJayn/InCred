// Site settings you may need to change.

// Where the audit form sends its answers: the Google Apps Script Web app URL (ends in /exec) from
// google-sheet/apps-script.gs. Leave empty and the form sends nothing (it shows the answers to email instead).
// Sheet: https://docs.google.com/spreadsheets/d/1GZbm-eG-7qIRmfTCk8MmW-Ht8J17BvevvWvUitjROzo/edit
export const SHEET_ENDPOINT = 'https://script.google.com/macros/s/AKfycbxJNrGlHIXb_zM6vL5Ozru8j44ncm5UmwxI93qc2KSy9Lv5074qSrncHxbI27RUKOUf/exec';

// Google Analytics 4 Measurement ID (looks like G-XXXXXXXXXX), from GA Admin > Data streams > the incred.co stream.
// Not a secret: it is visible in every visitor's browser. Leave empty and the site sends nothing to Analytics.
// Sends only from the live site (incred.co), never from npm run dev or Vercel preview links. See src/lib/analytics.js.
export const GA_MEASUREMENT_ID = '';
