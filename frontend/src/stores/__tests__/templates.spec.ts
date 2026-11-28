import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { createPinia, setActivePinia } from 'pinia';
import { useTemplateStore, type RoutineTemplate, type TemplateAdoption } from '../templates';

const TEMPLATE: RoutineTemplate = {
  id: '44444444-4444-4444-8444-444444444444',
  title: 'برنامه ورزشی ۳۰ روزه',
  description: 'تمرین‌های خانگی',
  category: 'ورزش',
  duration_days: 30,
  is_published: true,
  created_at: '2026-11-27T09:00:00Z',
  updated_at: '2026-11-27T09:00:00Z',
};

const ADOPTION: TemplateAdoption = {
  id: '55555555-5555-4555-8555-555555555555',
  template_id: TEMPLATE.id,
  template_title: TEMPLATE.title,
  routine_id: '66666666-6666-4666-8666-666666666666',
  created_at: '2026-11-28T10:00:00Z',
};

let fetchMock: ReturnType<typeof vi.fn>;

function jsonResponse(status: number, body: unknown): Response {
  return {
    ok: status >= 200 && status < 300,
    status,
    json: async () => body,
  } as unknown as Response;
}

beforeEach(() => {
  setActivePinia(createPinia());
  fetchMock = vi.fn();
  vi.stubGlobal('fetch', fetchMock);
});

afterEach(() => {
  vi.unstubAllGlobals();
});

describe('useTemplateStore (F-039)', () => {
  it('fetchPublished() loads the published templates from the API', async () => {
    fetchMock.mockResolvedValueOnce(jsonResponse(200, { items: [TEMPLATE], total: 1 }));

    const store = useTemplateStore();
    await store.fetchPublished();

    expect(store.templates).toEqual([TEMPLATE]);
    expect(store.isLoading).toBe(false);
    expect(fetchMock).toHaveBeenCalledWith(
      '/api/v1/templates',
      expect.objectContaining({ method: 'GET', credentials: 'include' }),
    );
  });

  it('fetchPublished() keeps the list and clears isLoading when the request fails', async () => {
    const store = useTemplateStore();
    store.$patch({ templates: [TEMPLATE] });
    fetchMock.mockResolvedValueOnce(
      jsonResponse(500, { error: { code: 'HTTP_ERROR', message: 'Boom' } }),
    );

    await expect(store.fetchPublished()).rejects.toMatchObject({ status: 500 });

    expect(store.templates).toEqual([TEMPLATE]);
    expect(store.isLoading).toBe(false);
  });
});

describe('useTemplateStore adoptions (F-041)', () => {
  it('fetchAdoptions() loads the templates the user already used', async () => {
    fetchMock.mockResolvedValueOnce(
      jsonResponse(200, { items: [ADOPTION], total: 1 }),
    );

    const store = useTemplateStore();
    await store.fetchAdoptions();

    expect(store.adoptions).toEqual([ADOPTION]);
    expect(fetchMock).toHaveBeenCalledWith(
      '/api/v1/templates/adoptions',
      expect.objectContaining({ method: 'GET' }),
    );
  });

  it('adoptTemplate() posts to the template and keeps the adoption', async () => {
    const store = useTemplateStore();
    fetchMock
      .mockResolvedValueOnce(jsonResponse(200, ADOPTION))
      .mockResolvedValueOnce(jsonResponse(200, { items: [ADOPTION], total: 1 }));

    await store.adoptTemplate(TEMPLATE.id);

    expect(fetchMock).toHaveBeenNthCalledWith(
      1,
      `/api/v1/templates/${TEMPLATE.id}/use`,
      expect.objectContaining({ method: 'POST' }),
    );
    expect(store.adoptions).toEqual([ADOPTION]);
    expect(store.isLoading).toBe(false);
  });

  it('adoptTemplate() surfaces the error without touching the adoption list', async () => {
    const store = useTemplateStore();
    store.$patch({ adoptions: [] });
    fetchMock.mockResolvedValueOnce(
      jsonResponse(404, { error: { code: 'TEMPLATE_NOT_FOUND', message: 'gone' } }),
    );

    await expect(store.adoptTemplate(TEMPLATE.id)).rejects.toMatchObject({
      status: 404,
    });

    expect(store.adoptions).toEqual([]);
    expect(store.isLoading).toBe(false);
  });

  it('isAdopted() answers from the loaded adoptions', () => {
    const store = useTemplateStore();
    store.$patch({ adoptions: [ADOPTION] });

    expect(store.isAdopted(TEMPLATE.id)).toBe(true);
    expect(store.isAdopted('another-id')).toBe(false);
  });
});
