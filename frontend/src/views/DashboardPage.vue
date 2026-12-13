<template>
  <div dir="rtl" class="app-shell min-h-screen bg-slate-900 text-slate-100" :style="themeStyle">
    <header class="app-header border-b border-slate-800 bg-slate-900">
      <div class="mx-auto flex max-w-5xl items-center justify-between gap-3 py-4 ps-4 pe-16 sm:ps-6 sm:pe-20 xl:pe-6">
        <BrandLogo size="sm" class="shrink-0" />
        <span class="min-w-0 truncate text-[11px] font-medium text-slate-400 sm:text-xs">
          همیار روزانه‌ی عادت‌ها و روتین‌ها
        </span>
      </div>
    </header>

    <main class="mx-auto max-w-5xl px-4 py-8 pb-24 sm:px-6">
      <!-- Greeting + Daily Progress Summary -->
      <div class="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 class="text-2xl font-bold text-white">داشبورد</h1>
          <p class="mt-1.5 text-sm text-slate-400">
            کاربر {{ authStore.user?.first_name || authStore.user?.username || 'کاربر' }} به روتین یار
            خوش آمدید.
          </p>
        </div>

        <div
          v-if="routineStore.routines.length > 0 || quotaSummary"
          class="rounded-xl border border-slate-800 bg-slate-800/40 px-4 py-3 sm:min-w-[260px]"
        >
          <template v-if="routineStore.routines.length > 0">
            <div class="flex items-center justify-between gap-4 text-xs">
              <span class="text-slate-400">پیشرفت امروز</span>
              <span class="font-bold text-white tabular-nums">
                {{ toPersianDigits(completedTodayCount) }} از {{ toPersianDigits(routineStore.routines.length) }} روتین
              </span>
            </div>
            <div class="mt-2 h-2 overflow-hidden rounded-full bg-slate-800">
              <div
                class="h-full rounded-full bg-gradient-to-l from-emerald-500 to-violet-500 transition-all duration-300"
                :style="{ width: `${todayProgressPercent}%` }"
              />
            </div>
          </template>
          <p
            v-if="quotaSummary"
            :class="routineStore.routines.length > 0 ? 'mt-2' : ''"
            class="text-[11px] text-slate-400 tabular-nums"
          >
            {{ quotaSummary }}
          </p>
        </div>
      </div>

      <!-- Admin shortcut banner -->
      <div
        v-if="authStore.user?.role === 'admin'"
        class="mt-6 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-violet-500/40 bg-violet-500/10 p-4 sm:p-5"
      >
        <div>
          <h2 class="text-base font-bold text-white">پنل مدیریت روتین یار</h2>
          <p class="mt-1 text-xs text-slate-300">
            مدیریت کاربران، پلن‌ها، درخواست‌های منتور و گزارش‌های سامانه
          </p>
        </div>
        <RouterLink
          to="/admin"
          class="rounded-lg bg-violet-600 px-4 py-2 text-sm font-bold text-white transition-colors hover:bg-violet-500 focus:outline-none focus:ring-2 focus:ring-violet-400/70"
        >
          ورود به پنل مدیریت
        </RouterLink>
      </div>

      <!-- System Broadcasts (not a section>ul>li so template/routine selectors stay clean) -->
      <div
        v-if="systemStore.visibleBroadcasts.length > 0"
        data-test="system-broadcasts"
        class="mt-6 space-y-2.5"
      >
        <div
          v-for="item in systemStore.visibleBroadcasts"
          :key="item.id"
          role="region"
          :aria-label="item.title"
          class="flex items-start justify-between gap-3 rounded-xl border border-blue-500/35 bg-blue-500/10 px-4 py-3"
        >
          <div class="min-w-0">
            <p class="text-sm font-bold text-white">{{ item.title }}</p>
            <p class="mt-1 text-xs leading-6 text-slate-300">{{ item.body }}</p>
          </div>
          <button
            type="button"
            class="shrink-0 rounded-md border border-slate-600 px-2.5 py-1 text-xs text-slate-300 transition-colors hover:bg-slate-700/50 focus:outline-none focus:ring-2 focus:ring-slate-400/60"
            @click="systemStore.dismissBroadcast(item.id)"
          >
            بستن
          </button>
        </div>
      </div>

      <!-- My Routines -->
      <section class="mt-8 rounded-2xl border border-slate-800 bg-slate-800/40 p-5 sm:p-6">
        <div class="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h2 class="text-xl font-semibold text-white">روتین‌های من</h2>
            <p class="mt-0.5 text-xs text-slate-400">
              هر روز با یک کلیک انجام روتین را ثبت کنید و زنجیره تداوم خود را بسازید.
            </p>
          </div>
          <button
            v-if="!showCreateForm"
            type="button"
            class="rounded-lg bg-blue-600 px-4 py-2 text-sm font-bold text-white transition-colors hover:bg-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-400/70"
            @click="openCreateForm"
          >
            + روتین جدید
          </button>
        </div>

        <p
          v-if="errorMessage"
          role="alert"
          class="mt-4 rounded-lg border border-red-500/40 bg-red-500/10 px-3 py-2 text-sm text-red-200"
        >
          {{ errorMessage }}
        </p>

        <p v-if="routineStore.routines.length === 0" class="mt-5 text-sm text-slate-400">
          هنوز هیچ روتینی نساخته‌اید
        </p>

        <template v-else>
          <div class="mt-4 flex flex-wrap gap-2" role="group" aria-label="فیلتر روتین‌ها">
            <button
              v-for="tab in ROUTINE_FILTERS"
              :key="tab.value"
              type="button"
              :aria-pressed="routineFilter === tab.value"
              class="rounded-lg border px-3 py-1 text-xs font-medium transition-colors focus:outline-none focus:ring-2 focus:ring-violet-400/60"
              :class="
                routineFilter === tab.value
                  ? 'border-violet-500/60 bg-violet-500/15 text-white'
                  : 'border-slate-700 text-slate-400 hover:text-slate-200'
              "
              @click="routineFilter = tab.value"
            >
              {{ tab.label }}
            </button>
          </div>

          <p v-if="filteredRoutines.length === 0" class="mt-4 text-sm text-slate-400">
            روتینی در این وضعیت یافت نشد.
          </p>

          <ul v-else class="mt-5 grid gap-4 sm:grid-cols-2">
            <li
              v-for="routine in filteredRoutines"
              :key="routine.id"
            class="rounded-xl border p-4 transition-colors"
            :class="
              routine.checked_in_today
                ? 'border-emerald-500/45 bg-emerald-500/5'
                : 'border-slate-700 bg-slate-900/70'
            "
          >
            <form
              v-if="editingId === routine.id"
              class="space-y-3"
              @submit.prevent="handleUpdate"
            >
              <div>
                <label
                  :for="`routine-edit-title-${routine.id}`"
                  class="mb-1 block text-sm font-medium text-slate-200"
                >
                  عنوان
                </label>
                <input
                  :id="`routine-edit-title-${routine.id}`"
                  v-model="editTitle"
                  type="text"
                  class="w-full rounded-lg border border-slate-600 bg-slate-800 px-3 py-2 text-sm text-white focus:outline-none focus:ring-2 focus:ring-blue-500/60"
                />
              </div>
              <div>
                <label
                  :for="`routine-edit-description-${routine.id}`"
                  class="mb-1 block text-sm font-medium text-slate-200"
                >
                  توضیحات
                </label>
                <textarea
                  :id="`routine-edit-description-${routine.id}`"
                  v-model="editDescription"
                  rows="2"
                  class="w-full rounded-lg border border-slate-600 bg-slate-800 px-3 py-2 text-sm text-white focus:outline-none focus:ring-2 focus:ring-blue-500/60"
                ></textarea>
              </div>
              <div class="flex gap-2">
                <button
                  type="submit"
                  class="rounded-lg bg-blue-600 px-3 py-1.5 text-xs font-bold text-white transition-colors hover:bg-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-400/70"
                >
                  ذخیره
                </button>
                <button
                  type="button"
                  class="rounded-md border border-slate-600 px-3 py-1.5 text-xs font-medium text-slate-300 transition-colors hover:bg-slate-700/50 focus:outline-none focus:ring-2 focus:ring-slate-400/60"
                  @click="cancelEdit"
                >
                  انصراف
                </button>
              </div>
            </form>

            <template v-else>
              <div class="flex items-start justify-between gap-3">
                <div class="min-w-0">
                  <h3 class="font-semibold text-white">{{ routine.title }}</h3>
                  <p v-if="routine.description" class="mt-1 text-sm text-slate-400">
                    {{ routine.description }}
                  </p>
                </div>
                <button
                  type="button"
                  class="shrink-0 rounded-lg px-3 py-1.5 text-xs font-bold transition-colors focus:outline-none focus:ring-2"
                  :class="
                    routine.checked_in_today
                      ? 'bg-emerald-600 text-white hover:bg-emerald-500 focus:ring-emerald-400/70'
                      : 'border border-emerald-500/50 text-emerald-300 hover:bg-emerald-500/15 focus:ring-emerald-400/60'
                  "
                  :disabled="togglingId === routine.id"
                  @click="toggleCheckIn(routine)"
                >
                  {{ routine.checked_in_today ? 'تکمیل شد' : 'تیک امروز' }}
                </button>
              </div>

              <div class="mt-3 flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-slate-800/80">
                <div class="text-xs text-slate-400 tabular-nums">
                  <span>زنجیره: {{ toPersianDigits(routine.streak ?? 0) }} روز</span>
                  <span class="mx-1.5 text-slate-600">·</span>
                  <span>کل ثبت‌ها: {{ toPersianDigits(routine.total_checkins ?? 0) }}</span>
                </div>
                <div class="flex gap-2">
                  <button
                    type="button"
                    class="rounded-md border border-blue-500/50 px-3 py-1.5 text-xs font-medium text-blue-300 transition-colors hover:bg-blue-500/10 focus:outline-none focus:ring-2 focus:ring-blue-400/60"
                    @click="startEdit(routine)"
                  >
                    ویرایش
                  </button>
                  <button
                    type="button"
                    class="rounded-md border border-red-500/50 px-3 py-1.5 text-xs font-medium text-red-300 transition-colors hover:bg-red-500/10 focus:outline-none focus:ring-2 focus:ring-red-400/60"
                    @click="handleDelete(routine.id)"
                  >
                    حذف
                  </button>
                </div>
              </div>
            </template>
          </li>
        </ul>
        </template>

        <form
          v-if="showCreateForm"
          class="mt-5 space-y-4 rounded-xl border border-slate-700 bg-slate-900/70 p-4"
          @submit.prevent="handleCreate"
        >
          <div>
            <label for="routine-title" class="mb-1 block text-sm font-medium text-slate-200">
              عنوان
            </label>
            <input
              id="routine-title"
              v-model="newTitle"
              type="text"
              class="w-full rounded-lg border border-slate-600 bg-slate-800 px-3 py-2 text-sm text-white focus:outline-none focus:ring-2 focus:ring-blue-500/60"
            />
          </div>
          <div>
            <label for="routine-description" class="mb-1 block text-sm font-medium text-slate-200">
              توضیحات
            </label>
            <textarea
              id="routine-description"
              v-model="newDescription"
              rows="2"
              class="w-full rounded-lg border border-slate-600 bg-slate-800 px-3 py-2 text-sm text-white focus:outline-none focus:ring-2 focus:ring-blue-500/60"
            ></textarea>
          </div>
          <div class="flex gap-2">
            <button
              type="submit"
              class="rounded-lg bg-blue-600 px-4 py-2 text-sm font-bold text-white transition-colors hover:bg-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-400/70"
            >
              ذخیره
            </button>
            <button
              type="button"
              class="rounded-lg border border-slate-600 px-4 py-2 text-sm font-medium text-slate-300 transition-colors hover:bg-slate-700/50 focus:outline-none focus:ring-2 focus:ring-slate-400/60"
              @click="showCreateForm = false"
            >
              انصراف
            </button>
          </div>
        </form>
      </section>

      <!-- Templates -->
      <section
        v-if="templateStore.templates.length > 0"
        class="mt-10 rounded-2xl border border-slate-800 bg-slate-800/40 p-5 sm:p-6"
      >
        <h2 class="text-xl font-semibold text-white">قالب‌های آماده</h2>
        <p class="mt-1 text-sm text-slate-400">
          قالب‌هایی که مدیر برای شروع سریع‌تر شما منتشر کرده است.
        </p>

        <p
          v-if="templateNotice"
          role="status"
          class="mt-4 rounded-lg border border-emerald-500/40 bg-emerald-500/10 px-3 py-2 text-sm text-emerald-200"
        >
          {{ templateNotice }}
        </p>

        <ul class="mt-5 grid gap-4 sm:grid-cols-2">
          <li
            v-for="template in templateStore.templates"
            :key="template.id"
            class="rounded-xl border border-slate-700 bg-slate-900/70 p-4"
          >
            <h3 class="font-semibold text-white">{{ template.title }}</h3>
            <p v-if="template.description" class="mt-1 text-sm text-slate-400">
              {{ template.description }}
            </p>
            <div class="mt-3 flex flex-wrap items-center justify-between gap-2">
              <p v-if="template.category || template.duration_days" class="text-xs text-slate-400 tabular-nums">
                <span v-if="template.category" class="font-medium text-violet-300">{{ template.category }}</span>
                <span v-if="template.category && template.duration_days" class="mx-1.5 text-slate-600">·</span>
                <span v-if="template.duration_days">{{ toPersianDigits(template.duration_days) }} روز</span>
              </p>

              <span
                v-if="templateStore.isAdopted(template.id)"
                class="text-xs font-bold text-emerald-300"
              >
                فعال شد
              </span>
              <button
                v-else
                type="button"
                class="rounded-lg bg-violet-600 px-3 py-1.5 text-xs font-bold text-white transition-colors hover:bg-violet-500 focus:outline-none focus:ring-2 focus:ring-violet-400/70 disabled:cursor-not-allowed disabled:opacity-60"
                :disabled="templateStore.isLoading"
                @click="useTemplate(template.title, template.id)"
              >
                استفاده از این قالب
              </button>
            </div>
          </li>
        </ul>
      </section>

      <section
        v-if="templateStore.adoptions.length > 0"
        data-test="used-templates"
        class="mt-10 rounded-2xl border border-slate-800 bg-slate-800/40 p-5 sm:p-6"
      >
        <h2 class="text-xl font-semibold text-white">قالب‌های استفاده‌شده</h2>
        <p class="mt-1 text-sm text-slate-400">
          هر قالب استفاده‌شده یک روتین در «روتین‌های من» ساخته است.
        </p>

        <ul class="mt-4 divide-y divide-slate-700/70">
          <li
            v-for="adoption in templateStore.adoptions"
            :key="adoption.id"
            class="flex flex-wrap items-center justify-between gap-2 py-2 text-sm"
          >
            <span class="font-medium text-slate-200">{{ adoption.template_title }}</span>
            <span class="text-xs text-slate-400">فعال‌شده در {{ formatDate(adoption.created_at) }}</span>
          </li>
        </ul>
      </section>

      <section class="mt-10">
        <h2 class="text-xl font-semibold text-white">ابزارهای من</h2>
        <div class="mt-4 grid gap-4 sm:grid-cols-3">
          <RouterLink
            to="/checklist"
            class="rounded-2xl border border-slate-800 bg-slate-800/40 p-5 transition-colors hover:border-violet-500/60 hover:bg-slate-800/70 focus:outline-none focus:ring-2 focus:ring-violet-500/60"
          >
            <div class="flex items-center gap-2.5">
              <ChecklistIcon class="h-5 w-5 text-violet-300" />
              <h3 class="font-semibold text-white">چک‌لیست</h3>
            </div>
            <p class="mt-1.5 text-sm text-slate-400">کارهای روزانه را تیک بزن.</p>
          </RouterLink>
          <RouterLink
            to="/calendar"
            class="rounded-2xl border border-slate-800 bg-slate-800/40 p-5 transition-colors hover:border-violet-500/60 hover:bg-slate-800/70 focus:outline-none focus:ring-2 focus:ring-violet-500/60"
          >
            <div class="flex items-center gap-2.5">
              <CalendarIcon class="h-5 w-5 text-violet-300" />
              <h3 class="font-semibold text-white">تقویم</h3>
            </div>
            <p class="mt-1.5 text-sm text-slate-400">رویدادهای ماه را ببین.</p>
          </RouterLink>
          <RouterLink
            to="/notes"
            class="rounded-2xl border border-slate-800 bg-slate-800/40 p-5 transition-colors hover:border-violet-500/60 hover:bg-slate-800/70 focus:outline-none focus:ring-2 focus:ring-violet-500/60"
          >
            <div class="flex items-center gap-2.5">
              <NoteIcon class="h-5 w-5 text-violet-300" />
              <h3 class="font-semibold text-white">یادداشت‌ها</h3>
            </div>
            <p class="mt-1.5 text-sm text-slate-400">ایده‌ها را ثبت کن.</p>
          </RouterLink>
        </div>
      </section>

      <MentorApplicationSection v-if="authStore.user?.role === 'user'" />

      <MentorSection v-if="authStore.user?.role === 'user'" />

      <section
        v-else-if="authStore.user?.role === 'mentor'"
        class="mt-10 rounded-2xl border border-slate-800 bg-slate-800/40 p-5 sm:p-6"
      >
        <h2 class="text-xl font-semibold text-white">مربی/مشاور</h2>
        <p class="mt-2 text-sm text-slate-400">به میز کار مربی بروید.</p>
        <RouterLink
          to="/mentor"
          class="mt-4 inline-block rounded-lg bg-blue-600 px-4 py-2 text-sm font-bold text-white transition-colors hover:bg-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-400/70"
        >
          میز کار مربی
        </RouterLink>
      </section>
    </main>

    <BottomNav />
  </div>
</template>

<script setup lang="ts">
import { computed, onMounted, ref } from 'vue';
import BottomNav from '@/components/BottomNav.vue';
import BrandLogo from '@/components/BrandLogo.vue';
import CalendarIcon from '@/components/icons/CalendarIcon.vue';
import ChecklistIcon from '@/components/icons/ChecklistIcon.vue';
import NoteIcon from '@/components/icons/NoteIcon.vue';
import MentorApplicationSection from '@/components/MentorApplicationSection.vue';
import MentorSection from '@/components/MentorSection.vue';
import { ApiError } from '@/shared/api/client';
import { appThemeStyle } from '@/shared/appTheme';
import { useTheme } from '@/shared/theme';
import { getPersianError } from '@/shared/utils/errors';
import { formatDate, toPersianDigits } from '@/shared/utils/format';
import { useAuthStore } from '@/stores/auth';
import { useRoutineStore, type Routine } from '@/stores/routine';
import { useSystemStore } from '@/stores/system';
import { useTemplateStore } from '@/stores/templates';

type RoutineFilter = 'all' | 'pending' | 'done';

const ROUTINE_FILTERS: ReadonlyArray<{ value: RoutineFilter; label: string }> = [
  { value: 'all', label: 'همه' },
  { value: 'pending', label: 'باقی‌مانده' },
  { value: 'done', label: 'انجام‌شده' },
];

const { theme } = useTheme();
const themeStyle = computed(() => appThemeStyle(theme.value));

const authStore = useAuthStore();
const routineStore = useRoutineStore();
const systemStore = useSystemStore();
const templateStore = useTemplateStore();

const routineFilter = ref<RoutineFilter>('all');
const showCreateForm = ref(false);
const newTitle = ref('');
const newDescription = ref('');
const editingId = ref<string | null>(null);
const editTitle = ref('');
const editDescription = ref('');
const togglingId = ref<string | null>(null);
const errorMessage = ref('');
const templateNotice = ref('');

const filteredRoutines = computed(() => {
  if (routineFilter.value === 'done') {
    return routineStore.routines.filter((r) => Boolean(r.checked_in_today));
  }
  if (routineFilter.value === 'pending') {
    return routineStore.routines.filter((r) => !r.checked_in_today);
  }
  return routineStore.routines;
});

const completedTodayCount = computed(
  () => routineStore.routines.filter((r) => r.checked_in_today).length,
);

const todayProgressPercent = computed(() => {
  const total = routineStore.routines.length;
  if (total === 0) return 0;
  return Math.round((completedTodayCount.value / total) * 100);
});

const quotaSummary = computed(() => {
  const overview = systemStore.planOverview;
  if (!overview?.current_plan) return '';
  if (overview.current_plan.max_routines === null) {
    return `${overview.current_plan.name}: روتین نامحدود`;
  }
  return `${overview.current_plan.name}: ${toPersianDigits(routineStore.routines.length)} از ${toPersianDigits(overview.current_plan.max_routines)} روتین مجاز`;
});

async function loadRoutines(): Promise<void> {
  try {
    await routineStore.fetchRoutines();
  } catch {
    errorMessage.value = 'بارگذاری روتین‌ها ناموفق بود.';
  }
}

async function loadTemplates(): Promise<void> {
  try {
    await templateStore.fetchPublished();
  } catch {
    // The catalogue is supplementary; a failure must not hide the dashboard.
  }
}

async function loadAdoptions(): Promise<void> {
  try {
    await templateStore.fetchAdoptions();
  } catch {
    // Supplementary too: the dashboard must still work without this list.
  }
}

async function loadSystemExtras(): Promise<void> {
  try {
    await Promise.all([systemStore.fetchBroadcasts(), systemStore.fetchPlanOverview()]);
  } catch {
    // Announcements and plan summary are supplementary.
  }
}

async function toggleCheckIn(routine: Routine): Promise<void> {
  togglingId.value = routine.id;
  errorMessage.value = '';
  try {
    if (routine.checked_in_today) {
      await routineStore.uncheckInRoutine(routine.id);
    } else {
      await routineStore.checkInRoutine(routine.id);
    }
  } catch {
    errorMessage.value = 'ثبت وضعیت امروز ناموفق بود.';
  } finally {
    togglingId.value = null;
  }
}

async function useTemplate(title: string, templateId: string): Promise<void> {
  templateNotice.value = '';
  errorMessage.value = '';

  try {
    await templateStore.adoptTemplate(templateId);
    templateNotice.value = `قالب «${title}» برای شما فعال شد.`;
    // The server created a routine from the template; show it straight away.
    await routineStore.fetchRoutines();
  } catch (error) {
    errorMessage.value =
      error instanceof ApiError && error.code === 'PLAN_LIMIT_REACHED'
        ? getPersianError(error.code)
        : 'فعال‌سازی قالب ناموفق بود.';
  }
}

onMounted(() => {
  void loadRoutines();
  void loadTemplates();
  void loadAdoptions();
  void loadSystemExtras();
});

function openCreateForm(): void {
  showCreateForm.value = true;
  editingId.value = null;
  newTitle.value = '';
  newDescription.value = '';
  errorMessage.value = '';
}

async function handleCreate(): Promise<void> {
  const title = newTitle.value.trim();

  if (!title) {
    errorMessage.value = 'عنوان روتین الزامی است.';
    return;
  }

  try {
    await routineStore.createRoutine(title, newDescription.value.trim() || null);
    showCreateForm.value = false;
    errorMessage.value = '';
  } catch (error) {
    errorMessage.value =
      error instanceof ApiError && error.code === 'PLAN_LIMIT_REACHED'
        ? getPersianError(error.code)
        : 'ذخیره روتین ناموفق بود.';
  }
}

function startEdit(routine: Routine): void {
  showCreateForm.value = false;
  editingId.value = routine.id;
  editTitle.value = routine.title;
  editDescription.value = routine.description ?? '';
  errorMessage.value = '';
}

function cancelEdit(): void {
  editingId.value = null;
}

async function handleUpdate(): Promise<void> {
  const id = editingId.value;
  const title = editTitle.value.trim();

  if (!id) {
    return;
  }

  if (!title) {
    errorMessage.value = 'عنوان روتین الزامی است.';
    return;
  }

  try {
    await routineStore.updateRoutine(id, title, editDescription.value.trim() || null);
    editingId.value = null;
    errorMessage.value = '';
  } catch {
    errorMessage.value = 'ویرایش روتین ناموفق بود.';
  }
}

async function handleDelete(id: string): Promise<void> {
  try {
    await routineStore.deleteRoutine(id);
  } catch {
    errorMessage.value = 'حذف روتین ناموفق بود.';
  }
}
</script>
