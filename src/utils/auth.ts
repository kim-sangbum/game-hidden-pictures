import { UserAccount } from '../types';

const USERS_STORAGE_KEY = 'hg_accounts_v2';
const ACTIVE_USER_KEY = 'hg_active_user_id_v2';

export function getStoredUsers(): UserAccount[] {
  try {
    const raw = localStorage.getItem(USERS_STORAGE_KEY);
    if (!raw) return [];
    return JSON.parse(raw);
  } catch {
    return [];
  }
}

export function saveUsers(users: UserAccount[]): void {
  try {
    localStorage.setItem(USERS_STORAGE_KEY, JSON.stringify(users));
  } catch {
    // ignore
  }
}

export function getActiveUserId(): string | null {
  return localStorage.getItem(ACTIVE_USER_KEY);
}

export function setActiveUserId(id: string | null): void {
  if (id) {
    localStorage.setItem(ACTIVE_USER_KEY, id);
  } else {
    localStorage.removeItem(ACTIVE_USER_KEY);
  }
}

export function getActiveUser(): UserAccount | null {
  const activeId = getActiveUserId();
  if (!activeId) return null;
  const users = getStoredUsers();
  return users.find(u => u.id === activeId) || null;
}

export function createAccount(nickname: string, avatar: string, pin: string): UserAccount {
  const users = getStoredUsers();
  const newAccount: UserAccount = {
    id: 'user_' + Date.now().toString(36) + '_' + Math.random().toString(36).substring(2, 6),
    nickname: nickname.trim(),
    avatar,
    pin: pin.trim(),
    coins: 50, // Welcome gift 50 coins!
    equippedCursorId: 'food_icecream',
    unlockedItemIds: ['food_icecream'],
    createdAt: Date.now()
  };

  users.push(newAccount);
  saveUsers(users);
  setActiveUserId(newAccount.id);
  return newAccount;
}

export function loginUser(userId: string, pin: string): { success: boolean; user?: UserAccount; error?: string } {
  const users = getStoredUsers();
  const user = users.find(u => u.id === userId);
  if (!user) {
    return { success: false, error: '존재하지 않는 계정이에요.' };
  }
  if (user.pin !== pin.trim()) {
    return { success: false, error: '비밀번호(4자리)가 맞지 않아요!' };
  }
  setActiveUserId(user.id);
  return { success: true, user };
}

export function updateUser(updated: UserAccount): void {
  const users = getStoredUsers();
  const idx = users.findIndex(u => u.id === updated.id);
  if (idx >= 0) {
    users[idx] = updated;
    saveUsers(users);
  }
}

export function logoutUser(): void {
  setActiveUserId(null);
}
