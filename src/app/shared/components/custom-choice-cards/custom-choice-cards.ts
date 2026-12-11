import { ChangeDetectionStrategy, Component, input, model } from '@angular/core';

export interface ChoiceCardOption<T extends string = string> {
  readonly value: T;
  readonly label: string;
  readonly hint?: string;
}

/**
 * Radio group rendered as selectable cards (title, hint, radio dot).
 * Used for "how do you teach / learn" and level pickers. Two-way bind `[(value)]`.
 * Arrow keys move the selection, like a native radio group.
 */
@Component({
  selector: 'app-custom-choice-cards',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { '[style.--cp-choice-cols]': 'columns()' },
  template: `
    <div class="cp-choice" role="radiogroup" [attr.aria-labelledby]="labelledBy() || null"
      [attr.aria-label]="labelledBy() ? null : ariaLabel()">
      @for (opt of options(); track opt.value; let i = $index) {
        <button
          type="button"
          role="radio"
          class="cp-choice__card"
          [class.is-active]="value() === opt.value"
          [attr.aria-checked]="value() === opt.value"
          [attr.tabindex]="value() === opt.value || (!hasValue() && i === 0) ? 0 : -1"
          (click)="value.set(opt.value)"
          (keydown)="onKeydown($event, i)"
        >
          <span class="cp-choice__top">
            <span class="cp-choice__title">{{ opt.label }}</span>
            <span class="cp-choice__radio" aria-hidden="true"></span>
          </span>
          @if (opt.hint) {
            <span class="cp-choice__hint">{{ opt.hint }}</span>
          }
        </button>
      }
    </div>
  `,
  styles: `
    :host {
      display: block;
    }

    .cp-choice {
      display: grid;
      grid-template-columns: repeat(var(--cp-choice-cols, 3), minmax(0, 1fr));
      gap: var(--space-md);
    }

    .cp-choice__card {
      display: flex;
      flex-direction: column;
      gap: var(--space-2xs);
      padding: var(--space-md);
      border: 1px solid var(--color-border-strong);
      border-radius: var(--radius-md);
      background: var(--color-white);
      color: var(--color-text);
      font: inherit;
      text-align: left;
      cursor: pointer;
      transition:
        border-color var(--dur-fast) var(--ease),
        background-color var(--dur-fast) var(--ease);

      &.is-active {
        border-color: var(--color-primary);
        background: var(--color-primary-50);
      }
    }

    @media (hover: hover) and (pointer: fine) {
      .cp-choice__card:hover:not(.is-active) {
        border-color: var(--color-primary);
      }
    }

    .cp-choice__top {
      display: flex;
      align-items: flex-start;
      justify-content: space-between;
      gap: var(--space-sm);
    }

    .cp-choice__title {
      font-family: var(--font-display);
      font-size: var(--text-lg);
      font-weight: 600;
    }

    .cp-choice__radio {
      flex-shrink: 0;
      width: 1.125rem;
      height: 1.125rem;
      margin-top: var(--space-3xs);
      border: 1.5px solid var(--color-border-strong);
      border-radius: 50%;
      background: var(--color-white);
      transition:
        border-color var(--dur-fast) var(--ease),
        box-shadow var(--dur-fast) var(--ease);

      .is-active & {
        border-color: var(--color-primary);
        box-shadow: inset 0 0 0 0.25rem var(--color-white);
        background: var(--color-primary);
      }
    }

    .cp-choice__hint {
      font-size: var(--text-sm);
      line-height: var(--leading-normal);
      color: var(--color-muted);
    }

    @media (max-width: 760px) {
      .cp-choice {
        grid-template-columns: minmax(0, 1fr);
        gap: var(--space-sm);
      }
    }
  `,
})
export class CustomChoiceCards<T extends string = string> {
  readonly options = input.required<readonly ChoiceCardOption<T>[]>();
  readonly value = model.required<T>();
  /** Id of the visible group label; falls back to `ariaLabel`. */
  readonly labelledBy = input<string>('');
  readonly ariaLabel = input<string>('');
  readonly columns = input<number>(3);

  protected hasValue(): boolean {
    return this.options().some((o) => o.value === this.value());
  }

  protected onKeydown(event: KeyboardEvent, index: number): void {
    const step = event.key === 'ArrowRight' || event.key === 'ArrowDown' ? 1
      : event.key === 'ArrowLeft' || event.key === 'ArrowUp' ? -1 : 0;
    if (!step) return;
    event.preventDefault();
    const opts = this.options();
    const next = (index + step + opts.length) % opts.length;
    this.value.set(opts[next].value);
    const group = (event.currentTarget as HTMLElement).parentElement;
    (group?.children[next] as HTMLElement | undefined)?.focus();
  }
}
