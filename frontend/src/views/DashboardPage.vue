<template>
  <div dir="rtl" class="app-shell min-h-screen" :style="themeStyle">
    <header class="app-header sticky top-0 z-20 border-b">
      <div class="mx-auto flex max-w-5xl items-center justify-between gap-3 px-4 py-4 sm:px-6">
        <div class="min-w-0">
          <p class="app-heading text-xl font-extrabold tracking-tight sm:text-2xl">
            روتین یار
          </p>
          <p class="app-muted mt-0.5 text-xs font-medium">داشبورد کاربری</p>
        </div>
      </div>
    </header>

    <main class="mx-auto max-w-5xl px-4 py-10 pb-24 sm:px-6">
      <h1 class="app-heading text-2xl font-bold">داشبورد</h1>
      <p class="app-muted mt-2 text-sm">
        {{ (authStore.user?.role === 'mentor' ? 'مربی' : 'کاربر') + ' ' + (authStore.user?.first_name || authStore.user?.username || 'کاربر') }} به روتین یار خوش آمدید.
      </p>

      <section class="app-card mt-10 p-5 sm:p-6">
        <div class="flex flex-wrap items-center justify-between gap-4">
          <h2 class="app-heading text-xl font-semibold">روتین‌های من</h2>
          <button
            v-if="!showCreateForm"
            type="button"
            class="app-btn app-btn--primary"
            @click="openCreateForm"
          >
            + روتین جدید
          </button>
        </div>

        <p v-if="errorMessage" role="alert" class="app-alert app-alert--error mt-4">
          {{ errorMessage }}
        </p>

        <p v-if="routineStore.routines.length === 0" class="app-muted mt-5 text-sm">
          هنوز هیچ روتینی نساخته‌اید
        </p>

        <ul v-else class="mt-5 grid gap-4 sm:grid-cols-2">
          <li v-for="routine in routineStore.routines" :key="routine.id" class="app-item p-4">
            <form v-if="editingId === routine.id" class="space-y-3" @submit.prevent="handleUpdate">
              <div>
                <label
                  :for="`routine-edit-title-${routine.id}`"
                  class="app-label mb-1 block text-sm font-medium"
                >
                  عنوان
                </label>
                <input
                  :id="`routine-edit-title-${routine.id}`"
                  v-model="editTitle"
                  type="text"
                  class="app-input"
                />
              </div>
              <div>
                <label
                  :for="`routine-edit-description-${routine.id}`"
                  class="app-label mb-1 block text-sm font-medium"
                >
                  توضیحات
                </label>
                <textarea
                  :id="`routine-edit-description-${routine.id}`"
                  v-model="editDescription"
                  rows="2"
                  class="app-input"
                ></textarea>
              </div>
              <div class="flex gap-2">
                <button type="submit" class="app-btn app-btn--primary app-btn--sm">ذخیره</button>
                <button
                  type="button"
                  class="app-btn app-btn--ghost app-btn--sm"
                  @click="cancelEdit"
                >
                  انصراف
                </button>
              </div>
            </form>

            <template v-else>
              <h3 class="app-heading font-semibold">{{ routine.title }}</h3>
              <p v-if="routine.description" class="app-muted mt-1 text-sm">
                {{ routine.description }}
              </p>
              <div class="mt-4 flex gap-2">
                <button
                  type="button"
                  class="app-btn app-btn--ghost app-btn--sm"
                  @click="startEdit(routine)"
                >
                  ویرایش
                </button>
                <button
                  type="button"
                  class="app-btn app-btn--danger app-btn--sm"
                  @click="handleDelete(routine.id)"
                >
                  حذف
                </button>
              </div>
            </template>
          </li>
        </ul>

        <form v-if="showCreateForm" class="app-item mt-5 space-y-4 p-4" @submit.prevent="handleCreate">
          <div>
            <label for="routine-title" class="app-label mb-1 block text-sm font-medium">
              عنوان
            </label>
            <input id="routine-title" v-model="newTitle" type="text" class="app-input" />
          </div>
          <div>
            <label for="routine-description" class="app-label mb-1 block text-sm font-medium">
              توضیحات
            </label>
            <textarea
              id="routine-description"
              v-model="newDescription"
              rows="2"
              class="app-input"
            ></textarea>
          </div>
          <button type="submit" class="app-btn app-btn--primary">ذخیره</button>
        </form>
      </section>

      <section v-if="templateStore.templates.length > 0" class="app-card mt-10 p-5 sm:p-6">
        <h2 class="app-heading text-xl font-semibold">قالب‌های آماده</h2>
        <p class="app-muted mt-1 text-sm">قالب‌هایی که مدیر برای شما منتشر کرده است.</p>

        <p v-if="templateNotice" role="status" class="app-alert app-alert--success mt-4">
          {{ templateNotice }}
        </p>

        <ul class="mt-5 grid gap-4 sm:grid-cols-2">
          <li
            v-for="template in templateStore.templates"
            :key="template.id"
            class="app-item p-4"
          >
            <div class="flex flex-wrap items-start justify-between gap-2">
              <h3 class="app-heading font-semibold">{{ template.title }}</h3>
              <span v-if="template.category" class="app-pill">
                {{ template.category }}
              </span>
            </div>
            <p v-if="template.description" class="app-muted mt-1 text-sm">
              {{ template.description }}
            </p>
            <div class="mt-3 flex flex-wrap items-center justify-between gap-2">
              <p v-if="template.duration_days" class="app-muted text-xs">
                {{ toPersianDigits(template.duration_days) }} روز
              </p>

              <span
                v-if="templateStore.isAdopted(template.id)"
                class="app-pill app-pill--success"
              >
                فعال شد
              </span>
              <button
                v-else
                type="button"
                class="app-btn app-btn--primary app-btn--sm"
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
        class="app-card mt-10 p-5 sm:p-6"
      >
        <h2 class="app-heading text-xl font-semibold">قالب‌های استفاده‌شده</h2>
        <p class="app-muted mt-1 text-sm">
          هر قالب استفاده‌شده یک روتین در «روتین‌های من» ساخته است.
        </p>

        <ul class="app-list mt-4 text-sm">
          <li
            v-for="adoption in templateStore.adoptions"
            :key="adoption.id"
            class="flex flex-wrap items-center justify-between gap-2"
          >
            <span class="app-heading font-medium">{{ adoption.template_title }}</span>
            <span class="app-muted text-xs">فعال‌شده در {{ formatDate(adoption.created_at) }}</span>
          </li>
        </ul>
      </section>

      <section class="mt-10">
        <h2 class="app-heading text-xl font-semibold">ابزارهای من</h2>
        <div class="mt-4 grid gap-4 sm:grid-cols-3">
          <RouterLink
            to="/checklist"
            class="app-card app-card--link p-5 focus:outline-none focus-visible:ring-2 focus-visible:ring-violet-500/60"
          >
            <h3 class="app-heading font-semibold">چک‌لیست</h3>
            <p class="app-muted mt-1 text-sm">کارهای روزانه را تیک بزن.</p>
          </RouterLink>
          <RouterLink
            to="/calendar"
            class="app-card app-card--link p-5 focus:outline-none focus-visible:ring-2 focus-visible:ring-violet-500/60"
          >
            <h3 class="app-heading font-semibold">تقویم</h3>
            <p class="app-muted mt-1 text-sm">رویدادهای ماه را ببین.</p>
          </RouterLink>
          <RouterLink
            to="/notes"
            class="app-card app-card--link p-5 focus:outline-none focus-visible:ring-2 focus-visible:ring-violet-500/60"
          >
            <h3 class="app-heading font-semibold">یادداشت‌ها</h3>
            <p class="app-muted mt-1 text-sm">ایده‌ها را ثبت کن.</p>
          </RouterLink>
        </div>
      </section>

      <MentorApplicationSection v-if="authStore.user?.role === 'user'" />

      <MentorSection v-if="authStore.user?.role === 'user'" />

      <section
        v-else-if="authStore.user?.role === 'mentor'"
        class="app-card mt-10 p-5 sm:p-6"
      >
        <h2 class="app-heading text-xl font-semibold">مربی/مشاور</h2>
        <p class="app-muted mt-2 text-sm">به میز کار مربی بروید.</p>
        <RouterLink to="/mentor" class="app-btn app-btn--primary mt-4">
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
import MentorApplicationSection from '@/components/MentorApplicationSection.vue';
import MentorSection from '@/components/MentorSection.vue';
import { appThemeStyle } from '@/shared/appTheme';
import { useTheme } from '@/shared/theme';
import { formatDate, toPersianDigits } from '@/shared/utils/format';
import { useAuthStore } from '@/stores/auth';
import { useRoutineStore, type Routine } from '@/stores/routine';
import { useTemplateStore } from '@/stores/templates';

const authStore = useAuthStore();
const routineStore = useRoutineStore();
const templateStore = useTemplateStore();

// Same palette as the admin panel, so the dashboard follows the shared day/night
// switch (F-042).
const { theme } = useTheme();
const themeStyle = computed(() => appThemeStyle(theme.value));

const showCreateForm = ref(false);
const newTitle = ref('');
const newDescription = ref('');
const editingId = ref<string | null>(null);
const editTitle = ref('');
const editDescription = ref('');
const errorMessage = ref('');
const templateNotice = ref('');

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

async function useTemplate(title: string, templateId: string): Promise<void> {
  templateNotice.value = '';
  errorMessage.value = '';

  try {
    await templateStore.adoptTemplate(templateId);
    templateNotice.value = `قالب «${title}» برای شما فعال شد.`;
    // The server created a routine from the template; show it straight away.
    await routineStore.fetchRoutines();
  } catch {
    errorMessage.value = 'فعال‌سازی قالب ناموفق بود.';
  }
}

onMounted(() => {
  void loadRoutines();
  void loadTemplates();
  void loadAdoptions();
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
  } catch {
    errorMessage.value = 'ذخیره روتین ناموفق بود.';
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
