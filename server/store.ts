import crypto from 'node:crypto';
import { hashPassword, type UserRole } from './security.js';

export type ProgramCategory = 'study' | 'sport' | 'life' | 'other';
export type ApplicationStatus = 'pending' | 'approved' | 'rejected';

export interface UserRecord {
  id: string;
  email: string;
  password_hash: string;
  role: UserRole;
  timezone: string;
  username: string | null;
  first_name: string | null;
  last_name: string | null;
  phone_number: string | null;
  created_at: string;
}

export interface RefreshTokenRecord {
  id: string;
  user_id: string;
  token_hash: string;
  family_id: string;
  expires_at: number;
  revoked_at: number | null;
}

export interface PasswordResetTokenRecord {
  id: string;
  user_id: string;
  token_hash: string;
  expires_at: number;
  used_at: number | null;
  created_at: number;
}

export interface RoutineRecord {
  id: string;
  user_id: string;
  title: string;
  description: string | null;
  is_active: boolean;
  deleted_at: string | null;
  created_at: string;
  updated_at: string;
}

export interface ChecklistItemRecord {
  id: string;
  user_id: string;
  title: string;
  is_done: boolean;
  created_at: string;
  updated_at: string;
}

export interface NoteRecord {
  id: string;
  user_id: string;
  title: string;
  content: string;
  created_at: string;
  updated_at: string;
}

export interface CalendarEventRecord {
  id: string;
  user_id: string;
  title: string;
  event_date: string;
  event_time: string | null;
  created_at: string;
}

export interface MentorProfileRecord {
  user_id: string;
  headline: string | null;
  bio: string | null;
}

export interface MentorGrantRecord {
  id: string;
  user_id: string;
  mentor_id: string;
  granted_at: string;
  revoked_at: string | null;
}

export interface MentorMessageRecord {
  id: string;
  user_id: string;
  mentor_id: string;
  sender_id: string;
  body: string;
  created_at: string;
}

export interface MentorProgramRecord {
  id: string;
  user_id: string;
  mentor_id: string;
  title: string;
  description: string | null;
  category: ProgramCategory;
  routine_id: string | null;
  created_at: string;
}

export interface MentorApplicationRecord {
  id: string;
  user_id: string;
  expertise: string;
  bio: string;
  documents: string | null;
  status: ApplicationStatus;
  created_at: string;
  updated_at: string;
  reviewed_at: string | null;
  reviewed_by: string | null;
}

class InMemoryStore {
  readonly users = new Map<string, UserRecord>();
  readonly refreshTokens = new Map<string, RefreshTokenRecord>();
  readonly passwordResetTokens = new Map<string, PasswordResetTokenRecord>();
  readonly routines = new Map<string, RoutineRecord>();
  readonly checklistItems = new Map<string, ChecklistItemRecord>();
  readonly notes = new Map<string, NoteRecord>();
  readonly calendarEvents = new Map<string, CalendarEventRecord>();
  readonly mentorProfiles = new Map<string, MentorProfileRecord>();
  readonly mentorGrants: MentorGrantRecord[] = [];
  readonly mentorMessages: MentorMessageRecord[] = [];
  readonly mentorPrograms = new Map<string, MentorProgramRecord>();
  readonly mentorApplications = new Map<string, MentorApplicationRecord>();

  constructor() {
    this.seed();
  }

  private seed(): void {
    const now = new Date().toISOString();
    const defaultHash = hashPassword('secret123');

    const userId = crypto.randomUUID();
    const mentor1Id = crypto.randomUUID();
    const mentor2Id = crypto.randomUUID();
    const adminId = crypto.randomUUID();

    this.users.set(userId, {
      id: userId,
      email: 'user@example.com',
      password_hash: defaultHash,
      role: 'user',
      timezone: 'Asia/Tehran',
      username: 'sara_ahmadi',
      first_name: 'سارا',
      last_name: 'احمدی',
      phone_number: '09121234567',
      created_at: now,
    });

    this.users.set(mentor1Id, {
      id: mentor1Id,
      email: 'mentor@example.com',
      password_hash: defaultHash,
      role: 'mentor',
      timezone: 'Asia/Tehran',
      username: 'maryam_karimi',
      first_name: 'مریم',
      last_name: 'کریمی',
      phone_number: '09120000001',
      created_at: now,
    });
    this.mentorProfiles.set(mentor1Id, {
      user_id: mentor1Id,
      headline: 'برنامه‌ریزی درسی و مطالعه',
      bio: 'مربی برنامه‌ریزی و مدیریت زمان با بیش از ۵ سال سابقه همراهی در ساخت عادت‌های پایدار.',
    });

    this.users.set(mentor2Id, {
      id: mentor2Id,
      email: 'mentor2@example.com',
      password_hash: defaultHash,
      role: 'mentor',
      timezone: 'Asia/Tehran',
      username: 'ali_rezaei',
      first_name: 'علی',
      last_name: 'رضایی',
      phone_number: '09120000002',
      created_at: now,
    });
    this.mentorProfiles.set(mentor2Id, {
      user_id: mentor2Id,
      headline: 'ساخت عادت و تندرستی',
      bio: 'متمرکز بر ساخت روتین‌های ورزشی روزانه و بهبود کیفیت خواب و تمرکز.',
    });

    this.users.set(adminId, {
      id: adminId,
      email: 'admin@example.com',
      password_hash: defaultHash,
      role: 'admin',
      timezone: 'Asia/Tehran',
      username: 'admin',
      first_name: 'مدیر',
      last_name: 'سامانه',
      phone_number: '09120000009',
      created_at: now,
    });

    const r1 = crypto.randomUUID();
    this.routines.set(r1, {
      id: r1,
      user_id: userId,
      title: 'مطالعه صبحگاهی',
      description: '۳۰ دقیقه مرور یادداشت‌ها و مطالعه کتاب تخصصی',
      is_active: true,
      deleted_at: null,
      created_at: now,
      updated_at: now,
    });

    const r2 = crypto.randomUUID();
    this.routines.set(r2, {
      id: r2,
      user_id: userId,
      title: 'پیاده‌روی عصرانه',
      description: '۲۰ دقیقه تحرک بدون گوشی',
      is_active: true,
      deleted_at: null,
      created_at: now,
      updated_at: now,
    });

    const c1 = crypto.randomUUID();
    this.checklistItems.set(c1, {
      id: c1,
      user_id: userId,
      title: 'مرور برنامه هفتگی',
      is_done: true,
      created_at: now,
      updated_at: now,
    });
    const c2 = crypto.randomUUID();
    this.checklistItems.set(c2, {
      id: c2,
      user_id: userId,
      title: 'نوشیدن ۸ لیوان آب',
      is_done: false,
      created_at: now,
      updated_at: now,
    });

    const n1 = crypto.randomUUID();
    this.notes.set(n1, {
      id: n1,
      user_id: userId,
      title: 'اهداف این ماه',
      content: 'تمرکز بر حفظ زنجیره مطالعه روزانه و خواب منظم پیش از ساعت ۲۳.',
      created_at: now,
      updated_at: now,
    });

    const todayIso = new Date().toISOString().slice(0, 10);
    const e1 = crypto.randomUUID();
    this.calendarEvents.set(e1, {
      id: e1,
      user_id: userId,
      title: 'بازبینی روتین‌های هفته',
      event_date: todayIso,
      event_time: '18:00:00',
      created_at: now,
    });
  }
}

export const store = new InMemoryStore();
