// Mock data and localStorage helpers for frontend-only mode
// TODO: Replace with Supabase integration when backend is connected

export interface MockProfile {
  id: string;
  full_name: string;
  email: string;
  subscription_plan: 'free' | 'student' | 'researcher' | 'pro_academic';
  words_used: number;
  words_limit: number;
  ratings_used: number;
  ratings_limit: number;
  created_at: string;
  updated_at: string;
}

export interface MockDraft {
  id: string;
  user_id: string;
  title: string;
  content: string;
  department: string | null;
  field: string | null;
  level: string | null;
  topic: string | null;
  word_count: number;
  status: 'generated' | 'reviewed' | 'revised';
  version: number;
  created_at: string;
  updated_at: string;
}

// Default mock profile for demo mode
export const createMockProfile = (overrides?: Partial<MockProfile>): MockProfile => ({
  id: 'demo-user-' + Date.now(),
  full_name: 'Demo User',
  email: 'demo@example.com',
  subscription_plan: 'free',
  words_used: 0,
  words_limit: 5000,
  ratings_used: 0,
  ratings_limit: 1,
  created_at: new Date().toISOString(),
  updated_at: new Date().toISOString(),
  ...overrides,
});

// Storage keys
const STORAGE_KEYS = {
  USER: 'thesis_app_user',
  PROFILE: 'thesis_app_profile',
  DRAFTS: 'thesis_app_drafts',
} as const;

// User authentication helpers
export const getMockUser = () => {
  const stored = localStorage.getItem(STORAGE_KEYS.USER);
  return stored ? JSON.parse(stored) : null;
};

export const setMockUser = (user: { id: string; email: string; fullName: string }) => {
  localStorage.setItem(STORAGE_KEYS.USER, JSON.stringify(user));
  // Also create a profile
  const profile = createMockProfile({
    id: user.id,
    full_name: user.fullName,
    email: user.email,
  });
  setMockProfile(profile);
};

export const clearMockUser = () => {
  localStorage.removeItem(STORAGE_KEYS.USER);
  localStorage.removeItem(STORAGE_KEYS.PROFILE);
};

// Profile helpers
export const getMockProfile = (): MockProfile | null => {
  const stored = localStorage.getItem(STORAGE_KEYS.PROFILE);
  return stored ? JSON.parse(stored) : null;
};

export const setMockProfile = (profile: MockProfile) => {
  localStorage.setItem(STORAGE_KEYS.PROFILE, JSON.stringify(profile));
};

export const updateMockProfile = (updates: Partial<MockProfile>) => {
  const current = getMockProfile();
  if (current) {
    const updated = { ...current, ...updates, updated_at: new Date().toISOString() };
    setMockProfile(updated);
    return updated;
  }
  return null;
};

// Draft helpers
export const getDrafts = (): MockDraft[] => {
  const stored = localStorage.getItem(STORAGE_KEYS.DRAFTS);
  return stored ? JSON.parse(stored) : [];
};

export const saveDraft = (draft: Omit<MockDraft, 'id' | 'created_at' | 'updated_at'>): MockDraft => {
  const drafts = getDrafts();
  const newDraft: MockDraft = {
    ...draft,
    id: 'draft-' + Date.now(),
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  };
  drafts.unshift(newDraft);
  localStorage.setItem(STORAGE_KEYS.DRAFTS, JSON.stringify(drafts));
  return newDraft;
};

export const updateDraft = (id: string, updates: Partial<MockDraft>): MockDraft | null => {
  const drafts = getDrafts();
  const index = drafts.findIndex(d => d.id === id);
  if (index !== -1) {
    drafts[index] = { ...drafts[index], ...updates, updated_at: new Date().toISOString() };
    localStorage.setItem(STORAGE_KEYS.DRAFTS, JSON.stringify(drafts));
    return drafts[index];
  }
  return null;
};

export const deleteDraft = (id: string): boolean => {
  const drafts = getDrafts();
  const filtered = drafts.filter(d => d.id !== id);
  if (filtered.length !== drafts.length) {
    localStorage.setItem(STORAGE_KEYS.DRAFTS, JSON.stringify(filtered));
    return true;
  }
  return false;
};

export const getDraftById = (id: string): MockDraft | null => {
  const drafts = getDrafts();
  return drafts.find(d => d.id === id) || null;
};

export const getDraftsCount = (): number => {
  return getDrafts().length;
};

export const getRecentDrafts = (limit: number = 5): MockDraft[] => {
  const drafts = getDrafts();
  return drafts.slice(0, limit);
};

// Mock score result generator
export const generateMockScore = () => ({
  overallScore: Math.floor(Math.random() * 30) + 70, // 70-100
  categories: [
    { name: 'Structure', score: Math.floor(Math.random() * 30) + 70, feedback: 'Well-organized document structure.' },
    { name: 'Clarity', score: Math.floor(Math.random() * 30) + 70, feedback: 'Clear and concise writing style.' },
    { name: 'Research Quality', score: Math.floor(Math.random() * 30) + 70, feedback: 'Good use of sources and citations.' },
    { name: 'Grammar', score: Math.floor(Math.random() * 30) + 70, feedback: 'Minor grammatical improvements needed.' },
  ],
  strengths: [
    'Clear thesis statement',
    'Well-structured arguments',
    'Good use of academic vocabulary',
  ],
  improvements: [
    'Consider adding more primary sources',
    'Strengthen the conclusion section',
    'Add more transitional phrases between sections',
  ],
  summary: 'This thesis demonstrates a solid understanding of the subject matter with room for improvement in source diversity and conclusion strength.',
});
