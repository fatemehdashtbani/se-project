<template>
  <section class="space-y-4">
    <div class="flex flex-wrap items-end justify-between gap-3">
      <div>
        <h2 class="text-xl font-extrabold text-violet-900">مدیریت کاربران</h2>
        <p class="mt-1 text-sm admin-muted">
          جستجو، بررسی جزئیات روتین‌ها، مدیریت اشتراک و اعمال محدودیت روی حساب‌های کاربران.
        </p>
      </div>
      <div class="flex flex-wrap items-center gap-2">
        <el-button plain @click="exportCsv" :disabled="adminStore.users.length === 0">
          <el-icon class="ml-1"><Download /></el-icon>
          خروجی CSV
        </el-button>
        <el-tag effect="plain" round class="tabular-nums">
          {{ toPersianDigits(adminStore.usersTotal) }} حساب
        </el-tag>
      </div>
    </div>

    <el-card class="admin-card" shadow="never">
      <div class="flex flex-wrap items-end gap-3">
        <el-input
          v-model="search"
          placeholder="جستجو با ایمیل، نام یا نام کاربری"
          clearable
          class="w-full sm:max-w-xs"
          @keyup.enter="applyFilters"
          @clear="applyFilters"
        >
          <template #prefix>
            <el-icon><Search /></el-icon>
          </template>
        </el-input>

        <el-select v-model="role" placeholder="نقش" clearable class="w-full sm:w-40" @change="applyFilters">
          <el-option label="کاربر" value="user" />
          <el-option label="منتور" value="mentor" />
          <el-option label="مدیر" value="admin" />
        </el-select>

        <el-select v-model="status" placeholder="وضعیت" clearable class="w-full sm:w-40" @change="applyFilters">
          <el-option label="فعال" value="active" />
          <el-option label="غیرفعال" value="disabled" />
          <el-option label="مسدود" value="banned" />
        </el-select>

        <el-button
          type="primary"
          class="w-full sm:w-auto"
          :loading="adminStore.isLoading"
          @click="applyFilters"
        >
          اعمال فیلتر
        </el-button>
      </div>
    </el-card>

    <el-alert
      v-if="errorMessage"
      :title="errorMessage"
      type="error"
      show-icon
      :closable="false"
    />

    <el-card class="admin-card" shadow="never">
      <div class="overflow-x-auto">
        <el-table
          v-loading="adminStore.isLoading"
          :data="adminStore.users"
          row-key="id"
          stripe
        >
          <el-table-column label="کاربر" min-width="210">
            <template #default="{ row }">
              <div class="min-w-0">
                <p class="truncate font-bold text-violet-900">{{ displayName(row) }}</p>
                <p dir="ltr" class="truncate text-left text-xs admin-muted">
                  {{ row.email }}
                </p>
              </div>
            </template>
          </el-table-column>

          <el-table-column label="نقش" width="95">
            <template #default="{ row }">
              <el-tag :type="roleTagType(row.role)" effect="light">
                {{ roleLabels[row.role as 'user' | 'mentor' | 'admin'] }}
              </el-tag>
            </template>
          </el-table-column>

          <el-table-column label="پلن" width="95">
            <template #default="{ row }">
              <el-tag :type="row.plan_code === 'pro' ? 'warning' : 'info'" effect="plain">
                {{ row.plan_code === 'pro' ? 'پرو' : 'رایگان' }}
              </el-tag>
            </template>
          </el-table-column>

          <el-table-column label="منتور فعال" min-width="130">
            <template #default="{ row }">
              <span class="text-xs">{{ row.active_mentor_name || '—' }}</span>
            </template>
          </el-table-column>

          <el-table-column label="روتین‌ها" width="85" align="center">
            <template #default="{ row }">
              <span class="tabular-nums">{{ toPersianDigits(row.routines_count) }}</span>
            </template>
          </el-table-column>

          <el-table-column label="وضعیت" width="105">
            <template #default="{ row }">
              <el-tag :type="statusTagType(row)" effect="plain">
                {{ statusLabel(row) }}
              </el-tag>
            </template>
          </el-table-column>

          <el-table-column label="تاریخ عضویت" width="130">
            <template #default="{ row }">{{ formatDate(row.created_at) }}</template>
          </el-table-column>

          <el-table-column label="عملیات" min-width="300">
            <template #default="{ row }">
              <div class="flex flex-wrap gap-1">
                <el-button size="small" type="primary" plain @click="openDetail(row)">
                  جزئیات
                </el-button>
                <el-button
                  v-if="row.role !== 'admin'"
                  size="small"
                  :type="row.is_banned ? 'success' : 'danger'"
                  plain
                  :disabled="busyId === row.id"
                  @click="toggleBan(row)"
                >
                  {{ row.is_banned ? 'رفع مسدودی' : 'مسدود کردن' }}
                </el-button>
                <el-button
                  v-if="row.role !== 'admin'"
                  size="small"
                  :type="row.is_active ? 'warning' : 'success'"
                  plain
                  :disabled="busyId === row.id"
                  @click="toggleActive(row)"
                >
                  {{ row.is_active ? 'غیرفعال کردن' : 'فعال کردن' }}
                </el-button>
                <el-button
                  size="small"
                  plain
                  :disabled="busyId === row.id || row.role === 'admin'"
                  @click="resetPassword(row)"
                >
                  ریست رمز
                </el-button>
              </div>
            </template>
          </el-table-column>

          <template #empty>
            <p class="admin-empty">کاربری با این فیلترها پیدا نشد.</p>
          </template>
        </el-table>
      </div>

      <div class="mt-4 flex justify-center">
        <el-pagination
          v-model:current-page="page"
          :page-size="pageSize"
          :total="adminStore.usersTotal"
          layout="prev, pager, next"
          background
          @current-change="load"
        />
      </div>
    </el-card>

    <!-- User detail drawer -->
    <el-drawer v-model="detailDrawer" title="جزئیات حساب کاربر" size="min(100vw, 480px)">
      <el-skeleton v-if="detailLoading" :rows="6" animated />
      <div v-else-if="detail" class="space-y-5">
        <div class="rounded-xl border border-violet-100 p-4 space-y-2 text-sm">
          <div class="flex items-center justify-between gap-2">
            <span class="font-bold text-violet-900">{{ displayName(detail.user) }}</span>
            <el-tag :type="roleTagType(detail.user.role)" effect="light">
              {{ roleLabels[detail.user.role as 'user' | 'mentor' | 'admin'] }}
            </el-tag>
          </div>
          <p dir="ltr" class="text-left text-xs admin-muted">{{ detail.user.email }}</p>
          <p v-if="detail.user.phone_number" class="text-xs admin-muted">
            شماره تماس: <span dir="ltr" class="font-mono">{{ detail.user.phone_number }}</span>
          </p>
          <p class="text-xs admin-muted">
            منطقه زمانی: <span dir="ltr" class="font-mono">{{ detail.user.timezone }}</span>
          </p>
          <p class="text-xs admin-muted">
            منتور فعال: <span class="font-medium">{{ detail.mentor?.name ?? 'ندارد' }}</span>
          </p>
        </div>

        <div class="rounded-xl border border-violet-100 p-4">
          <p class="mb-2 text-sm font-bold text-violet-900">تغییر پلن اشتراک</p>
          <div class="flex flex-wrap items-center gap-2">
            <el-select v-model="detailPlanCode" class="w-40">
              <el-option label="رایگان" value="free" />
              <el-option label="پرو" value="pro" />
            </el-select>
            <el-button
              type="primary"
              :loading="savingPlan"
              :disabled="detailPlanCode === detail.user.plan_code"
              @click="saveUserPlan"
            >
              ثبت پلن
            </el-button>
          </div>
        </div>

        <div>
          <p class="mb-2 text-sm font-bold text-violet-900 tabular-nums">
            روتین‌های فعال ({{ toPersianDigits(detail.routines.length) }})
          </p>
          <p v-if="detail.routines.length === 0" class="text-xs admin-muted">
            این کاربر هنوز روتینی ثبت نکرده است.
          </p>
          <ul v-else class="space-y-2">
            <li
              v-for="r in detail.routines"
              :key="r.id"
              class="rounded-xl border border-violet-100 p-3 text-sm"
            >
              <div class="flex items-center justify-between gap-2">
                <span class="font-semibold text-violet-900">{{ r.title }}</span>
                <el-tag :type="r.checked_in_today ? 'success' : 'info'" size="small">
                  {{ r.checked_in_today ? 'تیک امروز ثبت شده' : 'در انتظار امروز' }}
                </el-tag>
              </div>
              <p class="mt-1 text-xs admin-muted tabular-nums">
                زنجیره: {{ toPersianDigits(r.streak) }} روز · کل ثبت‌ها: {{ toPersianDigits(r.total_checkins) }}
              </p>
            </li>
          </ul>
        </div>
      </div>
    </el-drawer>
  </section>
</template>

<script setup lang="ts">
import { onMounted, ref } from 'vue';
import { ElMessage, ElMessageBox } from 'element-plus';
import { Download, Search } from '@element-plus/icons-vue';
import { formatDate, toPersianDigits } from '@/shared/utils/format';
import { roleLabels } from '@/shared/utils/paths';
import { useAdminStore, type AdminUser, type AdminUserDetail } from '@/stores/admin';

const adminStore = useAdminStore();
const search = ref('');
const role = ref('');
const status = ref('');
const page = ref(1);
const pageSize = 20;
const busyId = ref<string | null>(null);
const errorMessage = ref('');

const detailDrawer = ref(false);
const detailLoading = ref(false);
const detail = ref<AdminUserDetail | null>(null);
const detailPlanCode = ref<'free' | 'pro'>('free');
const savingPlan = ref(false);

const roleTagType = (value: AdminUser['role']) =>
  value === 'admin' ? 'danger' : value === 'mentor' ? 'success' : 'info';

function displayName(user: AdminUser): string {
  const parts = [user.first_name, user.last_name].filter(Boolean);
  if (parts.length > 0) {
    return parts.join(' ');
  }
  return user.username ?? user.email.split('@')[0];
}

function statusLabel(user: AdminUser): string {
  if (user.is_banned) {
    return 'مسدود';
  }
  return user.is_active ? 'فعال' : 'غیرفعال';
}

function statusTagType(user: AdminUser): 'danger' | 'success' | 'info' {
  if (user.is_banned) {
    return 'danger';
  }
  return user.is_active ? 'success' : 'info';
}

async function load(): Promise<void> {
  errorMessage.value = '';
  try {
    await adminStore.fetchUsers({
      search: search.value || undefined,
      role: role.value || undefined,
      status: status.value || undefined,
      limit: pageSize,
      offset: (page.value - 1) * pageSize,
    });
  } catch {
    errorMessage.value = 'بارگذاری فهرست کاربران ناموفق بود.';
  }
}

function applyFilters(): void {
  page.value = 1;
  void load();
}

async function openDetail(user: AdminUser): Promise<void> {
  detailDrawer.value = true;
  detailLoading.value = true;
  detail.value = null;
  try {
    const data = await adminStore.fetchUserDetail(user.id);
    detail.value = data;
    detailPlanCode.value = data.user.plan_code ?? 'free';
  } catch {
    ElMessage.error('بارگذاری جزئیات کاربر ناموفق بود.');
    detailDrawer.value = false;
  } finally {
    detailLoading.value = false;
  }
}

async function saveUserPlan(): Promise<void> {
  if (!detail.value) return;
  savingPlan.value = true;
  try {
    const updated = await adminStore.setUserPlan(detail.value.user.id, detailPlanCode.value);
    detail.value.user = updated;
    ElMessage.success('پلن کاربر با موفقیت تغییر کرد.');
    await load();
  } catch {
    ElMessage.error('تغییر پلن کاربر ناموفق بود.');
  } finally {
    savingPlan.value = false;
  }
}

function exportCsv(): void {
  const rows = [
    ['نام', 'ایمیل', 'نقش', 'پلن', 'تعداد روتین', 'وضعیت', 'تاریخ عضویت'],
    ...adminStore.users.map((u) => [
      displayName(u),
      u.email,
      roleLabels[u.role],
      u.plan_code === 'pro' ? 'پرو' : 'رایگان',
      String(u.routines_count),
      statusLabel(u),
      formatDate(u.created_at),
    ]),
  ];
  const csv = '\uFEFF' + rows.map((r) => r.map((v) => `"${String(v).replace(/"/g, '""')}"`).join(',')).join('\n');
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `routine-yar-users-${new Date().toISOString().slice(0, 10)}.csv`;
  a.click();
  URL.revokeObjectURL(url);
}

async function toggleBan(user: AdminUser): Promise<void> {
  const banning = !user.is_banned;
  try {
    await ElMessageBox.confirm(
      banning
        ? 'این حساب مسدود می‌شود و تمام نشست‌های فعال آن پایان می‌یابد. ادامه می‌دهید؟'
        : 'مسدودی این حساب برداشته می‌شود. ادامه می‌دهید؟',
      banning ? 'مسدود کردن حساب' : 'رفع مسدودی',
      { confirmButtonText: 'تایید', cancelButtonText: 'انصراف', type: 'warning' },
    );
  } catch {
    return;
  }

  busyId.value = user.id;
  try {
    await adminStore.setUserBanned(user.id, banning);
    ElMessage.success(banning ? 'حساب مسدود شد.' : 'مسدودی حساب برداشته شد.');
    await load();
  } catch {
    ElMessage.error('تغییر وضعیت مسدودی ناموفق بود.');
  } finally {
    busyId.value = null;
  }
}

async function toggleActive(user: AdminUser): Promise<void> {
  const activating = !user.is_active;
  busyId.value = user.id;
  try {
    await adminStore.setUserActive(user.id, activating);
    ElMessage.success(activating ? 'حساب فعال شد.' : 'حساب غیرفعال شد.');
    await load();
  } catch {
    ElMessage.error('تغییر وضعیت حساب ناموفق بود.');
  } finally {
    busyId.value = null;
  }
}

async function resetPassword(user: AdminUser): Promise<void> {
  try {
    await ElMessageBox.confirm(
      'رمز عبور این کاربر با یک رمز موقت جایگزین می‌شود و نشست‌های فعلی او پایان می‌یابد.',
      'ریست رمز عبور',
      { confirmButtonText: 'ریست کن', cancelButtonText: 'انصراف', type: 'warning' },
    );
  } catch {
    return;
  }

  busyId.value = user.id;
  try {
    const temporaryPassword = await adminStore.resetUserPassword(user.id);
    await ElMessageBox.alert(
      `رمز موقت: ${temporaryPassword} — این رمز فقط یک بار نمایش داده می‌شود؛ آن را به کاربر اطلاع دهید.`,
      'رمز عبور موقت',
      { confirmButtonText: 'متوجه شدم' },
    );
  } catch {
    ElMessage.error('ریست رمز عبور ناموفق بود.');
  } finally {
    busyId.value = null;
  }
}

onMounted(() => {
  void load();
});
</script>
