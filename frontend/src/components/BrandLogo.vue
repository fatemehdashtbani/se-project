<template>
  <span class="inline-flex items-center gap-2.5 select-none">
    <span
      class="relative inline-flex items-center justify-center shrink-0 overflow-hidden"
      :class="[sizeClass, shadowClass]"
      aria-hidden="true"
    >
      <svg viewBox="0 0 64 64" fill="none" class="h-full w-full">
        <defs>
          <linearGradient :id="`ry-bg-${uid}`" x1="6" y1="4" x2="58" y2="60" gradientUnits="userSpaceOnUse">
            <stop offset="0%" :stop-color="variant === 'admin' ? '#2E1065' : '#312E81'" />
            <stop offset="52%" :stop-color="variant === 'admin' ? '#7C3AED' : '#2563EB'" />
            <stop offset="100%" :stop-color="variant === 'admin' ? '#DB2777' : '#0D9488'" />
          </linearGradient>
          <radialGradient
            :id="`ry-glow-${uid}`"
            cx="0"
            cy="0"
            r="1"
            gradientUnits="userSpaceOnUse"
            gradientTransform="translate(46 16) rotate(135) scale(34)"
          >
            <stop offset="0%" :stop-color="variant === 'admin' ? '#F0ABFC' : '#5EEAD4'" stop-opacity="0.45" />
            <stop offset="100%" :stop-color="variant === 'admin' ? '#F0ABFC' : '#5EEAD4'" stop-opacity="0" />
          </radialGradient>
          <linearGradient :id="`ry-sun-${uid}`" x1="42" y1="12" x2="52" y2="24" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stop-color="#FDE68A" />
            <stop offset="100%" stop-color="#F59E0B" />
          </linearGradient>
          <linearGradient :id="`ry-arc-${uid}`" x1="16" y1="16" x2="48" y2="50" gradientUnits="userSpaceOnUse">
            <stop offset="0%" :stop-color="variant === 'admin' ? '#F5D0FE' : '#A5F3FC'" />
            <stop offset="100%" stop-color="#FFFFFF" stop-opacity="0.72" />
          </linearGradient>
        </defs>

        <rect x="2" y="2" width="60" height="60" rx="16" :fill="`url(#ry-bg-${uid})`" />
        <rect x="2" y="2" width="60" height="60" rx="16" :fill="`url(#ry-glow-${uid})`" />
        <rect
          x="3"
          y="3"
          width="58"
          height="58"
          rx="15"
          stroke="#FFFFFF"
          stroke-opacity="0.22"
          stroke-width="1.5"
        />

        <!-- Daily rhythm orbit arc -->
        <path
          d="M46.5 31.5C46.5 40.0604 39.5604 47 31 47C22.4396 47 15.5 40.0604 15.5 31.5C15.5 22.9396 22.4396 16 31 16C34.25 16 37.27 17 39.76 18.72"
          :stroke="`url(#ry-arc-${uid})`"
          stroke-width="3.8"
          stroke-linecap="round"
        />

        <!-- Habit check path -->
        <path
          d="M24 31.8L29.2 37L43.5 22.5"
          stroke="#FFFFFF"
          stroke-width="4.5"
          stroke-linecap="round"
          stroke-linejoin="round"
        />

        <!-- Morning sun accent -->
        <circle cx="47.5" cy="16.5" r="4.2" :fill="`url(#ry-sun-${uid})`" />
        <circle cx="47.5" cy="16.5" r="6.4" stroke="#FDE68A" stroke-opacity="0.35" stroke-width="1.2" />
      </svg>
    </span>
    <span v-if="showWordmark" class="font-extrabold tracking-tight" :class="textClass">
      روتین یار
    </span>
  </span>
</template>

<script lang="ts">
let nextLogoId = 0;
</script>

<script setup lang="ts">
import { computed } from 'vue';

const uid = ++nextLogoId;

const props = withDefaults(
  defineProps<{
    size?: 'sm' | 'md' | 'lg';
    variant?: 'app' | 'admin';
    showWordmark?: boolean;
  }>(),
  {
    size: 'md',
    variant: 'app',
    showWordmark: true,
  },
);

const sizeClass = computed(() => {
  if (props.size === 'sm') return 'w-9 h-9 rounded-xl';
  if (props.size === 'lg') return 'w-14 h-14 rounded-2xl';
  return 'w-10 h-10 rounded-xl';
});

const shadowClass = computed(() =>
  props.variant === 'admin'
    ? 'shadow-[0_6px_18px_-4px_rgba(124,58,237,0.5)]'
    : 'shadow-[0_6px_18px_-4px_rgba(37,99,235,0.45)]',
);

const textClass = computed(() => {
  if (props.size === 'sm') return 'text-base';
  if (props.size === 'lg') return 'text-xl';
  return 'text-lg';
});
</script>
