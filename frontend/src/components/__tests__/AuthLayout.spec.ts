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

  it('splits the page into a two-thirds artwork side and a one-third form side', () => {
    const wrapper = mountLayout();

    const artwork = wrapper.get('[data-test="auth-artwork"]');
    const formColumn = wrapper.get('[data-test="auth-form-column"]');

    expect(artwork.classes()).toEqual(expect.arrayContaining(['lg:w-2/3', 'lg:h-screen']));
    expect(formColumn.classes()).toEqual(expect.arrayContaining(['lg:w-1/3']));
    // The artwork comes first, so the right-to-left page puts it on the right.
    expect(wrapper.get('div').element.firstElementChild).toBe(artwork.element);
  });

  it('shows the artwork at full page height on phones as well as laptops', () => {
    const wrapper = mountLayout();

    const artwork = wrapper.get('[data-test="auth-artwork"] img');

    expect(artwork.attributes('src')).toBe('/login-bg.webp');
    expect(artwork.classes()).toEqual(expect.arrayContaining(['h-full', 'w-full']));
    expect(artwork.classes()).toContain('object-cover');
    // Pinned to the viewport on phones, a full-height column at laptop width.
    expect(wrapper.get('[data-test="auth-artwork"]').classes()).toContain('fixed');
    expect(wrapper.get('[data-test="auth-artwork"]').classes()).toContain('inset-0');
  });

  it('keeps a blurred copy of the artwork behind the login card', () => {
    const wrapper = mountLayout();

    const backdrop = wrapper.get('[data-test="auth-backdrop"]');

    expect(backdrop.attributes('aria-hidden')).toBe('true');
    expect(backdrop.findAll('img')).toHaveLength(1);

    const blurred = backdrop.get('img');
    expect(blurred.attributes('src')).toBe('/login-bg.webp');
    expect(blurred.classes()).toContain('blur-2xl');
    expect(blurred.classes()).toContain('object-cover');
    // Phones: only behind the lower part where the card sits; laptops: the
    // whole form column.
    expect(backdrop.classes()).toEqual(
      expect.arrayContaining(['bottom-0', 'h-[64%]', 'lg:inset-0', 'lg:h-full']),
    );

    // The card is drawn above the blur.
    const card = wrapper.get('.auth-panel');
    expect(card.classes()).toContain('relative');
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
