<template>
  <div dir="rtl" class="app-shell relative min-h-screen lg:flex" :style="themeStyle">
    <!-- First child, so RTL places the 2/3 artwork on the right at desktop width.
         On mobile the banner is sticky (not relative) at its natural aspect ratio
         with z-[1] so it sits above the blurred backdrop and below the sheet. -->
    <div
      data-test="auth-artwork"
      class="sticky top-0 z-[1] w-full lg:h-screen lg:w-2/3 lg:overflow-hidden"
    >
      <img
        src="/login-bg.webp"
        alt=""
        class="block h-auto w-full lg:h-full lg:w-full lg:object-cover"
      />
      <div
        class="pointer-events-none absolute inset-0 bg-gradient-to-t from-slate-900/90 via-slate-900/20 to-transparent lg:from-slate-900/80 lg:via-slate-900/20"
      />
      <p
        class="pointer-events-none absolute inset-x-0 top-5 p-4 text-center text-sm font-medium text-white/95 [text-shadow:0_2px_10px_rgba(2,6,23,0.85)] lg:bottom-0 lg:top-auto lg:p-10 lg:text-right lg:text-base"
      >
        عادت‌های کوچک، تغییرات بزرگ
      </p>
    </div>

    <!-- Fixed blurred duplicate behind the mobile frosted-glass sheet. -->
    <div
      data-test="auth-blur"
      aria-hidden="true"
      class="pointer-events-none fixed inset-0 z-0 lg:hidden"
    >
      <img
        src="/login-bg.webp"
        alt=""
        class="h-full w-full scale-110 object-cover blur-xl opacity-45"
      />
    </div>

    <div
      data-test="auth-form-column"
      class="relative z-10 flex w-full flex-col justify-center lg:h-screen lg:w-1/3 lg:overflow-y-auto lg:p-6"
    >
      <div
        class="auth-panel relative auth-sheet mx-auto w-full max-w-md px-5 pb-8 pt-7 sm:px-7 lg:my-auto lg:p-8"
      >
        <header class="mb-7 text-center">
          <div class="flex justify-center">
            <BrandLogo size="lg" :show-wordmark="false" />
          </div>
          <p class="app-heading mt-3 text-3xl font-extrabold tracking-tight">روتین یار</p>
          <p class="app-muted mt-2 text-sm">همیار روزانه‌ی عادت‌ها و روتین‌ها</p>
        </header>

        <div v-if="title" class="mb-6 text-center">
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
import BrandLogo from '@/components/BrandLogo.vue';
import { appThemeStyle } from '@/shared/appTheme';
import { useTheme } from '@/shared/theme';

defineProps<{
  title?: string;
  subtitle?: string;
}>();

const { theme } = useTheme();
const themeStyle = computed(() => appThemeStyle(theme.value));
</script>
