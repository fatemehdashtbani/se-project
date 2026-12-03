<template>
  <aside
    dir="rtl"
    :class="[
      'admin-sidebar fixed inset-y-0 right-0 z-40 flex h-screen w-64 max-w-[calc(100vw-4.5rem)] shrink-0 flex-col overflow-y-auto p-3 transition-transform duration-200 ease-out lg:sticky lg:top-0 lg:max-w-none lg:translate-x-0',
      open ? 'translate-x-0' : 'pointer-events-none translate-x-full lg:pointer-events-auto',
    ]"
    aria-label="منوی پنل مدیریت"
  >
    <div class="flex items-center justify-between gap-2 px-2 py-4">
      <div class="flex min-w-0 items-center gap-3">
        <BrandLogo size="md" variant="admin" :show-wordmark="false" />
        <div class="min-w-0">
          <p class="truncate text-lg font-extrabold text-white">روتین یار</p>
          <p class="text-xs text-violet-200">پنل مدیریت</p>
        </div>
      </div>

      <button
        type="button"
        aria-label="بستن منو"
        class="rounded-lg p-1.5 text-violet-100 transition-colors hover:bg-white/15 hover:text-white focus:outline-none focus:ring-2 focus:ring-white/60 lg:hidden"
        @click="emit('close')"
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
          <path stroke-linecap="round" stroke-linejoin="round" d="M6 18 18 6M6 6l12 12" />
        </svg>
      </button>
    </div>

    <el-menu :default-active="activePath" router class="border-0" @select="emit('close')">
      <el-menu-item v-for="item in managementItems" :key="item.to" :index="item.to">
        <el-icon><component :is="item.icon" /></el-icon>
        <span>{{ item.label }}</span>
      </el-menu-item>
    </el-menu>

    <p class="px-3 pt-5 pb-1 text-xs font-bold text-violet-300">عمومی</p>

    <el-menu router class="border-0" @select="emit('close')">
      <el-menu-item v-for="item in appItems" :key="item.to" :index="item.to">
        <el-icon><component :is="item.icon" /></el-icon>
        <span>{{ item.label }}</span>
      </el-menu-item>
    </el-menu>

    <div class="mt-auto flex items-center gap-3 rounded-xl bg-white/10 p-3">
      <el-avatar :size="36" class="shrink-0 bg-white/20 text-white">
        {{ adminInitial }}
      </el-avatar>
      <div class="min-w-0 flex-1">
        <p class="truncate text-sm font-bold text-white">{{ adminName }}</p>
        <p class="text-xs font-medium text-violet-200">{{ currentRoleLabel }}</p>
      </div>
      <button
        type="button"
        aria-label="خروج"
        class="rounded-lg p-2 text-violet-100 transition-colors hover:bg-white/15 hover:text-white focus:outline-none focus:ring-2 focus:ring-white/60"
        @click="handleLogout"
      >
        <el-icon :size="18"><SwitchButton /></el-icon>
      </button>
    </div>
  </aside>
</template>

<script setup lang="ts">
import { computed } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import {
  Collection,
  DataLine,
  House,
  Setting,
  SwitchButton,
  Tickets,
  User,
  UserFilled,
} from '@element-plus/icons-vue';
import BrandLogo from '@/components/BrandLogo.vue';
import { roleLabels } from '@/shared/utils/paths';
import { useAuthStore } from '@/stores/auth';

withDefaults(
  defineProps<{
    open?: boolean;
  }>(),
  {
    open: false,
  },
);

const emit = defineEmits<{
  close: [];
}>();

const managementItems = [
  { to: '/admin', label: 'داشبورد', icon: DataLine },
  { to: '/admin/users', label: 'کاربران', icon: User },
  { to: '/admin/mentors', label: 'منتورها و منتورشیپ', icon: UserFilled },
  { to: '/admin/content', label: 'محتوا و روتین‌ها', icon: Collection },
  { to: '/admin/plans', label: 'پلن‌ها و اشتراک‌ها', icon: Tickets },
  { to: '/admin/system', label: 'سیستم و لاگ‌ها', icon: Setting },
];

const appItems = [
  { to: '/dashboard', label: 'بازگشت به روتین‌ها', icon: House },
  { to: '/profile', label: 'پروفایل', icon: User },
];

const authStore = useAuthStore();
const route = useRoute();
const router = useRouter();

const activePath = computed(() => route.path);

const adminName = computed(() => {
  const user = authStore.user;
  if (!user) {
    return 'مدیر';
  }
  const parts = [user.first_name, user.last_name].filter(Boolean);
  return parts.length > 0 ? parts.join(' ') : (user.username ?? 'مدیر');
});

const adminInitial = computed(() => adminName.value.trim().charAt(0) || 'م');

const currentRoleLabel = computed(() =>
  authStore.user ? roleLabels[authStore.user.role] : 'میهمان',
);

async function handleLogout(): Promise<void> {
  emit('close');
  try {
    await authStore.logout();
  } catch {
    // Local state is cleared by the store even when revoke fails.
  } finally {
    await router.push('/login');
  }
}
</script>
