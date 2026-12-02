<template>
  <div dir="rtl" class="app-shell flex min-h-screen flex-col lg:flex-row" :style="themeStyle">
    <!-- Right-hand side at laptop width: the artwork takes two thirds of the
         page and all of its height. On phones the same picture is pinned to the
         viewport as the page background, so it still fills the screen
         vertically. -->
    <div
      data-test="auth-artwork"
      class="pointer-events-none fixed inset-0 h-full w-full lg:relative lg:inset-auto lg:h-screen lg:w-2/3 lg:shrink-0"
    >
      <img
        src="/login-bg.webp"
        alt=""
        class="h-full w-full object-cover object-center"
      />
      <div
        class="absolute inset-0 bg-gradient-to-t from-slate-950/60 via-transparent to-slate-950/25 lg:bg-gradient-to-l lg:from-slate-950/50 lg:via-transparent lg:to-transparent"
        aria-hidden="true"
      />
      <p
        class="absolute inset-x-0 top-6 px-4 text-center text-sm font-medium text-white/90 [text-shadow:0_2px_10px_rgba(2,6,23,0.85)] lg:bottom-6 lg:top-auto"
      >
        عادت‌های کوچک، تغییرات بزرگ
      </p>
    </div>

    <!-- Left-hand side: one third of the page, holding the login card. The
         artwork's own edge continues behind the card as a soft blur, so the
         picture appears to run under the panel instead of stopping abruptly. -->
    <div
      data-test="auth-form-column"
      class="relative z-10 flex min-h-screen flex-col items-center justify-end px-4 pb-8 pt-[38vh] lg:h-screen lg:w-1/3 lg:flex-none lg:justify-center lg:overflow-y-auto lg:px-5 lg:py-8"
    >
      <div
        data-test="auth-backdrop"
        class="pointer-events-none absolute inset-x-0 bottom-0 h-[64%] overflow-hidden lg:inset-0 lg:h-full"
        aria-hidden="true"
      >
        <img
          src="/login-bg.webp"
          alt=""
          class="h-full w-full scale-110 object-cover object-left blur-2xl"
        />
        <div
          class="absolute inset-0 bg-gradient-to-b from-slate-950/35 via-slate-950/45 to-slate-950/80 lg:from-slate-950/55 lg:via-slate-950/45 lg:to-slate-950/75"
        />
      </div>

      <div class="auth-panel app-card--glass relative w-full max-w-md px-5 py-8 sm:px-7 lg:py-6">
        <header class="mb-8 text-center lg:mb-6">
          <p class="app-heading text-3xl font-extrabold tracking-tight">روتین یار</p>
          <p class="app-muted mt-2 text-sm">همیار روزانه‌ی عادت‌ها و روتین‌ها</p>
        </header>

        <div v-if="title" class="mb-6 text-center lg:mb-5">
          <h1 class="app-heading text-2xl font-bold">{{ title }}</h1>
          <p v-if="subtitle" class="app-muted mt-2 text-sm">{{ subtitle }}</p>
        </div>

        <slot />
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue';
import { appThemeStyle } from '@/shared/appTheme';
import { useTheme } from '@/shared/theme';

defineProps<{
  title?: string;
  subtitle?: string;
}>();

const { theme } = useTheme();
const themeStyle = computed(() => appThemeStyle(theme.value));
</script>
