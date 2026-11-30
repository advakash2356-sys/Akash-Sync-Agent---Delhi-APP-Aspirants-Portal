/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { Aspirant, KPIStats, AuthUser } from '../types';

const STORAGE_KEY = 'akash_sync_delhi_app_aspirants_v3';
const WEBHOOK_KEY = 'akash_sync_apps_script_url';
const USER_SESSION_KEY = 'akash_sync_current_user_v3';
const ARC_PROGRESS_PREFIX = 'akash_sync_arc_progress_';

// The Two Authorized Administrator Email Addresses
export const AUTHORIZED_ADMIN_EMAILS = [
  'adv.akash2356@gmail.com',
  'chachajionly@gmail.com'
];

export const isAdminEmail = (email?: string | null): boolean => {
  if (!email) return false;
  const clean = email.toLowerCase().trim();
  return AUTHORIZED_ADMIN_EMAILS.some(admin => admin.toLowerCase() === clean);
};

// Seed Data from the user's Google Sheet
const INITIAL_ASPIRANTS: Aspirant[] = [
  {
    candidateId: 'APP-2024-001',
    timestamp: '2024-05-10 10:15:00',
    name: 'Rahul Sharma',
    email: 'rahul.sharma@gmail.com',
    phone: '9876543210',
    experience: '3–5 Years',
    studyBand: '3–4 Hours/Day',
    consentConfirmed: true,
    outreachStatus: 'New',
    focusArea: 'Needs criminal law focus',
    targetYear: 'Advt. 11/2026'
  },
  {
    candidateId: 'APP-2024-002',
    timestamp: '2024-05-11 14:20:00',
    name: 'Priya Verma',
    email: 'priya.v.law@yahoo.com',
    phone: '9876543211',
    experience: '5+ Years',
    studyBand: 'Full-Time',
    consentConfirmed: true,
    outreachStatus: 'Contacted',
    focusArea: 'Interested in mock tests',
    targetYear: 'Advt. 11/2026'
  },
  {
    candidateId: 'APP-2024-003',
    timestamp: '2024-05-12 09:05:00',
    name: 'Amit Kumar',
    email: 'amit.kumar.adv@gmail.com',
    phone: '9876543212',
    experience: 'Under 3 Years',
    studyBand: '1–2 Hours/Day',
    consentConfirmed: false,
    outreachStatus: 'Study Group Added',
    focusArea: 'Working professional',
    targetYear: 'Foundation'
  }
];

export const getStoredAspirants = (): Aspirant[] => {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(INITIAL_ASPIRANTS));
      return INITIAL_ASPIRANTS;
    }
    return JSON.parse(raw);
  } catch (err) {
    return INITIAL_ASPIRANTS;
  }
};

export const saveAspirant = async (
  aspirantData: Omit<Aspirant, 'candidateId' | 'timestamp' | 'consentConfirmed' | 'outreachStatus'>
): Promise<{ aspirant: Aspirant; webhookSent: boolean; error?: string }> => {
  const currentList = getStoredAspirants();
  
  // Format sequential Candidate ID: APP-2026-XXX
  const now = new Date();
  const year = now.getFullYear();
  const seq = String(currentList.length + 1).padStart(3, '0');
  const candidateId = `APP-${year}-${seq}`;
  
  const timestamp = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')} ${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}:${String(now.getSeconds()).padStart(2, '0')}`;
  
  const newAspirant: Aspirant = {
    ...aspirantData,
    candidateId,
    timestamp,
    consentConfirmed: true,
    outreachStatus: 'New',
  };

  const updatedList = [newAspirant, ...currentList];
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(updatedList));
  } catch (err) {
    console.error('Failed to save aspirant to localStorage', err);
  }

  // Auto-login the registered user (Always aspirant role; admin access requires Admin Secure Login)
  const user: AuthUser = {
    name: newAspirant.name,
    email: newAspirant.email.toLowerCase().trim(),
    role: 'aspirant',
    candidateId: newAspirant.candidateId,
    phone: newAspirant.phone,
    experience: newAspirant.experience,
    studyBand: newAspirant.studyBand
  };
  setCurrentUser(user);

  // Webhook dispatch if configured
  const webhookUrl = getWebhookUrl();
  let webhookSent = false;
  let webhookError: string | undefined;

  if (webhookUrl) {
    try {
      await fetch(webhookUrl, {
        method: 'POST',
        mode: 'no-cors',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          candidateId: newAspirant.candidateId,
          timestamp: newAspirant.timestamp,
          name: newAspirant.name,
          email: newAspirant.email,
          phone: newAspirant.phone,
          experience: newAspirant.experience,
          studyBand: newAspirant.studyBand,
          consentConfirmed: 'Yes',
          outreachStatus: 'New',
          notes: newAspirant.focusArea || 'Web Portal Registration',
        }),
      });
      webhookSent = true;
    } catch (err: any) {
      webhookError = err?.message || 'Webhook transmission failed';
    }
  }

  return { aspirant: newAspirant, webhookSent, error: webhookError };
};

export const updateAspirantStatus = (candidateId: string, newStatus: Aspirant['outreachStatus']) => {
  const list = getStoredAspirants();
  const updated = list.map(item => item.candidateId === candidateId ? { ...item, outreachStatus: newStatus } : item);
  localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
  return updated;
};

export const calculateKPIs = (aspirants: Aspirant[]): KPIStats => {
  const totalRegistered = aspirants.length;
  const eligibleBarCandidates = aspirants.filter(
    a => a.experience === '3–5 Years' || a.experience === '5+ Years'
  ).length;
  const fullTimeScholars = aspirants.filter(a => a.studyBand === 'Full-Time').length;
  const leadsPendingContact = aspirants.filter(a => a.outreachStatus === 'New').length;

  return {
    totalRegistered,
    eligibleBarCandidates,
    fullTimeScholars,
    leadsPendingContact,
  };
};

export const getWebhookUrl = (): string => {
  return localStorage.getItem(WEBHOOK_KEY) || '';
};

export const setWebhookUrl = (url: string) => {
  localStorage.setItem(WEBHOOK_KEY, url.trim());
};

export const exportAspirantsToCSV = (aspirants: Aspirant[]): string => {
  const headers = [
    'Candidate ID',
    'Registration Timestamp',
    'Full Name',
    'Gmail / Email Address',
    'Contact Phone Number',
    'Experience at Bar (Years)',
    'Daily Study Band',
    'Data Consent Confirmed',
    'Outreach / Support Status',
    'Notes / Aspirant Focus Area'
  ];

  const rows = aspirants.map(a => [
    `"${a.candidateId}"`,
    `"${a.timestamp}"`,
    `"${a.name.replace(/"/g, '""')}"`,
    `"${a.email.replace(/"/g, '""')}"`,
    `"${a.phone.replace(/"/g, '""')}"`,
    `"${a.experience}"`,
    `"${a.studyBand}"`,
    `"${a.consentConfirmed ? 'Yes' : 'No'}"`,
    `"${a.outreachStatus}"`,
    `"${(a.focusArea || '').replace(/"/g, '""')}"`
  ]);

  return [headers.join(','), ...rows.map(r => r.join(','))].join('\n');
};

// ==========================================
// SESSION MANAGEMENT
// ==========================================

export const getCurrentUser = (): AuthUser | null => {
  try {
    const raw = localStorage.getItem(USER_SESSION_KEY);
    if (!raw) return null;
    return JSON.parse(raw);
  } catch (err) {
    return null;
  }
};

export const setCurrentUser = (user: AuthUser | null) => {
  if (!user) {
    localStorage.removeItem(USER_SESSION_KEY);
  } else {
    localStorage.setItem(USER_SESSION_KEY, JSON.stringify(user));
  }
};

export const isAdmin = (user: AuthUser | null): boolean => {
  if (!user) return false;
  return user.role === 'admin' && isAdminEmail(user.email) && user.googleVerified === true;
};

export const loginWithCredentials = (
  email: string,
  name?: string,
  phone?: string,
  experience?: Aspirant['experience'],
  studyBand?: Aspirant['studyBand']
): AuthUser => {
  const cleanEmail = email.toLowerCase().trim();
  const aspirants = getStoredAspirants();
  const existing = aspirants.find(a => a.email.toLowerCase().trim() === cleanEmail);

  // Notice: loginWithCredentials is strictly for aspirants. Admin privileges can NEVER be obtained here.
  const user: AuthUser = {
    name: name || existing?.name || 'Delhi APP Aspirant',
    email: cleanEmail,
    role: 'aspirant',
    candidateId: existing?.candidateId,
    phone: phone || existing?.phone,
    experience: experience || existing?.experience || '3–5 Years',
    studyBand: studyBand || existing?.studyBand || '3–4 Hours/Day'
  };

  setCurrentUser(user);
  return user;
};

// ==========================================
// ARC PROGRESSION ENGINE (80% GATEKEEPER PASS)
// ==========================================

export interface UserArcScores {
  [arcId: string]: {
    scorePercent: number;
    passed: boolean;
    unlocked: boolean;
  };
}

export const getUserArcProgress = (email: string): UserArcScores => {
  const cleanEmail = email.toLowerCase().trim();
  const currentUser = getCurrentUser();
  const isAdm = isAdmin(currentUser) && isAdminEmail(cleanEmail);

  // If Verified Admin: All 8 Arcs are automatically UNLOCKED!
  if (isAdm) {
    return {
      'arc-1': { scorePercent: 100, passed: true, unlocked: true },
      'arc-2': { scorePercent: 100, passed: true, unlocked: true },
      'arc-3': { scorePercent: 100, passed: true, unlocked: true },
      'arc-4': { scorePercent: 100, passed: true, unlocked: true },
      'arc-5': { scorePercent: 100, passed: true, unlocked: true },
      'arc-6': { scorePercent: 100, passed: true, unlocked: true },
      'arc-7': { scorePercent: 100, passed: true, unlocked: true },
      'arc-8': { scorePercent: 100, passed: true, unlocked: true },
    };
  }

  try {
    const raw = localStorage.getItem(`${ARC_PROGRESS_PREFIX}${cleanEmail}`);
    if (!raw) {
      const initial: UserArcScores = {
        'arc-1': { scorePercent: 0, passed: false, unlocked: true },
        'arc-2': { scorePercent: 0, passed: false, unlocked: false },
        'arc-3': { scorePercent: 0, passed: false, unlocked: false },
        'arc-4': { scorePercent: 0, passed: false, unlocked: false },
        'arc-5': { scorePercent: 0, passed: false, unlocked: false },
        'arc-6': { scorePercent: 0, passed: false, unlocked: false },
        'arc-7': { scorePercent: 0, passed: false, unlocked: false },
        'arc-8': { scorePercent: 0, passed: false, unlocked: false },
      };
      localStorage.setItem(`${ARC_PROGRESS_PREFIX}${cleanEmail}`, JSON.stringify(initial));
      return initial;
    }
    return JSON.parse(raw);
  } catch (err) {
    return {
      'arc-1': { scorePercent: 0, passed: false, unlocked: true },
      'arc-2': { scorePercent: 0, passed: false, unlocked: false },
      'arc-3': { scorePercent: 0, passed: false, unlocked: false },
      'arc-4': { scorePercent: 0, passed: false, unlocked: false },
      'arc-5': { scorePercent: 0, passed: false, unlocked: false },
      'arc-6': { scorePercent: 0, passed: false, unlocked: false },
      'arc-7': { scorePercent: 0, passed: false, unlocked: false },
      'arc-8': { scorePercent: 0, passed: false, unlocked: false },
    };
  }
};

export const saveUserArcScore = (
  email: string,
  arcId: string,
  scorePercent: number
): { progress: UserArcScores; nextUnlocked: boolean } => {
  const cleanEmail = email.toLowerCase().trim();
  const current = getUserArcProgress(cleanEmail);
  const passed = scorePercent >= 80;

  current[arcId] = {
    scorePercent,
    passed,
    unlocked: true,
  };

  let nextUnlocked = false;
  if (passed) {
    // Unlock next arc in sequence: arc-1 -> arc-2 -> ... -> arc-8
    const arcNumbers: { [k: string]: string } = {
      'arc-1': 'arc-2',
      'arc-2': 'arc-3',
      'arc-3': 'arc-4',
      'arc-4': 'arc-5',
      'arc-5': 'arc-6',
      'arc-6': 'arc-7',
      'arc-7': 'arc-8',
    };
    const nextArc = arcNumbers[arcId];
    if (nextArc && current[nextArc]) {
      current[nextArc].unlocked = true;
      nextUnlocked = true;
    }
  }

  try {
    localStorage.setItem(`${ARC_PROGRESS_PREFIX}${cleanEmail}`, JSON.stringify(current));
  } catch (err) {
    console.error('Failed to save user arc score', err);
  }

  return { progress: current, nextUnlocked };
};

// ==========================================
// CHAPTER SYLLABUS PROGRESS PER USER
// ==========================================

const PROGRESS_KEY_PREFIX = 'akash_sync_progress_';

export const getCompletedChapterIds = (userEmail: string): string[] => {
  try {
    const key = `${PROGRESS_KEY_PREFIX}${userEmail.toLowerCase().trim()}`;
    const raw = localStorage.getItem(key);
    if (!raw) {
      const initialCompleted = ['bns-01', 'bnss-01'];
      localStorage.setItem(key, JSON.stringify(initialCompleted));
      return initialCompleted;
    }
    return JSON.parse(raw);
  } catch (err) {
    return [];
  }
};

export const toggleChapterCompletion = (userEmail: string, chapterId: string): string[] => {
  const current = getCompletedChapterIds(userEmail);
  const exists = current.includes(chapterId);
  const updated = exists ? current.filter(id => id !== chapterId) : [...current, chapterId];
  try {
    const key = `${PROGRESS_KEY_PREFIX}${userEmail.toLowerCase().trim()}`;
    localStorage.setItem(key, JSON.stringify(updated));
  } catch (err) {
    console.error('Failed to update chapter progress', err);
  }
  return updated;
};

export const VALID_ADMIN_PASSWORDS = [
  'AkashAdmin2026',
  'akashadmin2026',
  'chachaji@2026',
  'Chachaji@2026',
  'akash@2026',
  'Akash@2026',
  'delhiapp@2026',
  'DelhiAPP@2026',
  'admin@2026',
  'Admin@2026',
  'AkashSync2026',
  'AkashAdmin@2026'
];

export const verifyAdminPassword = (password?: string): boolean => {
  if (!password || !password.trim()) return false;
  const clean = password.trim();
  return VALID_ADMIN_PASSWORDS.some(p => p.toLowerCase() === clean.toLowerCase());
};

export const loginAsAdmin = (
  email: string, 
  passkey?: string,
  googleVerified?: boolean
): { success: boolean; message: string; user?: AuthUser } => {
  const cleanEmail = email.toLowerCase().trim();
  if (!isAdminEmail(cleanEmail)) {
    return { 
      success: false, 
      message: 'Access Denied: This email address is not recognized as an authorized Administrator (adv.akash2356@gmail.com or chachajionly@gmail.com).' 
    };
  }

  if (!passkey || !verifyAdminPassword(passkey)) {
    return {
      success: false,
      message: 'Authentication Failed: Invalid Administrator Master Password. Please enter the valid admin password.'
    };
  }

  if (!googleVerified) {
    return {
      success: false,
      message: 'Security Verification Required: You must complete the Google login verification method to authenticate admin privileges.'
    };
  }
  
  const adminUser: AuthUser = {
    name: cleanEmail.includes('akash') ? 'Adv. Akash (Admin)' : 'Chachaji (Super Admin)',
    email: cleanEmail,
    role: 'admin',
    googleVerified: true
  };
  setCurrentUser(adminUser);
  return { success: true, message: 'Admin authenticated successfully via Google verification.', user: adminUser };
};

export const loginAsAspirant = (email: string, name?: string): { success: boolean; message?: string; user?: AuthUser } => {
  const cleanEmail = email.toLowerCase().trim();
  if (isAdminEmail(cleanEmail)) {
    return {
      success: false,
      message: 'Access Denied: Administrator accounts cannot be accessed via student login. Please switch to the Administrator Secure Login tab with Master Password and Google Login Verification.'
    };
  }
  const aspirants = getStoredAspirants();
  const existing = aspirants.find(a => a.email.toLowerCase().trim() === cleanEmail);

  const aspirantUser: AuthUser = {
    name: existing?.name || name || 'Aspirant Advocate',
    email: cleanEmail,
    role: 'aspirant',
    candidateId: existing?.candidateId,
    phone: existing?.phone,
    experience: existing?.experience,
    studyBand: existing?.studyBand
  };

  setCurrentUser(aspirantUser);
  return { success: true, user: aspirantUser };
};

// ============================================================================
// CONSISTENT CRUSADER: CONSECUTIVE DAILY COMBAT STREAK ENGINE
// ============================================================================

export type CrusaderTier = 'bronze' | 'silver' | 'gold' | 'diamond' | 'ultra';

export interface CrusaderStreakState {
  currentStreak: number;
  longestStreak: number;
  lastCombatDate: string; // YYYY-MM-DD
  totalSessions: number;
  activeToday: boolean;
  tier: CrusaderTier;
  badgeTitle: string;
  badgeIcon: string;
  badgeFlair: string;
  auraColor: string;
  freezesRemaining: number;
  last7Days: { date: string; dayName: string; completed: boolean }[];
  nextMilestone: { days: number; title: string; reward: string };
}

const STREAK_KEY_PREFIX = 'akash_sync_crusader_streak_';

const getStreakStorageKey = (email?: string): string => {
  const clean = (email || 'guest').toLowerCase().trim();
  return `${STREAK_KEY_PREFIX}${clean}`;
};

const formatDateYMD = (d: Date): string => {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
};

export const getCrusaderTierInfo = (streakDays: number): {
  tier: CrusaderTier;
  badgeTitle: string;
  badgeIcon: string;
  badgeFlair: string;
  auraColor: string;
  nextMilestone: { days: number; title: string; reward: string };
} => {
  if (streakDays >= 30) {
    return {
      tier: 'ultra',
      badgeTitle: 'Ultra Instinct Crusader',
      badgeIcon: '👑',
      badgeFlair: 'Supreme Crown of Justice',
      auraColor: '#c084fc',
      nextMilestone: { days: 60, title: 'Grand Shinobi Regent', reward: 'Infinite Sovereign Aura' }
    };
  } else if (streakDays >= 14) {
    return {
      tier: 'diamond',
      badgeTitle: 'Diamond Crusader',
      badgeIcon: '💎',
      badgeFlair: 'Diamond Jurist Prism',
      auraColor: '#06b6d4',
      nextMilestone: { days: 30, title: 'Ultra Instinct Crusader', reward: 'Crown of Supreme Justice' }
    };
  } else if (streakDays >= 7) {
    return {
      tier: 'gold',
      badgeTitle: 'Golden Crusader',
      badgeIcon: '🔥',
      badgeFlair: 'Golden Solar Ki Halo',
      auraColor: '#f59e0b',
      nextMilestone: { days: 14, title: 'Diamond Crusader', reward: 'Diamond Jurist Prism' }
    };
  } else if (streakDays >= 3) {
    return {
      tier: 'silver',
      badgeTitle: 'Silver Crusader',
      badgeIcon: '⚡',
      badgeFlair: 'Silver Thunder Crest',
      auraColor: '#38bdf8',
      nextMilestone: { days: 7, title: 'Golden Crusader', reward: 'Golden Solar Ki Halo' }
    };
  } else {
    return {
      tier: 'bronze',
      badgeTitle: 'Bronze Crusader',
      badgeIcon: '🛡️',
      badgeFlair: 'Bronze Aegis Seal',
      auraColor: '#d97706',
      nextMilestone: { days: 3, title: 'Silver Crusader', reward: 'Silver Thunder Crest' }
    };
  }
};

export const getCrusaderStreak = (email?: string): CrusaderStreakState => {
  const key = getStreakStorageKey(email);
  const now = new Date();
  const todayStr = formatDateYMD(now);

  const yesterday = new Date();
  yesterday.setDate(yesterday.getDate() - 1);
  const yesterdayStr = formatDateYMD(yesterday);

  let rawData: any = null;
  try {
    const raw = localStorage.getItem(key);
    if (raw) rawData = JSON.parse(raw);
  } catch {}

  let currentStreak = rawData?.currentStreak || 0;
  let longestStreak = rawData?.longestStreak || 0;
  let lastCombatDate = rawData?.lastCombatDate || '';
  let totalSessions = rawData?.totalSessions || 0;
  let freezesRemaining = rawData?.freezesRemaining ?? 2;

  let activeToday = lastCombatDate === todayStr;

  // Streak expiry check: if last combat was neither today nor yesterday, streak is reset
  if (lastCombatDate && lastCombatDate !== todayStr && lastCombatDate !== yesterdayStr) {
    currentStreak = 0;
  }

  const tierInfo = getCrusaderTierInfo(currentStreak);

  // Compute past 7 days activity
  const last7Days: { date: string; dayName: string; completed: boolean }[] = [];
  const dayNames = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
  const datesCompletedSet = new Set<string>(rawData?.completedDates || []);
  if (activeToday) datesCompletedSet.add(todayStr);

  for (let i = 6; i >= 0; i--) {
    const d = new Date();
    d.setDate(d.getDate() - i);
    const dStr = formatDateYMD(d);
    last7Days.push({
      date: dStr,
      dayName: dayNames[d.getDay()],
      completed: datesCompletedSet.has(dStr)
    });
  }

  return {
    currentStreak,
    longestStreak,
    lastCombatDate,
    totalSessions,
    activeToday,
    tier: tierInfo.tier,
    badgeTitle: tierInfo.badgeTitle,
    badgeIcon: tierInfo.badgeIcon,
    badgeFlair: tierInfo.badgeFlair,
    auraColor: tierInfo.auraColor,
    freezesRemaining,
    last7Days,
    nextMilestone: tierInfo.nextMilestone
  };
};

export const recordCombatSession = (email?: string): CrusaderStreakState => {
  const key = getStreakStorageKey(email);
  const now = new Date();
  const todayStr = formatDateYMD(now);

  const yesterday = new Date();
  yesterday.setDate(yesterday.getDate() - 1);
  const yesterdayStr = formatDateYMD(yesterday);

  let rawData: any = null;
  try {
    const raw = localStorage.getItem(key);
    if (raw) rawData = JSON.parse(raw);
  } catch {}

  let currentStreak = rawData?.currentStreak || 0;
  let longestStreak = rawData?.longestStreak || 0;
  let lastCombatDate = rawData?.lastCombatDate || '';
  let totalSessions = (rawData?.totalSessions || 0) + 1;
  let freezesRemaining = rawData?.freezesRemaining ?? 2;
  const completedDates: string[] = rawData?.completedDates || [];

  if (!completedDates.includes(todayStr)) {
    completedDates.push(todayStr);
  }

  if (lastCombatDate === todayStr) {
    // Already logged today; maintain streak
    if (currentStreak === 0) currentStreak = 1;
  } else if (lastCombatDate === yesterdayStr) {
    // Consecutive day! Increment streak
    currentStreak += 1;
  } else {
    // First day or streak broken
    currentStreak = 1;
  }

  longestStreak = Math.max(longestStreak, currentStreak);
  lastCombatDate = todayStr;

  const toSave = {
    currentStreak,
    longestStreak,
    lastCombatDate,
    totalSessions,
    freezesRemaining,
    completedDates: completedDates.slice(-30) // keep last 30 days
  };

  try {
    localStorage.setItem(key, JSON.stringify(toSave));
  } catch {}

  return getCrusaderStreak(email);
};

