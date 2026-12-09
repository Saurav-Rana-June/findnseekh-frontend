import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';

/**
 * Read-only row of five stars, filled to the rounded rating, with an accessible label.
 * Stars use `--color-star`; empty stars use `--color-border-strong`.
 */
@Component({
  selector: 'app-custom-star-rating',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    role: 'img',
    '[attr.aria-label]': 'value() + " out of 5 stars"',
    '[attr.data-size]': 'size()',
  },
  template: `
    @for (star of stars; track star) {
      <svg class="cp-stars__star" [class.is-filled]="star <= filled()" viewBox="0 0 24 24" aria-hidden="true">
        <path d="m12 2 3.1 6.3 6.9 1-5 4.9 1.2 6.8L12 17.8 5.8 21l1.2-6.8-5-4.9 6.9-1Z" />
      </svg>
    }
  `,
  styles: `
    :host {
      --_size: var(--icon-size-sm);

      display: inline-flex;
      gap: var(--space-3xs);
    }

    :host([data-size='md']) {
      --_size: var(--icon-size-lg);
    }

    .cp-stars__star {
      width: var(--_size);
      height: var(--_size);
      fill: var(--color-border-strong);

      &.is-filled {
        fill: var(--color-star);
      }
    }
  `,
})
export class CustomStarRating {
  readonly value = input.required<number>();
  readonly size = input<'sm' | 'md'>('sm');

  protected readonly stars = [1, 2, 3, 4, 5] as const;
  protected readonly filled = computed(() => Math.min(5, Math.max(0, Math.round(this.value()))));
}
