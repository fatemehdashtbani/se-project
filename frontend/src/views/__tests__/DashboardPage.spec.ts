import { beforeEach, describe, expect, it, vi } from 'vitest';
import {
  RouterLinkStub,
  flushPromises,
  mount,
  type DOMWrapper,
  type VueWrapper,
} from '@vue/test-utils';
import DashboardPage from '../DashboardPage.vue';
import BottomNav from '@/components/BottomNav.vue';
import type { UserRole } from '@/stores/auth';
import type { Routine } from '@/stores/routine';

const {
  authStore,
  routineStore,
  systemStore,
  mentorApplicationStore,
  templateStore,
  fetchRoutinesMock,
  checkInRoutineMock,
  uncheckInRoutineMock,
  fetchApplicationMock,
  fetchTemplatesMock,
  adoptTemplateMock,
  fetchAdoptionsMock,
  createRoutineMock,
  updateRoutineMock,
  deleteRoutineMock,
} = vi.hoisted(() => {
  return {
    fetchRoutinesMock: vi.fn(),
    checkInRoutineMock: vi.fn(),
    uncheckInRoutineMock: vi.fn(),
    fetchApplicationMock: vi.fn(),
    fetchTemplatesMock: vi.fn(),
    adoptTemplateMock: vi.fn(),
    fetchAdoptionsMock: vi.fn(),
    systemStore: {
      broadcasts: [] as { id: string; title: string; body: string; audience: string; created_at: string }[],
      visibleBroadcasts: [] as { id: string; title: string; body: string; audience: string; created_at: string }[],
      planOverview: null as null | {
        current_plan: { name: string; max_routines: number | null; mentor_access: boolean; description: string } | null;
        active_routines_count: number;
      },
      fetchBroadcasts: vi.fn(),
      fetchPlanOverview: vi.fn(),
      dismissBroadcast: vi.fn(),
    },
    templateStore: {
      templates: [] as {
        id: string;
        title: string;
        description: string | null;
        category: string | null;
        duration_days: number | null;
        is_published: boolean;
        created_at: string;
        updated_at: string;
      }[],
      adoptions: [] as {
        id: string;
        template_id: string | null;
        template_title: string;
        routine_id: string | null;
        created_at: string;
      }[],
      isLoading: false,
      fetchPublished: vi.fn(),
      fetchAdoptions: vi.fn(),
      adoptTemplate: vi.fn(),
      isAdopted: vi.fn(),
    },
    mentorApplicationStore: {
      application: null as {
        id: string;
        user_id: string;
        expertise: string;
        bio: string;
        documents: string | null;
        status: 'pending' | 'approved' | 'rejected';
        created_at: string;
        updated_at: string;
        reviewed_at: string | null;
      } | null,
      isLoading: false,
      fetchMine: vi.fn(),
    },
    createRoutineMock: vi.fn(),
    updateRoutineMock: vi.fn(),
    deleteRoutineMock: vi.fn(),
    authStore: {
      user: null as {
        id: string;
        email: string;
        role: UserRole;
        timezone: string;
        first_name: string | null;
        username: string | null;
      } | null,
      isLoading: false,
      login: vi.fn(),
      logout: vi.fn(),
      init: vi.fn(),
    },
    routineStore: {
      routines: [] as Routine[],
      isLoading: false,
      fetchRoutines: vi.fn(),
      createRoutine: vi.fn(),
      updateRoutine: vi.fn(),
      checkInRoutine: vi.fn(),
      uncheckInRoutine: vi.fn(),
      deleteRoutine: vi.fn(),
    },
  };
});

vi.mock('@/stores/auth', () => ({
  useAuthStore: () => authStore,
}));

vi.mock('@/stores/routine', () => ({
  useRoutineStore: () => routineStore,
}));

vi.mock('@/stores/system', () => ({
  useSystemStore: () => systemStore,
}));

vi.mock('@/stores/mentorApplication', () => ({
  useMentorApplicationStore: () => mentorApplicationStore,
}));

vi.mock('@/stores/templates', () => ({
  useTemplateStore: () => templateStore,
}));

const SIGNED_IN_USER = {
  id: '6f0f8f2e-8f6a-4d0e-9d3f-2b1c0a9e8d7c',
  email: 'user@example.com',
  role: 'user' as UserRole,
  timezone: 'UTC',
  first_name: 'سارا',
  username: 'sara_ahmadi',
};

const TEMPLATE = {
  id: '44444444-4444-4444-8444-444444444444',
  title: 'برنامه ورزشی ۳۰ روزه',
  description: 'تمرین‌های خانگی',
  category: 'ورزش',
  duration_days: 30,
  is_published: true,
  created_at: '2026-11-27T09:00:00Z',
  updated_at: '2026-11-27T09:00:00Z',
};

const ROUTINE: Routine = {
  id: '3f4a0d90-1b2c-4d3e-8f5a-6b7c8d9e0f1a',
  title: 'صبحانه',
  description: 'هر روز صبح ساعت ۷',
  is_active: true,
  created_at: '2026-11-24T06:00:00Z',
  updated_at: '2026-11-24T06:00:00Z',
};

function findButton(wrapper: VueWrapper, text: string): DOMWrapper<Element> {
  const button = wrapper.findAll('button').find((candidate) => candidate.text() === text);
  if (!button) {
    throw new Error(`Button with text "${text}" was not rendered`);
  }
  return button;
}

describe('DashboardPage (F-023, F-026, F-005)', () => {
  beforeEach(() => {
    fetchRoutinesMock.mockReset().mockResolvedValue(undefined);
    checkInRoutineMock.mockReset().mockResolvedValue(ROUTINE);
    uncheckInRoutineMock.mockReset().mockResolvedValue(ROUTINE);
    createRoutineMock.mockReset().mockResolvedValue(undefined);
    updateRoutineMock.mockReset().mockResolvedValue(undefined);
    deleteRoutineMock.mockReset().mockResolvedValue(undefined);
    routineStore.fetchRoutines = fetchRoutinesMock;
    routineStore.createRoutine = createRoutineMock;
    routineStore.updateRoutine = updateRoutineMock;
    routineStore.checkInRoutine = checkInRoutineMock;
    routineStore.uncheckInRoutine = uncheckInRoutineMock;
    routineStore.deleteRoutine = deleteRoutineMock;
    systemStore.visibleBroadcasts = [];
    systemStore.planOverview = null;
    systemStore.fetchBroadcasts.mockReset().mockResolvedValue(undefined);
    systemStore.fetchPlanOverview.mockReset().mockResolvedValue(undefined);
    systemStore.dismissBroadcast.mockReset();
    fetchApplicationMock.mockReset().mockResolvedValue(undefined);
    mentorApplicationStore.fetchMine = fetchApplicationMock;
    mentorApplicationStore.application = null;
    fetchTemplatesMock.mockReset().mockResolvedValue(undefined);
    adoptTemplateMock.mockReset().mockResolvedValue(undefined);
    fetchAdoptionsMock.mockReset().mockResolvedValue(undefined);
    templateStore.fetchPublished = fetchTemplatesMock;
    templateStore.fetchAdoptions = fetchAdoptionsMock;
    templateStore.adoptTemplate = adoptTemplateMock;
    templateStore.templates = [];
    templateStore.adoptions = [];
    templateStore.isAdopted
      .mockReset()
      .mockImplementation((id: string) =>
        templateStore.adoptions.some((adoption) => adoption.template_id === id),
      );
    routineStore.routines = [];
    authStore.user = { ...SIGNED_IN_USER };
    authStore.isLoading = false;
  });

  function mountPage() {
    return mount(DashboardPage, {
      global: { stubs: { RouterLink: RouterLinkStub, MentorSection: { template: '<div />' } } },
    });
  }

  it('renders the app name and the dashboard heading', () => {
    const wrapper = mountPage();

    expect(wrapper.text()).toContain('روتین یار');
    expect(wrapper.text()).toContain('داشبورد');
  });

  it('greets the user by first name', () => {
    const wrapper = mountPage();

    expect(wrapper.text()).toContain(
      'کاربر سارا به روتین یار خوش آمدید.',
    );
    expect(wrapper.text()).not.toContain('به\u200cزودی');
  });

  it('falls back to the username, then to «کاربر»', () => {
    authStore.user = { ...SIGNED_IN_USER, first_name: null };
    expect(mountPage().text()).toContain('کاربر sara_ahmadi به روتین یار خوش آمدید');

    authStore.user = { ...SIGNED_IN_USER, first_name: null, username: null };
    expect(mountPage().text()).toContain('کاربر کاربر به روتین یار خوش آمدید');
  });

  it('keeps the header free of profile and logout controls', () => {
    const wrapper = mountPage();

    const header = wrapper.get('header');

    expect(header.text()).toContain('روتین یار');
    expect(header.findAll('button')).toHaveLength(0);
    expect(header.findAllComponents(RouterLinkStub)).toHaveLength(0);
    expect(wrapper.find('button[aria-label="خروج از حساب"]').exists()).toBe(false);
    expect(wrapper.find('[aria-label="پروفایل"]').exists()).toBe(false);
  });

  it('uses a dark background for the shell and top bar', () => {
    const wrapper = mountPage();

    expect(wrapper.get('div').classes()).toContain('bg-slate-900');
    expect(wrapper.get('header').classes()).toContain('bg-slate-900');
  });

  it('links the mentor collaboration button to the application page', () => {
    const wrapper = mountPage();

    const link = wrapper
      .findAllComponents(RouterLinkStub)
      .find((candidate) => candidate.text() === 'درخواست همکاری به عنوان مربی');

    expect(link).toBeDefined();
    expect(link?.props('to')).toBe('/become-a-mentor');
    expect(fetchApplicationMock).toHaveBeenCalledTimes(1);
  });

  it('shows the pending state of a submitted mentor request', () => {
    mentorApplicationStore.application = {
      id: 'application-id',
      user_id: 'user-id',
      expertise: 'برنامه‌ریزی درسی',
      bio: 'سابقه مشاوره',
      documents: null,
      status: 'pending',
      created_at: '2026-11-26T08:00:00Z',
      updated_at: '2026-11-26T08:00:00Z',
      reviewed_at: null,
    };
    const wrapper = mountPage();

    expect(wrapper.text()).toContain('درخواست شما در انتظار تایید مدیر است.');
  });

  it('renders the shared bottom navigation', () => {
    const wrapper = mountPage();

    expect(wrapper.findComponent(BottomNav).exists()).toBe(true);
  });

  it('fetches routines when mounted', () => {
    mountPage();

    expect(fetchRoutinesMock).toHaveBeenCalledTimes(1);
  });

  it('fetches the published templates when mounted', () => {
    mountPage();

    expect(fetchTemplatesMock).toHaveBeenCalledTimes(1);
  });

  it('shows the administrator-published template on the dashboard home', () => {
    templateStore.templates = [
      {
        id: '44444444-4444-4444-8444-444444444444',
        title: 'برنامه ورزشی ۳۰ روزه',
        description: 'تمرین‌های خانگی',
        category: 'ورزش',
        duration_days: 30,
        is_published: true,
        created_at: '2026-11-27T09:00:00Z',
        updated_at: '2026-11-27T09:00:00Z',
      },
    ];
    const wrapper = mountPage();

    expect(wrapper.text()).toContain('قالب‌های آماده');
    expect(wrapper.text()).toContain('برنامه ورزشی ۳۰ روزه');
    expect(wrapper.text()).toContain('تمرین‌های خانگی');
    expect(wrapper.text()).toContain('ورزش');
    expect(wrapper.text()).toContain('۳۰ روز');
  });

  it('hides the template section when nothing is published', () => {
    const wrapper = mountPage();

    expect(wrapper.text()).not.toContain('قالب‌های آماده');
  });

  it('puts the use button inside the template card', () => {
    templateStore.templates = [TEMPLATE];
    const wrapper = mountPage();

    const card = wrapper.get('section ul li');
    expect(card.text()).toContain(TEMPLATE.title);
    expect(findButton(wrapper, 'استفاده از این قالب').exists()).toBe(true);
  });

  it('activates the template for the user and confirms it on screen', async () => {
    templateStore.templates = [TEMPLATE];
    const wrapper = mountPage();

    await findButton(wrapper, 'استفاده از این قالب').trigger('click');
    await flushPromises();

    expect(adoptTemplateMock).toHaveBeenCalledWith(TEMPLATE.id);
    expect(wrapper.text()).toContain(`قالب «${TEMPLATE.title}» برای شما فعال شد.`);
    expect(fetchRoutinesMock).toHaveBeenCalledTimes(2);
  });

  it('reports a failed activation without claiming success', async () => {
    templateStore.templates = [TEMPLATE];
    adoptTemplateMock.mockRejectedValue(new Error('boom'));
    const wrapper = mountPage();

    await findButton(wrapper, 'استفاده از این قالب').trigger('click');
    await flushPromises();

    expect(wrapper.text()).toContain('فعال‌سازی قالب ناموفق بود.');
    expect(wrapper.text()).not.toContain('برای شما فعال شد');
  });

  it('lists the templates the user already activated', () => {
    templateStore.templates = [TEMPLATE];
    templateStore.adoptions = [
      {
        id: 'adoption-id',
        template_id: TEMPLATE.id,
        template_title: TEMPLATE.title,
        routine_id: 'routine-id',
        created_at: '2026-11-28T10:00:00Z',
      },
    ];
    const wrapper = mountPage();

    expect(wrapper.text()).toContain('قالب‌های استفاده‌شده');
    const used = wrapper.get('[data-test="used-templates"]');
    expect(used.text()).toContain(TEMPLATE.title);
  });

  it('marks an already activated template instead of offering the button again', () => {
    templateStore.templates = [TEMPLATE];
    templateStore.adoptions = [
      {
        id: 'adoption-id',
        template_id: TEMPLATE.id,
        template_title: TEMPLATE.title,
        routine_id: 'routine-id',
        created_at: '2026-11-28T10:00:00Z',
      },
    ];
    const wrapper = mountPage();

    expect(wrapper.findAll('button').some((b) => b.text() === 'استفاده از این قالب')).toBe(
      false,
    );
    expect(wrapper.text()).toContain('فعال شد');
  });

  it('shows the My Routines heading and the Persian empty state', () => {
    const wrapper = mountPage();

    expect(wrapper.text()).toContain('روتین‌های من');
    expect(wrapper.text()).toContain('هنوز هیچ روتینی نساخته\u200cاید');
    expect(wrapper.text()).not.toContain(ROUTINE.title);
  });

  it('renders each routine with its title, description, and edit/delete controls', async () => {
    routineStore.routines = [ROUTINE, { ...ROUTINE, id: 'second-id', title: 'ورزش', description: null }];
    const wrapper = mountPage();

    expect(wrapper.text()).toContain('صبحانه');
    expect(wrapper.text()).toContain('هر روز صبح ساعت ۷');
    expect(wrapper.text()).toContain('ورزش');
    expect(wrapper.findAll('button').filter((button) => button.text() === 'ویرایش')).toHaveLength(2);
    expect(wrapper.findAll('button').filter((button) => button.text() === 'حذف')).toHaveLength(2);

    await findButton(wrapper, 'حذف').trigger('click');

    expect(deleteRoutineMock).toHaveBeenCalledWith(ROUTINE.id);
  });

  it('edits a routine in place and saves the changes', async () => {
    routineStore.routines = [ROUTINE];
    const wrapper = mountPage();

    await findButton(wrapper, 'ویرایش').trigger('click');

    const titleInput = wrapper.get(`input#routine-edit-title-${ROUTINE.id}`);
    const descriptionInput = wrapper.get(`textarea#routine-edit-description-${ROUTINE.id}`);
    expect((titleInput.element as HTMLInputElement).value).toBe('صبحانه');
    expect((descriptionInput.element as HTMLTextAreaElement).value).toBe('هر روز صبح ساعت ۷');

    await titleInput.setValue('صبحانه سالم');
    await descriptionInput.setValue('');
    await wrapper.get('li form').trigger('submit');
    await flushPromises();

    expect(updateRoutineMock).toHaveBeenCalledWith(ROUTINE.id, 'صبحانه سالم', null);
    expect(wrapper.find(`input#routine-edit-title-${ROUTINE.id}`).exists()).toBe(false);
  });

  it('cancels an edit without saving', async () => {
    routineStore.routines = [ROUTINE];
    const wrapper = mountPage();

    await findButton(wrapper, 'ویرایش').trigger('click');
    await findButton(wrapper, 'انصراف').trigger('click');

    expect(updateRoutineMock).not.toHaveBeenCalled();
    expect(wrapper.find(`input#routine-edit-title-${ROUTINE.id}`).exists()).toBe(false);
    expect(wrapper.text()).toContain('صبحانه');
  });

  it('does not save an edit with a blank title', async () => {
    routineStore.routines = [ROUTINE];
    const wrapper = mountPage();

    await findButton(wrapper, 'ویرایش').trigger('click');
    await wrapper.get(`input#routine-edit-title-${ROUTINE.id}`).setValue('   ');
    await wrapper.get('li form').trigger('submit');
    await flushPromises();

    expect(updateRoutineMock).not.toHaveBeenCalled();
    expect(wrapper.text()).toContain('عنوان روتین الزامی است.');
  });

  it('still renders the dashboard when the template request fails', async () => {
    fetchTemplatesMock.mockRejectedValue(new Error('offline'));
    const wrapper = mountPage();

    expect(wrapper.text()).toContain('داشبورد');
    expect(wrapper.text()).not.toContain('قالب‌های آماده');
  });

  it('opens an inline form and saves a new routine', async () => {
    const wrapper = mountPage();

    expect(wrapper.find('input#routine-title').exists()).toBe(false);

    await findButton(wrapper, '+ روتین جدید').trigger('click');

    const titleInput = wrapper.get('input#routine-title');
    const descriptionInput = wrapper.get('textarea#routine-description');
    expect(wrapper.get('label[for="routine-title"]').text()).toBe('عنوان');

    await titleInput.setValue('خواب');
    await descriptionInput.setValue('هر شب ساعت ۱۱');
    await wrapper.get('form').trigger('submit');
    await flushPromises();

    expect(createRoutineMock).toHaveBeenCalledWith('خواب', 'هر شب ساعت ۱۱');
    expect(wrapper.find('input#routine-title').exists()).toBe(false);
  });

  it('does not submit a blank title', async () => {
    const wrapper = mountPage();
    await findButton(wrapper, '+ روتین جدید').trigger('click');

    await wrapper.get('form').trigger('submit');
    await flushPromises();

    expect(createRoutineMock).not.toHaveBeenCalled();
    expect(wrapper.text()).toContain('عنوان روتین الزامی است.');
  });

  it('toggles today check-in for a routine', async () => {
    routineStore.routines = [{ ...ROUTINE, checked_in_today: false, streak: 2, total_checkins: 5 }];
    const wrapper = mountPage();

    await findButton(wrapper, 'تیک امروز').trigger('click');
    await flushPromises();

    expect(checkInRoutineMock).toHaveBeenCalledWith(ROUTINE.id);
  });

  it('renders dismissible system broadcasts when present', async () => {
    systemStore.visibleBroadcasts = [
      {
        id: 'b-1',
        title: 'به‌روزرسانی جدید',
        body: 'امکان ثبت تیک روزانه اضافه شد.',
        audience: 'all',
        created_at: '2026-12-01T10:00:00Z',
      },
    ];
    const wrapper = mountPage();

    expect(wrapper.get('[data-test="system-broadcasts"]').text()).toContain('به‌روزرسانی جدید');
    await wrapper.get('[data-test="system-broadcasts"] button').trigger('click');
    expect(systemStore.dismissBroadcast).toHaveBeenCalledWith('b-1');
  });
});
