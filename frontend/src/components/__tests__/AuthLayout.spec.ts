import { describe, expect, it } from 'vitest';
import { mount } from '@vue/test-utils';
import AuthLayout from '../AuthLayout.vue';

function mountLayout() {
  return mount(AuthLayout, {
    props: { title: 'ورود به حساب', subtitle: 'برای مدیریت روتین های خود وارد شوید' },
    slots: { default: '<form><button type="submit">ورود</button></form>' },
  });
}

describe('AuthLayout (F-042)', () => {
  it('paints the shell with the shared panel palette', () => {
    const wrapper = mountLayout();

    const shell = wrapper.get('div');
    expect(shell.classes()).toContain('app-shell');
    expect(shell.attributes('style')).toContain('--panel-bg');
    expect(shell.attributes('style')).toContain('--panel-accent');
  });

  it('stacks the banner above the form on phones and splits the page on laptops', () => {
    const wrapper = mountLayout();

    const artwork = wrapper.get('[data-test="auth-artwork"]');
    const formColumn = wrapper.get('[data-test="auth-form-column"]');

    expect(artwork.classes()).toEqual(expect.arrayContaining(['w-full']));
    expect(artwork.classes()).toEqual(expect.arrayContaining(['lg:w-2/3', 'lg:h-screen']));
    expect(formColumn.classes()).toEqual(expect.arrayContaining(['lg:w-1/3', 'lg:h-screen']));
    // The artwork comes first, so the right-to-left page puts it on the right.
    expect(wrapper.get('div').element.firstElementChild).toBe(artwork.element);
  });

  it('shows the whole artwork on phones and fills its column on laptops', () => {
    const wrapper = mountLayout();

    const artwork = wrapper.get('[data-test="auth-artwork"] img');

    expect(artwork.attributes('src')).toBe('/login-bg.webp');
    // Phones keep the picture's own ratio, so the top of the artwork is never cut.
    expect(artwork.classes()).toEqual(expect.arrayContaining(['h-auto', 'w-full']));
    expect(artwork.classes()).not.toContain('object-cover');
    expect(artwork.classes()).toEqual(expect.arrayContaining(['lg:h-full', 'lg:object-cover']));
  });

  it('pins the banner on phones so only the login sheet scrolls', () => {
    const wrapper = mountLayout();

    const artwork = wrapper.get('[data-test="auth-artwork"]');
    const formColumn = wrapper.get('[data-test="auth-form-column"]');

    // Sticky, not relative, so the artwork holds its place in the viewport.
    expect(artwork.classes()).toEqual(expect.arrayContaining(['sticky', 'top-0']));
    expect(artwork.classes()).not.toContain('relative');
    // The sheet rides above the pinned picture as it scrolls up.
    expect(formColumn.classes()).toContain('z-10');
  });

  it('docks one login sheet under the banner and keeps the card on top', () => {
    const wrapper = mountLayout();

    const card = wrapper.get('.auth-panel');

    expect(card.classes()).toContain('relative');
    expect(card.classes()).toContain('auth-sheet');
  });

  it('softens the artwork behind the phone sheet with a fixed blurred copy', () => {
    const wrapper = mountLayout();

    const blur = wrapper.get('[data-test="auth-blur"]');

    // It is pinned to the viewport and sits under the sheet (which is glass on
    // phones), above the shell but below the sharp sticky banner.
    expect(blur.classes()).toEqual(
      expect.arrayContaining(['fixed', 'inset-0', 'lg:hidden', 'pointer-events-none']),
    );
    expect(blur.attributes('aria-hidden')).toBe('true');
    expect(blur.get('img').classes()).toEqual(expect.arrayContaining(['object-cover', 'blur-xl']));
    expect(wrapper.get('[data-test="auth-artwork"]').classes()).toContain('z-[1]');
  });

  it('keeps the brand, the auth heading and the form on the card', () => {
    const wrapper = mountLayout();

    expect(wrapper.text()).toContain('روتین یار');
    expect(wrapper.text()).toContain('ورود به حساب');
    expect(wrapper.text()).toContain('عادت‌های کوچک، تغییرات بزرگ');
    expect(wrapper.get('.auth-panel').find('form').exists()).toBe(true);
  });

  it('renders no title block when the page supplies none', () => {
    const wrapper = mount(AuthLayout, { slots: { default: '<div />' } });

    expect(wrapper.find('h1').exists()).toBe(false);
    expect(wrapper.text()).toContain('عادت‌های کوچک، تغییرات بزرگ');
  });
});
