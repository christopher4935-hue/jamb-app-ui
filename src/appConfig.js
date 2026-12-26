// The address of your live website, for example 'https://example.vercel.app'
// (no slash at the end). The Android app fetches new questions from here, and
// WhatsApp messages link to it. The website itself works without it.
export const LIVE_SITE = ''

// Change to true once the Android app is tested: the website then shows only
// the admin panel. The app itself is never affected.
export const ADMIN_ONLY = false

// An email or phone number for privacy questions, shown in the privacy policy.
export const CONTACT = ''

// True in the Android build (npm run build:app).
export const IS_APP = import.meta.env.MODE === 'app'
