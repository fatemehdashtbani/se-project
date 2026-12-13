<template>
  <div dir="rtl" class="app-shell min-h-screen bg-slate-900 text-slate-100" :style="themeStyle">
    <header class="app-header border-b border-slate-800 bg-slate-900">
      <div class="mx-auto flex max-w-5xl items-center justify-between gap-3 py-4 ps-4 pe-16 sm:ps-6 sm:pe-20 xl:pe-6">
        <BrandLogo size="sm" class="shrink-0" />
        <span class="min-w-0 truncate text-sm font-semibold text-slate-300">میز کار مربی</span>
      </div>
    </header>

    <main class="mx-auto max-w-5xl px-4 py-8 pb-24 sm:px-6">
      <p
        v-if="errorMessage"
        role="alert"
        class="mb-4 rounded-lg border border-red-500/40 bg-red-500/10 px-3 py-2 text-sm text-red-200"
      >
        {{ errorMessage }}
      </p>

      <p
        v-if="programNotice"
        role="status"
        class="mb-4 rounded-lg border border-emerald-500/40 bg-emerald-500/10 px-3 py-2 text-sm text-emerald-200"
      >
        {{ programNotice }}
      </p>

      <div class="grid gap-6 lg:grid-cols-3">
        <!-- Clients -->
        <section class="rounded-2xl border border-slate-800 bg-slate-800/40 p-5 sm:p-6">
          <div class="flex items-center justify-between gap-2">
            <h2 class="text-lg font-semibold text-white">موکل‌ها</h2>
            <span class="text-xs text-slate-400 tabular-nums">
              {{ toPersianDigits(mentorStore.clients.length) }} نفر
            </span>
          </div>
          <p v-if="mentorStore.clients.length === 0" class="mt-4 text-sm text-slate-400">
            هنوز موکلی ندارید.
          </p>
          <ul v-else class="mt-4 space-y-2">
            <li v-for="client in mentorStore.clients" :key="client.id">
              <button
                type="button"
                class="w-full rounded-xl border px-3 py-2.5 text-right text-sm transition-colors focus:outline-none focus:ring-2 focus:ring-blue-400/70"
                :class="
                  selectedClientId === client.id
                    ? 'border-blue-500/60 bg-blue-500/15 font-semibold text-white'
                    : 'border-slate-700 bg-slate-900/70 text-slate-200 hover:bg-slate-800/70'
                "
                @click="selectClient(client.id)"
              >
                {{ client.name }}
              </button>
            </li>
          </ul>
        </section>

        <!-- Client workspace: routines + thread + programs -->
        <section class="rounded-2xl border border-slate-800 bg-slate-800/40 p-5 sm:p-6 lg:col-span-2">
          <div class="flex flex-wrap items-center justify-between gap-2">
            <h2 class="text-lg font-semibold text-white">
              {{ selectedClientId ? `همراهی با ${selectedClientName}` : 'گفتگو و پیگیری' }}
            </h2>
          </div>

          <p v-if="!selectedClientId" class="mt-4 text-sm text-slate-400">
            برای مشاهده روتین‌ها، گفتگو و ارسال برنامه، یک موکل را انتخاب کنید.
          </p>

          <template v-else>
            <!-- Client's routines & progress -->
            <div class="mt-4 rounded-xl border border-slate-700 bg-slate-900/70 p-4">
              <div class="flex items-center justify-between gap-2">
                <h3 class="font-semibold text-white">روتین‌ها و تداوم موکل</h3>
                <span class="text-xs text-slate-400 tabular-nums">
                  {{ toPersianDigits(mentorStore.clientRoutines.length) }} روتین فعال
                </span>
              </div>
              <p v-if="mentorStore.clientRoutines.length === 0" class="mt-2 text-xs text-slate-400">
                این موکل هنوز روتینی ثبت نکرده است.
              </p>
              <ul v-else class="mt-3 grid gap-2.5 sm:grid-cols-2">
                <li
                  v-for="r in mentorStore.clientRoutines"
                  :key="r.id"
                  class="rounded-lg border border-slate-800 bg-slate-950/60 p-3"
                >
                  <div class="flex items-center justify-between gap-2">
                    <span class="text-sm font-medium text-white">{{ r.title }}</span>
                    <span
                      class="text-[11px] font-semibold"
                      :class="r.checked_in_today ? 'text-emerald-300' : 'text-slate-400'"
                    >
                      {{ r.checked_in_today ? 'امروز انجام شد' : 'در انتظار امروز' }}
                    </span>
                  </div>
                  <p class="mt-1 text-xs text-slate-400 tabular-nums">
                    زنجیره: {{ toPersianDigits(r.streak ?? 0) }} روز · کل: {{ toPersianDigits(r.total_checkins ?? 0) }}
                  </p>
                </li>
              </ul>
            </div>

            <!-- Thread -->
            <div class="mt-5">
              <h3 class="mb-2 text-sm font-semibold text-white">گفتگو</h3>
              <p v-if="mentorStore.messages.length === 0" class="text-sm text-slate-400">
                هنوز پیامی رد و بدل نشده است.
              </p>
              <ul v-else class="max-h-72 space-y-2 overflow-y-auto pr-1">
                <li
                  v-for="message in mentorStore.messages"
                  :key="message.id"
                  class="rounded-xl border px-3 py-2 text-sm"
                  :class="
                    message.sender_id === authStore.user?.id
                      ? 'border-blue-500/35 bg-blue-500/10'
                      : 'border-slate-800 bg-slate-950/60'
                  "
                >
                  <p class="text-slate-200">{{ message.body }}</p>
                  <p class="mt-1 text-xs text-slate-400">
                    {{ message.sender_id === authStore.user?.id ? 'شما' : selectedClientName }}
                    · {{ formatTime(message.created_at) }}
                  </p>
                </li>
              </ul>
            </div>

            <form class="mt-4 flex gap-2" @submit.prevent="handleReply">
              <input
                v-model="replyDraft"
                type="text"
                class="flex-1 rounded-lg border border-slate-600 bg-slate-800 px-3 py-2 text-sm text-white focus:outline-none focus:ring-2 focus:ring-blue-500/60"
                placeholder="پاسخ شما..."
              />
              <button
                type="submit"
                class="rounded-lg bg-blue-600 px-4 py-2 text-sm font-bold text-white transition-colors hover:bg-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-400/70"
              >
                ارسال
              </button>
            </form>

            <!-- Sent programs history -->
            <div v-if="mentorStore.programs.length > 0" class="mt-6 rounded-xl border border-slate-700 bg-slate-900/70 p-4">
              <h3 class="mb-2.5 font-semibold text-white">برنامه‌های ارسال‌شده</h3>
              <ul class="space-y-2">
                <li
                  v-for="p in mentorStore.programs"
                  :key="p.id"
                  class="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-slate-800 bg-slate-950/60 px-3 py-2 text-xs"
                >
                  <span class="font-medium text-slate-100">{{ p.title }}</span>
                  <span :class="p.routine_id ? 'text-emerald-300' : 'text-slate-400'">
                    {{ p.routine_id ? 'پذیرفته شد توسط موکل' : 'در انتظار پذیرش' }}
                  </span>
                </li>
              </ul>
            </div>

            <!-- Program form -->
            <div class="mt-6 rounded-xl border border-slate-700 bg-slate-900/70 p-4">
              <h3 class="mb-3 font-semibold text-white">ارسال برنامه جدید</h3>
              <form class="space-y-3" @submit.prevent="handleSendProgram">
                <div>
                  <label class="mb-1 block text-sm font-medium text-slate-200">عنوان</label>
                  <input
                    v-model="programTitle"
                    type="text"
                    class="w-full rounded-lg border border-slate-600 bg-slate-800 px-3 py-2 text-sm text-white focus:outline-none focus:ring-2 focus:ring-blue-500/60"
                  />
                </div>
                <div>
                  <label class="mb-1 block text-sm font-medium text-slate-200">دسته‌بندی</label>
                  <select
                    v-model="programCategory"
                    class="w-full rounded-lg border border-slate-600 bg-slate-800 px-3 py-2 text-sm text-white focus:outline-none focus:ring-2 focus:ring-blue-500/60"
                  >
                    <option value="study">درسی</option>
                    <option value="sport">ورزشی</option>
                    <option value="life">زندگی</option>
                    <option value="other">سایر</option>
                  </select>
                </div>
                <div>
                  <label class="mb-1 block text-sm font-medium text-slate-200">توضیحات</label>
                  <textarea
                    v-model="programDescription"
                    rows="3"
                    class="w-full rounded-lg border border-slate-600 bg-slate-800 px-3 py-2 text-sm text-white focus:outline-none focus:ring-2 focus:ring-blue-500/60"
                  ></textarea>
                </div>
                <button
                  type="submit"
                  class="rounded-lg bg-emerald-600 px-4 py-2 text-sm font-bold text-white transition-colors hover:bg-emerald-500 focus:outline-none focus:ring-2 focus:ring-emerald-400/70"
                >
                  ارسال برنامه
                </button>
              </form>
            </div>
          </template>
        </section>
      </div>
    </main>

    <BottomNav />
  </div>
</template>

<script setup lang="ts">
import { computed, onMounted, ref } from 'vue';
import BottomNav from '@/components/BottomNav.vue';
import BrandLogo from '@/components/BrandLogo.vue';
import { appThemeStyle } from '@/shared/appTheme';
import { useTheme } from '@/shared/theme';
import { toPersianDigits } from '@/shared/utils/format';
import { useAuthStore } from '@/stores/auth';
import { useMentorStore, type ProgramCategory } from '@/stores/mentor';

const { theme } = useTheme();
const themeStyle = computed(() => appThemeStyle(theme.value));

const authStore = useAuthStore();
const mentorStore = useMentorStore();

const selectedClientId = ref<string | null>(null);
const replyDraft = ref('');
const programTitle = ref('');
const programDescription = ref('');
const programCategory = ref<ProgramCategory>('study');
const errorMessage = ref('');
const programNotice = ref('');

const selectedClientName = computed(() => {
  const client = mentorStore.clients.find((item) => item.id === selectedClientId.value);
  return client?.name ?? '';
});

function formatTime(value: string): string {
  try {
    return new Date(value).toLocaleString('fa-IR');
  } catch {
    return value;
  }
}

async function loadClients(): Promise<void> {
  errorMessage.value = '';
  try {
    await mentorStore.fetchClients();
    if (!selectedClientId.value && mentorStore.clients.length > 0) {
      await selectClient(mentorStore.clients[0].id);
    }
  } catch {
    errorMessage.value = 'بارگذاری موکل‌ها ناموفق بود.';
  }
}

async function selectClient(clientId: string): Promise<void> {
  selectedClientId.value = clientId;
  errorMessage.value = '';
  programNotice.value = '';
  try {
    await Promise.all([
      mentorStore.fetchMessages(undefined, clientId),
      mentorStore.fetchPrograms(clientId),
      mentorStore.fetchClientRoutines(clientId),
    ]);
  } catch {
    errorMessage.value = 'بارگذاری گفتگو ناموفق بود.';
  }
}

async function handleReply(): Promise<void> {
  const body = replyDraft.value.trim();
  if (!selectedClientId.value) {
    return;
  }
  if (!body) {
    errorMessage.value = 'متن پیام نمی‌تواند خالی باشد.';
    return;
  }
  errorMessage.value = '';
  try {
    await mentorStore.sendMessage(body, undefined, selectedClientId.value);
    replyDraft.value = '';
  } catch {
    errorMessage.value = 'ارسال پیام ناموفق بود.';
  }
}

async function handleSendProgram(): Promise<void> {
  const title = programTitle.value.trim();
  if (!selectedClientId.value) {
    return;
  }
  if (!title) {
    errorMessage.value = 'عنوان برنامه الزامی است.';
    return;
  }
  errorMessage.value = '';
  programNotice.value = '';
  try {
    await mentorStore.sendProgram({
      clientId: selectedClientId.value,
      title,
      description: programDescription.value.trim() || null,
      category: programCategory.value,
    });
    programTitle.value = '';
    programDescription.value = '';
    programNotice.value = 'برنامه با موفقیت برای موکل ارسال شد.';
  } catch {
    errorMessage.value = 'ارسال برنامه ناموفق بود.';
  }
}

onMounted(() => {
  void loadClients();
});
</script>
