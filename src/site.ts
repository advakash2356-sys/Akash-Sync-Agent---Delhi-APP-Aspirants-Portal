export const REPO = 'https://github.com/advakash2356-sys/Akash-Sync-Agent---Delhi-APP-Aspirants-Portal'
export const ISSUES = `${REPO}/issues`
/** Optional: a monitored address for privacy requests. Never an admin mailbox. Falls back to GitHub issues. */
export const PRIVACY_CONTACT = (import.meta.env.VITE_PRIVACY_CONTACT as string | undefined)?.trim() || ''
