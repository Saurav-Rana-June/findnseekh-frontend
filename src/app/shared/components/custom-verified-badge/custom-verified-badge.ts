import { ChangeDetectionStrategy, Component, input } from '@angular/core';

export type VerifiedBadgeSize = 'sm' | 'md' | 'lg';

/**
 * Filled "verified" seal shown next to a teacher's name.
 * Colour follows `currentColor` (defaults to `--color-primary`); size follows the icon tokens.
 */
@Component({
  selector: 'app-custom-verified-badge',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    class: 'cp-verified',
    '[attr.role]': 'label() ? "img" : null',
    '[attr.aria-hidden]': 'label() ? null : "true"',
    '[attr.data-size]': 'size()',
    '[attr.aria-label]': 'label() || null',
    '[attr.title]': 'label() || null',
  },
  template: `
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path
        class="cp-verified__seal"
        d="M12 1.6 14.6 3.5l3.2-.1 1 3 2.6 1.9-1 3.1 1 3.1-2.6 1.9-1 3-3.2-.1L12 22.4l-2.6-1.9-3.2.1-1-3-2.6-1.9 1-3.1-1-3.1 2.6-1.9 1-3 3.2.1Z"
      />
      <path
        class="cp-verified__tick"
        d="m8.4 12.2 2.5 2.5 4.8-5.1"
        fill="none"
        stroke-width="2.2"
        stroke-linecap="round"
        stroke-linejoin="round"
      />
    </svg>
  `,
  styles: `
    :host {
      --_size: var(--icon-size-md, 1.125rem);

      display: inline-flex;
      flex-shrink: 0;
      width: var(--cp-verified-size, var(--_size));
      height: var(--cp-verified-size, var(--_size));
      color: var(--cp-verified-color, var(--color-primary));
      line-height: 1;
    }

    :host([data-size='sm']) {
      --_size: var(--icon-size-sm, 0.875rem);
    }

    :host([data-size='lg']) {
      --_size: var(--icon-size-lg, 1.25rem);
    }

    svg {
      width: 100%;
      height: 100%;
    }

    .cp-verified__seal {
      fill: currentColor;
    }

    .cp-verified__tick {
      stroke: var(--cp-verified-tick-color, var(--color-white));
    }
  `,
})
export class CustomVerifiedBadge {
  readonly size = input<VerifiedBadgeSize>('md');
  /** Accessible name; pass '' when the badge is purely decorative. */
  readonly label = input<string>('Verified teacher');
}
