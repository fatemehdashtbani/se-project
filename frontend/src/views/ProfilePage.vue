<template>
  <div
    dir="rtl"
    class="app-shell min-h-screen bg-slate-900 px-4 pt-16 pb-24 sm:py-12 sm:pb-24 text-slate-100"
    :style="themeStyle"
  >
    <div
      class="mx-auto w-full max-w-2xl rounded-2xl border border-slate-800 bg-slate-800/60 p-6 shadow-xl sm:p-8 lg:max-w-3xl"
    >
      <header class="mb-6">
        <h1 class="text-2xl font-bold text-white">پروفایل</h1>
        <p class="mt-2 text-sm text-slate-400">
          اطلاعات حساب و منطقه زمانی خود را مدیریت کنید.
        </p>
      </header>

      <p
        v-if="successMessage"
        role="status"
        class="mb-4 rounded-lg border border-emerald-500/40 bg-emerald-500/10 px-3 py-2 text-sm text-emerald-200"
      >
        {{ successMessage }}
      </p>

      <p
        v-if="serverError"
        role="alert"
        class="mb-4 rounded-lg border border-rose-500/40 bg-rose-500/10 px-3 py-2 text-sm text-rose-200"
      >
        {{ serverError }}
      </p>

      <form id="profile-form" class="space-y-4" novalidate @submit.prevent="handleProfileSubmit">
        <div class="grid gap-4 sm:grid-cols-2">
        <div>
          <label for="profile-first-name" class="mb-2 block text-sm font-medium text-slate-300">
            نام
          </label>
          <input
            id="profile-first-name"
            v-model="firstName"
            type="text"
            autocomplete="given-name"
            class="w-full rounded-xl border border-slate-700 bg-slate-800 px-3 py-2.5 text-slate-100 placeholder:text-slate-500 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/40"
          />
        </div>

        <div>
          <label for="profile-last-name" class="mb-2 block text-sm font-medium text-slate-300">
            نام خانوادگی
          </label>
          <input
            id="profile-last-name"
            v-model="lastName"
            type="text"
            autocomplete="family-name"
            class="w-full rounded-xl border border-slate-700 bg-slate-800 px-3 py-2.5 text-slate-100 placeholder:text-slate-500 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/40"
          />
        </div>

        <div>
          <label for="profile-phone" class="mb-2 block text-sm font-medium text-slate-300">
            شماره تلفن
          </label>
          <input
            id="profile-phone"
            v-model="phoneNumber"
            type="text"
            inputmode="tel"
            autocomplete="tel"
            dir="ltr"
            class="w-full rounded-xl border border-slate-700 bg-slate-800 px-3 py-2.5 text-left text-slate-100 placeholder:text-slate-500 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/40"
          />
        </div>

        <div class="flex items-center justify-between gap-4 rounded-lg bg-slate-900/60 px-4 py-3">
          <span class="text-sm text-slate-400">ایمیل</span>
          <span class="text-sm font-medium text-white" dir="ltr">
            {{ authStore.user?.email }}
          </span>
        </div>

        </div>

        <button
          type="submit"
          class="w-full rounded-xl bg-blue-600 px-4 py-2.5 font-medium text-white transition-colors hover:bg-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/50"
        >
          ذخیره تغییرات
        </button>
      </form>

      <form
        id="timezone-form"
        class="mt-6 space-y-4 border-t border-slate-700 pt-6"
        novalidate
        @submit.prevent="handleTimezoneSubmit"
      >
        <div>
          <label for="timezone" class="mb-2 block text-sm font-medium text-slate-300">
            منطقه زمانی
          </label>
          <select
            id="timezone"
            v-model="selectedTimezone"
            dir="ltr"
            class="w-full rounded-xl border border-slate-700 bg-slate-800 px-3 py-2.5 text-left text-slate-100 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/40"
          >
            <option v-for="zone in availableTimezones" :key="zone" :value="zone">
              {{ zone }}
            </option>
          </select>
          <p class="mt-1 text-xs text-slate-500">
            این منطقه برای تعیین «امروز» و محاسبه زنجیره عادت‌ها استفاده می‌شود.
          </p>
        </div>

        <button
          type="submit"
          :disabled="isSubmitting"
          class="w-full rounded-xl border border-blue-500/60 px-4 py-2.5 font-medium text-blue-200 transition-colors hover:bg-blue-500/10 focus:outline-none focus:ring-2 focus:ring-blue-500/50 disabled:cursor-not-allowed disabled:opacity-60"
        >
          ذخیره منطقه زمانی
        </button>
      </form>

      <div class="mt-6 space-y-4 border-t border-slate-700 pt-6">
        <button
          type="button"
          class="w-full rounded-xl border border-slate-700 px-4 py-2.5 font-medium text-slate-200 transition-colors hover:border-slate-600 hover:text-white focus:outline-none focus:ring-2 focus:ring-blue-500/50"
          :aria-expanded="showPasswordForm"
          aria-controls="password-form"
          @click="togglePasswordForm"
        >
          تغییر رمز عبور
        </button>

        <form
          v-if="showPasswordForm"
          id="password-form"
          class="space-y-4"
          novalidate
          @submit.prevent="handlePasswordSubmit"
        >
          <div class="grid gap-4 sm:grid-cols-2">
          <div>
            <label for="current-password" class="mb-2 block text-sm font-medium text-slate-300">
              رمز فعلی
            </label>
            <div class="relative">
              <input
                id="current-password"
                v-model="currentPassword"
                :type="showCurrentPassword ? 'text' : 'password'"
                autocomplete="current-password"
                dir="ltr"
                class="w-full rounded-xl border border-slate-700 bg-slate-800 py-2.5 ps-3 pe-16 text-left text-slate-100 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/40"
              />
              <button
                type="button"
                class="absolute inset-y-0 end-2 my-auto h-7 rounded-md px-2 text-xs text-slate-400 transition-colors hover:text-slate-200 focus:outline-none focus:ring-2 focus:ring-blue-500/50"
                :aria-label="showCurrentPassword ? 'مخفی کردن رمز فعلی' : 'نمایش رمز فعلی'"
                @click="showCurrentPassword = !showCurrentPassword"
              >
                {{ showCurrentPassword ? 'مخفی' : 'نمایش' }}
              </button>
            </div>
          </div>

          <div>
            <label for="new-password" class="mb-2 block text-sm font-medium text-slate-300">
              رمز جدید
            </label>
            <div class="relative">
              <input
                id="new-password"
                v-model="newPassword"
                :type="showNewPassword ? 'text' : 'password'"
                autocomplete="new-password"
                dir="ltr"
                class="w-full rounded-xl border border-slate-700 bg-slate-800 py-2.5 ps-3 pe-16 text-left text-slate-100 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/40"
              />
              <button
                type="button"
                class="absolute inset-y-0 end-2 my-auto h-7 rounded-md px-2 text-xs text-slate-400 transition-colors hover:text-slate-200 focus:outline-none focus:ring-2 focus:ring-blue-500/50"
                :aria-label="showNewPassword ? 'مخفی کردن رمز جدید' : 'نمایش رمز جدید'"
                @click="showNewPassword = !showNewPassword"
              >
                {{ showNewPassword ? 'مخفی' : 'نمایش' }}
              </button>
            </div>
          </div>

          <div class="sm:col-span-2">
            <label for="confirm-new-password" class="mb-2 block text-sm font-medium text-slate-300">
              تکرار رمز جدید
            </label>
            <div class="relative">
              <input
                id="confirm-new-password"
                v-model="confirmNewPassword"
                :type="showConfirmNewPassword ? 'text' : 'password'"
                autocomplete="new-password"
                dir="ltr"
                class="w-full rounded-xl border border-slate-700 bg-slate-800 py-2.5 ps-3 pe-16 text-left text-slate-100 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/40"
              />
              <button
                type="button"
                class="absolute inset-y-0 end-2 my-auto h-7 rounded-md px-2 text-xs text-slate-400 transition-colors hover:text-slate-200 focus:outline-none focus:ring-2 focus:ring-blue-500/50"
                :aria-label="showConfirmNewPassword ? 'مخفی کردن تکرار رمز' : 'نمایش تکرار رمز'"
                @click="showConfirmNewPassword = !showConfirmNewPassword"
              >
                {{ showConfirmNewPassword ? 'مخفی' : 'نمایش' }}
              </button>
            </div>
          </div>

          </div>

          <button
            type="submit"
            :disabled="isSubmitting"
            class="w-full rounded-xl bg-blue-600 px-4 py-2.5 font-medium text-white transition-colors hover:bg-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/50 disabled:cursor-not-allowed disabled:opacity-60"
          >
            ثبت رمز جدید
          </button>
        </form>
      </div>
      <div
        v-if="systemStore.planOverview?.current_plan"
        class="mt-6 rounded-xl border border-slate-700 bg-slate-900/60 p-4"
      >
        <div class="flex flex-wrap items-center justify-between gap-2">
          <div>
            <p class="text-xs text-slate-400">اشتراک فعال در روتین یار</p>
            <p class="mt-0.5 text-sm font-bold text-white">
              {{ systemStore.planOverview.current_plan.name }}
            </p>
          </div>
          <span class="text-xs text-blue-300 tabular-nums">
            {{
              systemStore.planOverview.current_plan.max_routines === null
                ? 'سقف روتین: نامحدود'
                : `${toPersianDigits(systemStore.planOverview.active_routines_count)} از ${toPersianDigits(systemStore.planOverview.current_plan.max_routines)} روتین`
            }}
          </span>
        </div>
        <p class="mt-1.5 text-xs text-slate-400">
          {{ systemStore.planOverview.current_plan.description }}
        </p>
      </div>

      <div v-if="authStore.user?.role === 'admin' || authStore.user?.role === 'mentor'" class="mt-4">
        <RouterLink
          :to="authStore.user.role === 'admin' ? '/admin' : '/mentor'"
          class="block w-full rounded-xl border border-violet-500/50 bg-violet-500/10 px-4 py-2.5 text-center text-sm font-semibold text-violet-200 transition-colors hover:bg-violet-500/20"
        >
          {{ authStore.user.role === 'admin' ? 'ورود به پنل مدیریت' : 'ورود به میز کار مربی' }}
        </RouterLink>
      </div>
    </div>

    <BottomNav />
  </div>
</template>

<script setup lang="ts">
import { computed, onMounted, ref } from 'vue';
import BottomNav from '@/components/BottomNav.vue';
import { ApiError } from '@/shared/api/client';
import { appThemeStyle } from '@/shared/appTheme';
import { useTheme } from '@/shared/theme';
import { getPersianError } from '@/shared/utils/errors';
import { toPersianDigits } from '@/shared/utils/format';
import { useAuthStore } from '@/stores/auth';
import { useSystemStore } from '@/stores/system';

const PROFILE_SUCCESS_MESSAGE = 'اطلاعات با موفقیت ذخیره شد';
const TIMEZONE_SUCCESS_MESSAGE = 'منطقه زمانی با موفقیت ذخیره شد';
const PASSWORD_SUCCESS_MESSAGE = 'رمز عبور با موفقیت تغییر کرد';
const PASSWORD_MISMATCH_MESSAGE = 'تکرار رمز جدید مطابقت ندارد';
const PASSWORD_TOO_SHORT_MESSAGE = 'رمز جدید باید حداقل ۸ کاراکتر باشد';

/** Common IANA zones for the dropdown. The stored zone is injected if absent. */
const TIMEZONES = [
  'UTC',
  'Africa/Cairo',
  'Africa/Johannesburg',
  'America/Chicago',
  'America/Denver',
  'America/Los_Angeles',
  'America/New_York',
  'America/Sao_Paulo',
  'Asia/Dubai',
  'Asia/Jerusalem',
  'Asia/Kolkata',
  'Asia/Riyadh',
  'Asia/Shanghai',
  'Asia/Singapore',
  'Asia/Tehran',
  'Asia/Tokyo',
  'Australia/Sydney',
  'Europe/Berlin',
  'Europe/Istanbul',
  'Europe/London',
  'Europe/Moscow',
  'Europe/Paris',
  'Pacific/Auckland',
] as const;

const { theme } = useTheme();
const themeStyle = computed(() => appThemeStyle(theme.value));

const authStore = useAuthStore();
const systemStore = useSystemStore();

onMounted(() => {
  void systemStore.fetchPlanOverview().catch(() => {});
});

const firstName = ref(authStore.user?.first_name ?? '');
const lastName = ref(authStore.user?.last_name ?? '');
const phoneNumber = ref(authStore.user?.phone_number ?? '');

const selectedTimezone = ref(authStore.user?.timezone ?? 'UTC');
const successMessage = ref('');
const serverError = ref('');
const isSubmitting = ref(false);

const showPasswordForm = ref(false);
const currentPassword = ref('');
const newPassword = ref('');
const confirmNewPassword = ref('');
const showCurrentPassword = ref(false);
const showNewPassword = ref(false);
const showConfirmNewPassword = ref(false);

const availableTimezones = computed<string[]>(() => {
  const zones: string[] = [...TIMEZONES];
  const current = authStore.user?.timezone;

  // A stored zone outside the curated list must still be selectable, otherwise
  // the dropdown would silently fall back to its first option.
  if (current && !zones.includes(current)) {
    zones.unshift(current);
  }

  return zones;
});

function resetFeedback(): void {
  successMessage.value = '';
  serverError.value = '';
}

async function handleProfileSubmit(): Promise<void> {
  resetFeedback();
  isSubmitting.value = true;

  try {
    await authStore.updateProfile({
      firstName: firstName.value.trim(),
      lastName: lastName.value.trim(),
      phoneNumber: phoneNumber.value.trim(),
    });
    successMessage.value = PROFILE_SUCCESS_MESSAGE;
  } catch (error) {
    serverError.value = getPersianError(
      error instanceof ApiError ? error.code : 'UNKNOWN_ERROR',
    );
  } finally {
    isSubmitting.value = false;
  }
}

async function handleTimezoneSubmit(): Promise<void> {
  resetFeedback();
  isSubmitting.value = true;

  try {
    await authStore.updateTimezone(selectedTimezone.value);
    successMessage.value = TIMEZONE_SUCCESS_MESSAGE;
  } catch (error) {
    serverError.value = getPersianError(
      error instanceof ApiError ? error.code : 'UNKNOWN_ERROR',
    );
  } finally {
    isSubmitting.value = false;
  }
}

function togglePasswordForm(): void {
  resetFeedback();
  showPasswordForm.value = !showPasswordForm.value;
  currentPassword.value = '';
  newPassword.value = '';
  confirmNewPassword.value = '';
}

async function handlePasswordSubmit(): Promise<void> {
  resetFeedback();

  if (newPassword.value.length < 8) {
    serverError.value = PASSWORD_TOO_SHORT_MESSAGE;
    return;
  }

  if (newPassword.value !== confirmNewPassword.value) {
    serverError.value = PASSWORD_MISMATCH_MESSAGE;
    return;
  }

  isSubmitting.value = true;

  try {
    await authStore.changePassword(currentPassword.value, newPassword.value);

    // Only clear the inputs once the server stored the new hash, so a rejected
    // current password leaves the form filled in for another try.
    showPasswordForm.value = false;
    currentPassword.value = '';
    newPassword.value = '';
    confirmNewPassword.value = '';
    successMessage.value = PASSWORD_SUCCESS_MESSAGE;
  } catch (error) {
    serverError.value = getPersianError(
      error instanceof ApiError ? error.code : 'UNKNOWN_ERROR',
    );
  } finally {
    isSubmitting.value = false;
  }
}
</script>
