import { describe, expect, it, vi } from 'vitest';
import { mount } from '@vue/test-utils';
import ElementPlus from 'element-plus';
import AdminLayout from '../AdminLayout.vue';
import AdminSidebar from '../AdminSidebar.vue';

const { authStore } = vi.hoisted(() => ({
  authStore: {
    user: {
      id: 'admin-id',
      email: 'admin@example.com',
      role: 'admin' as const,
      timezone: 'UTC',
      username: 'admin',
      first_name: 'مدیر',
      last_name: 'سامانه',
      phone_number: null,
    },
    isLoading: false,
    logout: vi.fn(),
  },
}));

vi.mock('@/stores/auth', () => ({
  useAuthStore: () => authStore,
}));

vi.mock('vue-router', () => ({
  useRouter: () => ({ push: vi.fn() }),
  useRoute: () => ({ path: '/admin', meta: { title: 'داشبورد' } }),
}));

function mountLayout() {
  return mount(AdminLayout, {
    global: {
      plugins: [ElementPlus],
      stubs: { RouterView: true },
    },
  });
}

describe('AdminLayout (F-030, F-037)', () => {
  it('renders the sidebar beside the routed admin content', () => {
    const wrapper = mountLayout();

    expect(wrapper.findComponent(AdminSidebar).exists()).toBe(true);
    expect(wrapper.get('main').classes()).toContain('min-w-0');
    expect(wrapper.get('div').attributes('dir')).toBe('rtl');
    expect(wrapper.get('div').classes()).toContain('admin-shell');
    expect(wrapper.get('div').attributes('style')).toContain('--admin-surface');
    expect(wrapper.get('div').attributes('style')).toContain('--admin-bg');
    expect(wrapper.text()).toContain('پنل مدیریت');
    expect(wrapper.text()).toContain('داشبورد');
  });

  it('does not render the bottom navigation or the overlapping left return button', () => {
    const wrapper = mountLayout();

    expect(wrapper.find('nav').exists()).toBe(false);
    expect(wrapper.get('header').text()).not.toContain('بازگشت به اپ');
    expect(wrapper.get('header').classes()).toContain('pe-16');
  });

  it('toggles the mobile and tablet drawer from the header button', async () => {
    const wrapper = mountLayout();

    const toggleBtn = wrapper.get('button[aria-label="باز کردن منو"]');
    expect(toggleBtn.attributes('aria-expanded')).toBe('false');

    await toggleBtn.trigger('click');
    expect(toggleBtn.attributes('aria-expanded')).toBe('true');

    await wrapper.get('button[aria-label="بستن منو"]').trigger('click');
    expect(toggleBtn.attributes('aria-expanded')).toBe('false');
  });
});
