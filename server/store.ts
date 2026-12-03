import crypto from 'node:crypto';
import { hashPassword, type UserRole } from './security.js';

export type ProgramCategory = 'study' | 'sport' | 'life' | 'other';
export type ApplicationStatus = 'pending' | 'approved' | 'rejected';
export type LogLevel = 'error' | 'warning' | 'info' | 'audit';
export type PlanCode = 'free' | 'pro';

export interface UserRecord {
  id: string;
  email: string;
  password_hash: string;
  role: UserRole;
  plan_code: PlanCode;
  timezone: string;
  username: string | null;
  first_name: string | null;
  last_name: string | null;
  phone_number: string | null;
  is_active: boolean;
  is_banned: boolean;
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

export interface RoutineCheckInRecord {
  id: string;
  routine_id: string;
  user_id: string;
  local_date: string;
  timezone: string;
  created_at: string;
}

export interface SubscriptionPlanRecord {
  id: string;
  code: PlanCode;
  name: string;
  description: string;
  price_monthly_toman: number;
  max_routines: number | null;
  mentor_access: boolean;
  is_active: boolean;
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

export interface HabitCategoryRecord {
  id: string;
  name: string;
  description: string | null;
  color: string;
  created_at: string;
}

export interface RoutineTemplateRecord {
  id: string;
  title: string;
  description: string | null;
  category: string | null;
  duration_days: number | null;
  is_published: boolean;
  created_at: string;
  updated_at: string;
}

export interface TemplateAdoptionRecord {
  id: string;
  user_id: string;
  template_id: string | null;
  template_title: string;
  routine_id: string | null;
  created_at: string;
}

export interface BroadcastRecord {
  id: string;
  title: string;
  body: string;
  audience: string;
  created_at: string;
}

export interface SystemLogRecord {
  id: string;
  level: LogLevel;
  event: string;
  message: string;
  actor_id: string | null;
  status_code: number | null;
  method: string | null;
  path: string | null;
  created_at: string;
}

class InMemoryStore {
  readonly users = new Map<string, UserRecord>();
  readonly refreshTokens = new Map<string, RefreshTokenRecord>();
  readonly passwordResetTokens = new Map<string, PasswordResetTokenRecord>();
  readonly routines = new Map<string, RoutineRecord>();
  readonly routineCheckIns: RoutineCheckInRecord[] = [];
  readonly checklistItems = new Map<string, ChecklistItemRecord>();
  readonly notes = new Map<string, NoteRecord>();
  readonly calendarEvents = new Map<string, CalendarEventRecord>();
  readonly mentorProfiles = new Map<string, MentorProfileRecord>();
  readonly mentorGrants: MentorGrantRecord[] = [];
  readonly mentorMessages: MentorMessageRecord[] = [];
  readonly mentorPrograms = new Map<string, MentorProgramRecord>();
  readonly mentorApplications = new Map<string, MentorApplicationRecord>();
  readonly habitCategories = new Map<string, HabitCategoryRecord>();
  readonly routineTemplates = new Map<string, RoutineTemplateRecord>();
  readonly templateAdoptions: TemplateAdoptionRecord[] = [];
  readonly broadcasts = new Map<string, BroadcastRecord>();
  readonly plans = new Map<PlanCode, SubscriptionPlanRecord>();
  readonly systemLogs: SystemLogRecord[] = [];

  constructor() {
    this.seed();
  }

  private seed(): void {
    const nowMs = Date.now();
    const now = new Date(nowMs).toISOString();
    const yesterday = new Date(nowMs - 24 * 60 * 60 * 1000).toISOString();
    const twoDaysAgo = new Date(nowMs - 2 * 24 * 60 * 60 * 1000).toISOString();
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
      plan_code: 'free',
      timezone: 'Asia/Tehran',
      username: 'sara_ahmadi',
      first_name: 'سارا',
      last_name: 'احمدی',
      phone_number: '09121234567',
      is_active: true,
      is_banned: false,
      created_at: twoDaysAgo,
    });

    this.users.set(mentor1Id, {
      id: mentor1Id,
      email: 'mentor@example.com',
      password_hash: defaultHash,
      role: 'mentor',
      plan_code: 'pro',
      timezone: 'Asia/Tehran',
      username: 'maryam_karimi',
      first_name: 'مریم',
      last_name: 'کریمی',
      phone_number: '09120000001',
      is_active: true,
      is_banned: false,
      created_at: twoDaysAgo,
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
      plan_code: 'pro',
      timezone: 'Asia/Tehran',
      username: 'ali_rezaei',
      first_name: 'علی',
      last_name: 'رضایی',
      phone_number: '09120000002',
      is_active: true,
      is_banned: false,
      created_at: yesterday,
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
      plan_code: 'pro',
      timezone: 'Asia/Tehran',
      username: 'admin',
      first_name: 'مدیر',
      last_name: 'سامانه',
      phone_number: '09120000009',
      is_active: true,
      is_banned: false,
      created_at: twoDaysAgo,
    });

    const userAdminId = crypto.randomUUID();
    this.users.set(userAdminId, {
      id: userAdminId,
      email: 'naemgirl85@gmail.com',
      password_hash: hashPassword('12345678'),
      role: 'admin',
      plan_code: 'pro',
      timezone: 'Asia/Tehran',
      username: 'naemgirl85',
      first_name: 'مدیر',
      last_name: 'اصلی',
      phone_number: '09120000010',
      is_active: true,
      is_banned: false,
      created_at: twoDaysAgo,
    });

    const applicantId = crypto.randomUUID();
    this.users.set(applicantId, {
      id: applicantId,
      email: 'applicant@example.com',
      password_hash: defaultHash,
      role: 'user',
      plan_code: 'free',
      timezone: 'Asia/Tehran',
      username: 'nila_moradi',
      first_name: 'نیلا',
      last_name: 'مرادی',
      phone_number: '09120000011',
      is_active: true,
      is_banned: false,
      created_at: yesterday,
    });

    const pendingAppId = crypto.randomUUID();
    this.mentorApplications.set(pendingAppId, {
      id: pendingAppId,
      user_id: applicantId,
      expertise: 'مدیریت زمان و برنامه‌ریزی روزانه',
      bio: '۴ سال سابقه مشاوره برنامه‌ریزی فردی و طراحی عادت‌های پایدار برای دانشجویان.',
      documents: 'گواهینامه مربیگری بهره‌وری فردی',
      status: 'pending',
      created_at: yesterday,
      updated_at: yesterday,
      reviewed_at: null,
      reviewed_by: null,
    });

    this.mentorGrants.push({
      id: crypto.randomUUID(),
      user_id: userId,
      mentor_id: mentor1Id,
      granted_at: yesterday,
      revoked_at: null,
    });

    this.mentorMessages.push(
      {
        id: crypto.randomUUID(),
        user_id: userId,
        mentor_id: mentor1Id,
        sender_id: userId,
        body: 'سلام خانم کریمی، برای روتین مطالعه صبحگاهی روزی ۳۰ دقیقه زمان گذاشتم.',
        created_at: yesterday,
      },
      {
        id: crypto.randomUUID(),
        user_id: userId,
        mentor_id: mentor1Id,
        sender_id: mentor1Id,
        body: 'عالیه سارا جان! همین ساعت ثابت صبح را تا پایان هفته حفظ کن و بازخوردت رو بفرست.',
        created_at: now,
      },
    );

    const r1 = crypto.randomUUID();
    this.routines.set(r1, {
      id: r1,
      user_id: userId,
      title: 'مطالعه صبحگاهی',
      description: '۳۰ دقیقه مرور یادداشت‌ها و مطالعه کتاب تخصصی',
      is_active: true,
      deleted_at: null,
      created_at: yesterday,
      updated_at: yesterday,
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

    const tehranDate = (offsetDays: number) =>
      new Intl.DateTimeFormat('en-CA', {
        timeZone: 'Asia/Tehran',
        year: 'numeric',
        month: '2-digit',
        day: '2-digit',
      }).format(new Date(nowMs - offsetDays * 24 * 60 * 60 * 1000));

    this.routineCheckIns.push(
      {
        id: crypto.randomUUID(),
        routine_id: r1,
        user_id: userId,
        local_date: tehranDate(2),
        timezone: 'Asia/Tehran',
        created_at: twoDaysAgo,
      },
      {
        id: crypto.randomUUID(),
        routine_id: r1,
        user_id: userId,
        local_date: tehranDate(1),
        timezone: 'Asia/Tehran',
        created_at: yesterday,
      },
      {
        id: crypto.randomUUID(),
        routine_id: r1,
        user_id: userId,
        local_date: tehranDate(0),
        timezone: 'Asia/Tehran',
        created_at: now,
      },
      {
        id: crypto.randomUUID(),
        routine_id: r2,
        user_id: userId,
        local_date: tehranDate(1),
        timezone: 'Asia/Tehran',
        created_at: yesterday,
      },
    );

    const c1 = crypto.randomUUID();
    this.checklistItems.set(c1, {
      id: c1,
      user_id: userId,
      title: 'مرور برنامه هفتگی',
      is_done: true,
      created_at: yesterday,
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

    const catStudyId = crypto.randomUUID();
    const catSportId = crypto.randomUUID();
    const catMindId = crypto.randomUUID();
    this.habitCategories.set(catStudyId, {
      id: catStudyId,
      name: 'مطالعه و آموزش',
      description: 'عادت‌های یادگیری، مطالعه روزانه و مرور جزوه',
      color: '#7c3aed',
      created_at: twoDaysAgo,
    });
    this.habitCategories.set(catSportId, {
      id: catSportId,
      name: 'ورزش و تندرستی',
      description: 'تحرک روزانه، پیاده‌روی و نوشیدن آب کافی',
      color: '#10b981',
      created_at: twoDaysAgo,
    });
    this.habitCategories.set(catMindId, {
      id: catMindId,
      name: 'آرامش و خواب',
      description: 'بهداشت خواب، مدیتیشن و کاهش زمان صفحه نمایش',
      color: '#3b82f6',
      created_at: yesterday,
    });

    const tpl1Id = crypto.randomUUID();
    const tpl2Id = crypto.randomUUID();
    const tpl3Id = crypto.randomUUID();
    this.routineTemplates.set(tpl1Id, {
      id: tpl1Id,
      title: 'چالش ۲۱ روزه مطالعه متمرکز',
      description: 'هر روز ۴۵ دقیقه مطالعه عمیق بدون اعلان‌های گوشی در بازه صبح.',
      category: 'مطالعه و آموزش',
      duration_days: 21,
      is_published: true,
      created_at: twoDaysAgo,
      updated_at: twoDaysAgo,
    });
    this.routineTemplates.set(tpl2Id, {
      id: tpl2Id,
      title: 'برنامه پیاده‌روی و تحرک ۳۰ روزه',
      description: 'حداقل ۲۰ دقیقه پیاده‌روی سریع و ۵ دقیقه حرکات کششی.',
      category: 'ورزش و تندرستی',
      duration_days: 30,
      is_published: true,
      created_at: yesterday,
      updated_at: yesterday,
    });
    this.routineTemplates.set(tpl3Id, {
      id: tpl3Id,
      title: 'روتین خاموشی شبانه (پیش‌نویس)',
      description: 'قطع موبایل ۳۰ دقیقه پیش از خواب و نوشتن ۳ نکته روز.',
      category: 'آرامش و خواب',
      duration_days: 14,
      is_published: false,
      created_at: now,
      updated_at: now,
    });

    this.plans.set('free', {
      id: crypto.randomUUID(),
      code: 'free',
      name: 'پلن رایگان',
      description: 'مناسب برای شروع عادت‌سازی روزانه و استفاده از ابزارهای شخصی.',
      price_monthly_toman: 0,
      max_routines: 5,
      mentor_access: true,
      is_active: true,
      updated_at: twoDaysAgo,
    });
    this.plans.set('pro', {
      id: crypto.randomUUID(),
      code: 'pro',
      name: 'پلن حرفه‌ای (پرو)',
      description: 'روتین‌های نامحدود، همراهی کامل منتور و گزارش‌های پیشرفته.',
      price_monthly_toman: 149000,
      max_routines: null,
      mentor_access: true,
      is_active: true,
      updated_at: twoDaysAgo,
    });

    const b1Id = crypto.randomUUID();
    this.broadcasts.set(b1Id, {
      id: b1Id,
      title: 'به روتین یار خوش آمدید',
      body: 'قالب‌های جدید مطالعه و تندرستی همراه با ثبت تیک روزانه و زنجیره عادت در داشبورد شما فعال شدند.',
      audience: 'all',
      created_at: yesterday,
    });

    this.systemLogs.push(
      {
        id: crypto.randomUUID(),
        level: 'info',
        event: 'system.started',
        message: 'سرویس روتین‌یار با داده‌های اولیه راه‌اندازی شد.',
        actor_id: null,
        status_code: null,
        method: null,
        path: null,
        created_at: twoDaysAgo,
      },
      {
        id: crypto.randomUUID(),
        level: 'audit',
        event: 'template.created',
        message: 'مدیر سامانه قالب «چالش ۲۱ روزه مطالعه متمرکز» را منتشر کرد.',
        actor_id: userAdminId,
        status_code: 201,
        method: 'POST',
        path: '/api/v1/admin/templates',
        created_at: yesterday,
      },
    );
  }
}

export const store = new InMemoryStore();
