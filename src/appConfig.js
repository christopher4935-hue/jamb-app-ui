// The address of your live website, for example 'https://example.vercel.app'
// (no slash at the end). The Android app fetches new questions from here, and
// WhatsApp messages link to it. The website itself works without it.
export const LIVE_SITE = ''

// True in the Android build (npm run build:app).
export const IS_APP = import.meta.env.MODE === 'app'
