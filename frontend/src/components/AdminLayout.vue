<template>
  <div dir="rtl" class="admin-shell flex min-h-screen" :style="themeStyle">
    <div
      v-if="isSidebarOpen"
      class="fixed inset-0 z-30 bg-slate-950/70 backdrop-blur-sm lg:hidden"
      aria-hidden="true"
      @click="isSidebarOpen = false"
    />

    <AdminSidebar :open="isSidebarOpen" @close="isSidebarOpen = false" />

    <div class="flex min-w-0 flex-1 flex-col">
      <header
        class="admin-header sticky top-0 z-20 flex flex-wrap items-center justify-between gap-3 border-b border-violet-100 bg-white/90 py-3 ps-4 pe-16 backdrop-blur sm:ps-6 sm:pe-20"
      >
        <div class="flex min-w-0 items-center gap-3">
          <button
            type="button"
            aria-label="باز کردن منو"
            :aria-expanded="isSidebarOpen"
            class="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-violet-200 bg-violet-500/10 text-violet-800 transition-colors hover:bg-violet-500/20 focus:outline-none focus:ring-2 focus:ring-violet-500/60 lg:hidden"
            @click="isSidebarOpen = !isSidebarOpen"
          >
            <svg
              xmlns="http://www.w3.org/2000/svg"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              stroke-width="2"
              class="h-5 w-5"
              aria-hidden="true"
            >
              <path stroke-linecap="round" stroke-linejoin="round" d="M3.75 6.75h16.5M3.75 12h16.5m-16.5 5.25h16.5" />
            </svg>
          </button>

          <div class="min-w-0">
            <p class="text-xs font-medium text-violet-500">پنل مدیریت روتین یار</p>
            <h1 class="truncate text-lg font-extrabold text-violet-900">
              {{ pageTitle }}
            </h1>
          </div>
        </div>

        <el-tag effect="light" round class="shrink-0">{{ adminName }}</el-tag>
      </header>

      <main class="min-w-0 flex-1 p-4 sm:p-6">
        <RouterView />
      </main>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue';
import { useRoute } from 'vue-router';
import AdminSidebar from '@/components/AdminSidebar.vue';
import { adminThemeStyle } from '@/shared/adminTheme';
import { useTheme } from '@/shared/theme';
import { useAuthStore } from '@/stores/auth';

const route = useRoute();
const authStore = useAuthStore();
const { theme } = useTheme();
const isSidebarOpen = ref(false);

// The panel's purple surfaces are tokens, so the global switch repaints every
// section instead of only the sidebar (F-040).
const themeStyle = computed(() => adminThemeStyle(theme.value));

const pageTitle = computed(() => (route.meta.title as string | undefined) ?? 'داشبورد');

const adminName = computed(() => {
  const user = authStore.user;
  if (!user) {
    return 'مدیر سامانه';
  }
  const parts = [user.first_name, user.last_name].filter(Boolean);
  return parts.length > 0 ? parts.join(' ') : (user.username ?? 'مدیر سامانه');
});
</script>
