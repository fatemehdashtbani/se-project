<template>
  <section class="space-y-4">
    <div class="flex flex-wrap items-end justify-between gap-3">
      <div>
        <h2 class="text-xl font-extrabold text-violet-900">پلن‌ها و اشتراک‌ها</h2>
        <p class="mt-1 text-sm admin-muted">
          تعریف سهمیه روتین، دسترسی منتور و تعرفه ماهانه پلن‌های سامانه.
        </p>
      </div>
      <el-button :loading="adminStore.isLoading" @click="load">
        <el-icon class="ml-1"><Refresh /></el-icon>
        به‌روزرسانی
      </el-button>
    </div>

    <el-alert
      v-if="errorMessage"
      :title="errorMessage"
      type="error"
      show-icon
      :closable="false"
    />

    <div class="grid gap-4 md:grid-cols-2">
      <el-card
        v-for="plan in adminStore.plans"
        :key="plan.id"
        class="admin-card"
        shadow="never"
      >
        <template #header>
          <div class="flex items-center justify-between gap-2">
            <div class="flex items-center gap-2">
              <span class="font-extrabold text-violet-900">{{ plan.name }}</span>
              <el-tag :type="plan.code === 'pro' ? 'warning' : 'info'" size="small" effect="plain">
                {{ plan.code === 'pro' ? 'Pro' : 'Free' }}
              </el-tag>
            </div>
            <el-tag :type="plan.is_active ? 'success' : 'info'" effect="light">
              {{ plan.is_active ? 'فعال' : 'غیرفعال' }}
            </el-tag>
          </div>
        </template>

        <div class="space-y-4">
          <p class="text-sm admin-muted">{{ plan.description }}</p>

          <div class="flex items-baseline gap-2">
            <span class="text-3xl font-extrabold text-violet-900 tabular-nums">
              {{
                plan.price_monthly_toman === 0
                  ? 'رایگان'
                  : toPersianDigits(plan.price_monthly_toman.toLocaleString('en-US'))
              }}
            </span>
            <span v-if="plan.price_monthly_toman > 0" class="text-xs admin-muted">
              تومان / ماهانه
            </span>
          </div>

          <ul class="space-y-2 text-sm border-t border-violet-100 pt-3">
            <li class="flex items-center justify-between gap-2">
              <span class="admin-muted">سقف روتین‌های فعال</span>
              <span class="font-bold text-violet-900 tabular-nums">
                {{
                  plan.max_routines === null
                    ? 'نامحدود'
                    : `${toPersianDigits(plan.max_routines)} روتین`
                }}
              </span>
            </li>
            <li class="flex items-center justify-between gap-2">
              <span class="admin-muted">دسترسی به منتور اختصاصی</span>
              <el-tag :type="plan.mentor_access ? 'success' : 'danger'" size="small" effect="plain">
                {{ plan.mentor_access ? 'مجاز' : 'غیرفعال' }}
              </el-tag>
            </li>
            <li class="flex items-center justify-between gap-2">
              <span class="admin-muted">تعداد مشترکان فعلی</span>
              <span class="font-bold text-violet-900 tabular-nums">
                {{ toPersianDigits(plan.subscribers_count) }} کاربر
              </span>
            </li>
          </ul>

          <div class="pt-2">
            <el-button type="primary" plain class="w-full" @click="openEdit(plan)">
              ویرایش تنظیمات پلن
            </el-button>
          </div>
        </div>
      </el-card>
    </div>

    <el-dialog v-model="dialogOpen" title="ویرایش پلن اشتراک" width="min(92vw, 480px)">
      <el-form label-position="top">
        <el-form-item label="نام نمایشی پلن" required>
          <el-input v-model="form.name" maxlength="100" />
        </el-form-item>
        <el-form-item label="توضیحات" required>
          <el-input v-model="form.description" type="textarea" :rows="3" maxlength="400" />
        </el-form-item>
        <el-form-item label="تعرفه ماهانه (تومان)">
          <el-input-number
            v-model="form.price_monthly_toman"
            :min="0"
            :max="100000000"
            :step="10000"
            class="w-full"
          />
        </el-form-item>
        <el-form-item label="روتین‌های فعال نامحدود">
          <el-switch v-model="form.unlimited" />
        </el-form-item>
        <el-form-item v-if="!form.unlimited" label="حداکثر تعداد روتین فعال">
          <el-input-number v-model="form.max_routines" :min="1" :max="1000" class="w-full" />
        </el-form-item>
        <el-form-item label="امکان انتخاب و گفتگو با منتور">
          <el-switch v-model="form.mentor_access" />
        </el-form-item>
        <el-form-item label="پلن فعال برای کاربران">
          <el-switch v-model="form.is_active" />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="dialogOpen = false">انصراف</el-button>
        <el-button
          type="primary"
          :loading="saving"
          :disabled="!form.name.trim() || !form.description.trim()"
          @click="savePlan"
        >
          ذخیره تغییرات
        </el-button>
      </template>
    </el-dialog>
  </section>
</template>

<script setup lang="ts">
import { onMounted, reactive, ref } from 'vue';
import { ElMessage } from 'element-plus';
import { Refresh } from '@element-plus/icons-vue';
import { toPersianDigits } from '@/shared/utils/format';
import { useAdminStore, type SubscriptionPlan } from '@/stores/admin';

const adminStore = useAdminStore();
const errorMessage = ref('');
const dialogOpen = ref(false);
const editingId = ref<string | null>(null);
const saving = ref(false);

const form = reactive({
  name: '',
  description: '',
  price_monthly_toman: 0,
  unlimited: false,
  max_routines: 5,
  mentor_access: true,
  is_active: true,
});

async function load(): Promise<void> {
  errorMessage.value = '';
  try {
    await adminStore.fetchPlans();
  } catch {
    errorMessage.value = 'بارگذاری فهرست پلن‌ها ناموفق بود.';
  }
}

function openEdit(plan: SubscriptionPlan): void {
  editingId.value = plan.id;
  form.name = plan.name;
  form.description = plan.description;
  form.price_monthly_toman = plan.price_monthly_toman;
  form.unlimited = plan.max_routines === null;
  form.max_routines = plan.max_routines ?? 5;
  form.mentor_access = plan.mentor_access;
  form.is_active = plan.is_active;
  dialogOpen.value = true;
}

async function savePlan(): Promise<void> {
  if (!editingId.value) return;
  saving.value = true;
  try {
    await adminStore.updatePlan(editingId.value, {
      name: form.name.trim(),
      description: form.description.trim(),
      price_monthly_toman: form.price_monthly_toman,
      max_routines: form.unlimited ? null : form.max_routines,
      mentor_access: form.mentor_access,
      is_active: form.is_active,
    });
    ElMessage.success('تنظیمات پلن ذخیره شد.');
    dialogOpen.value = false;
    await load();
  } catch {
    ElMessage.error('ذخیره تغییرات پلن ناموفق بود.');
  } finally {
    saving.value = false;
  }
}

onMounted(() => {
  void load();
});
</script>
