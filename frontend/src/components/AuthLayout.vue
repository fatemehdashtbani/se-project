<template>
  <div
    dir="rtl"
    class="auth-shell app-shell flex min-h-screen flex-col lg:h-screen lg:flex-row lg:overflow-hidden"
    :style="themeStyle"
  >
    <!-- A full-width banner on phones that shows the whole artwork (its own
         aspect ratio, never cropped) and stays pinned while the login sheet
         scrolls over it; on laptops the right two thirds of the page, filled
         at full height. -->
    <div
      data-test="auth-artwork"
      class="sticky top-0 z-[1] w-full shrink-0 overflow-hidden lg:h-screen lg:w-2/3"
    >
      <img
        src="/login-bg.webp"
        alt=""
        class="block h-auto w-full lg:h-full lg:w-full lg:object-cover lg:object-center"
      />
      <p
        class="absolute inset-x-0 bottom-5 hidden px-4 text-center text-sm font-medium text-white/95 [text-shadow:0_2px_10px_rgba(2,6,23,0.85)] lg:block"
      >
        عادت‌های کوچک، تغییرات بزرگ
      </p>

      <!-- Phones only: a soft blur over the bottom of the artwork so its lower
           edge dissolves instead of ending in a hard cut, while the sharp
           banner stays pinned above the scrolling sheet. -->
      <div
        data-test="auth-fade"
        aria-hidden="true"
        class="pointer-events-none absolute inset-x-0 bottom-0 h-2/5 lg:hidden"
        style="backdrop-filter: blur(10px); -webkit-backdrop-filter: blur(10px); mask-image: linear-gradient(to top, #000 0%, transparent 100%); -webkit-mask-image: linear-gradient(to top, #000 0%, transparent 100%)"
      ></div>
    </div>

    <!-- Phones only: a fixed, blurred copy of the artwork fills the page behind
         the glass login sheet, so the area under the card is a soft focus of
         the same picture while the sharp banner stays pinned above it. -->
    <div
      data-test="auth-blur"
      aria-hidden="true"
      class="pointer-events-none fixed inset-0 z-0 overflow-hidden lg:hidden"
    >
      <img
        src="/login-bg.webp"
        alt=""
        class="h-full w-full scale-110 object-cover blur-xl"
      />
      <div class="absolute inset-0 bg-slate-950/35"></div>
    </div>

    <!-- Docked under the banner on phones; the left third of the page on
         laptops, where the login sheet becomes an inset card. -->
    <div
      data-test="auth-form-column"
      class="relative z-10 flex w-full flex-1 flex-col lg:h-screen lg:w-1/3 lg:flex-none lg:overflow-y-auto lg:p-3"
    >
      <div
        class="auth-panel auth-sheet relative mx-auto flex w-full max-w-md flex-1 flex-col px-5 pb-5 pt-6 sm:px-7 lg:m-auto lg:min-h-[calc(100vh-1.5rem)] lg:max-w-none lg:flex-none lg:justify-center lg:px-8 lg:py-8"
      >
        <header class="mb-6 text-center">
          <p class="app-heading text-2xl font-extrabold tracking-tight">روتین یار</p>
          <p class="app-muted mt-1.5 text-xs">همیار روزانه‌ی عادت‌ها و روتین‌ها</p>
        </header>

        <div v-if="title" class="mb-5 text-center">
          <h1 class="app-heading text-xl font-bold lg:text-2xl">{{ title }}</h1>
          <p v-if="subtitle" class="app-muted mt-1 text-xs lg:mt-2 lg:text-sm">{{ subtitle }}</p>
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
