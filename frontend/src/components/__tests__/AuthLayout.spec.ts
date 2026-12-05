import { describe, expect, it } from 'vitest';
import { mount } from '@vue/test-utils';
import AuthLayout from '../AuthLayout.vue';

function mountLayout() {
  return mount(AuthLayout, {
    props: { title: 'ورود به حساب', subtitle: 'برای مدیریت روتین های خود وارد شوید' },
    slots: { default: '<form><button type="submit">ورود</button></form>' },
  });
}

function classesOf(element: Element): string[] {
  return element.className.split(/\s+/).filter(Boolean);
}

function layoutParts(wrapper: ReturnType<typeof mountLayout>) {
  const shell = wrapper.element as HTMLElement;
  const artwork = shell.children[0] as HTMLElement;
  const formColumn = shell.children[1] as HTMLElement;
  const card = formColumn.children[0] as HTMLElement;
  return { shell, artwork, formColumn, card };
}

describe('AuthLayout', () => {
  it('paints the shell with the rebrand slate palette and RTL direction', () => {
    const { shell } = layoutParts(mountLayout());

    expect(shell.getAttribute('dir')).toBe('rtl');
    expect(classesOf(shell)).toEqual(
      expect.arrayContaining(['min-h-screen', 'bg-slate-900', 'text-slate-100']),
    );
    // Two columns on laptops, a single stacked column on phones.
    expect(classesOf(shell)).toEqual(expect.arrayContaining(['lg:grid', 'lg:grid-cols-2']));
    expect(classesOf(shell)).not.toContain('app-shell');
  });

  it('puts the artwork first so RTL renders it on the right at desktop width', () => {
    const { shell, artwork, formColumn } = layoutParts(mountLayout());

    expect(shell.children).toHaveLength(2);
    expect(artwork.querySelector('img')?.getAttribute('src')).toBe('/login-bg.webp');
    expect(formColumn.querySelector('form')).not.toBeNull();
  });

  it('pins the artwork on phones so only the login sheet scrolls', () => {
    const { artwork } = layoutParts(mountLayout());

    // Fixed to the viewport on phones, a normal column on laptops.
    expect(classesOf(artwork)).toEqual(
      expect.arrayContaining(['fixed', 'inset-x-0', 'top-0', 'pointer-events-none']),
    );
    expect(classesOf(artwork)).toContain('lg:relative');
  });

  it('keeps the whole picture visible on phones and fills its column on laptops', () => {
    const { artwork } = layoutParts(mountLayout());
    const picture = artwork.querySelector('img') as HTMLImageElement;

    expect(picture.getAttribute('src')).toBe('/login-bg.webp');
    expect(picture.getAttribute('alt')).toBe('');
    // Phones keep the picture's own ratio, so the top of the artwork is never cut.
    expect(classesOf(picture)).toEqual(expect.arrayContaining(['block', 'w-full']));
    expect(classesOf(picture)).not.toContain('object-cover');
    expect(classesOf(picture)).toEqual(
      expect.arrayContaining(['lg:absolute', 'lg:inset-0', 'lg:h-full', 'lg:object-cover']),
    );
  });

  it('rises the login sheet above the pinned banner', () => {
    const { formColumn } = layoutParts(mountLayout());

    expect(classesOf(formColumn)).toEqual(
      expect.arrayContaining(['relative', 'z-10', 'min-h-screen', 'items-end']),
    );
    // Centered vertically only from laptop width up.
    expect(classesOf(formColumn)).toContain('lg:items-center');
  });

  it('renders the login card as a glass sheet on phones and borderless on laptops', () => {
    const { card } = layoutParts(mountLayout());

    expect(classesOf(card)).toEqual(
      expect.arrayContaining([
        'bg-slate-900/95',
        'backdrop-blur',
        'rounded-3xl',
        'border-slate-700/60',
      ]),
    );
    expect(classesOf(card)).toEqual(
      expect.arrayContaining(['lg:bg-transparent', 'lg:border-0', 'lg:shadow-none']),
    );
    expect(card.querySelector('form')).not.toBeNull();
  });

  it('keeps the brand, the auth heading and the form on the card', () => {
    const wrapper = mountLayout();

    expect(wrapper.text()).toContain('روتین یار');
    expect(wrapper.text()).toContain('همیار روزانه‌ی عادت‌ها و روتین‌ها');
    expect(wrapper.text()).toContain('عادت‌های کوچک، تغییرات بزرگ');
    expect(wrapper.text()).toContain('ورود به حساب');
    expect(wrapper.text()).toContain('برای مدیریت روتین های خود وارد شوید');
    expect(wrapper.findAll('form')).toHaveLength(1);
  });

  it('renders no title block when the page supplies none', () => {
    const wrapper = mount(AuthLayout, { slots: { default: '<div />' } });

    expect(wrapper.find('h1').exists()).toBe(false);
    expect(wrapper.text()).toContain('روتین یار');
    expect(wrapper.text()).toContain('عادت‌های کوچک، تغییرات بزرگ');
  });
});
