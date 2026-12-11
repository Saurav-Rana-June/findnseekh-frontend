import { ChangeDetectionStrategy, Component, computed, input, model, signal } from '@angular/core';
import { CustomPrimaryButton } from '../custom-primary-button/custom.primary.button';
import { CustomStatusPill } from '../custom-status-pill/custom.status.pill';
import { CustomTextField } from '../custom-textfield/custom.textfield';

/**
 * Tag editor for skills / subjects: removable chips, a text input (Enter or comma adds,
 * "a, b; c" adds several), an Add button and "Quick add" suggestions.
 * Two-way bind the list with `[(skills)]`; duplicates are ignored case-insensitively.
 */
@Component({
  selector: 'app-custom-skills-editor',
  imports: [CustomPrimaryButton, CustomStatusPill, CustomTextField],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    @if (skills().length > 0) {
      <ul class="cp-skills__chips" aria-label="Added skills">
        @for (skill of skills(); track skill) {
          <li>
            <app-custom-status-pill variant="soft" size="xl" [label]="skill" [removable]="true"
              [removeAriaLabel]="'Remove ' + skill" (removed)="remove(skill)" />
          </li>
        }
      </ul>
    } @else {
      <p class="cp-skills__empty">{{ emptyText() }}</p>
    }

    <div class="cp-skills__input-row">
      <app-custom-textfield class="cp-skills__input" [fieldId]="inputId()" type="text" leadingIcon="spark"
        [placeholder]="placeholder()" [value]="draft()" (valueChange)="draft.set($event)"
        (keydown)="onKeydown($event)" />
      <app-custom-primary-button variant="tonal" leadingIcon="plus" label="Add skill"
        [disabled]="!draft().trim()" (clicked)="addFromDraft()" />
    </div>

    @if (visibleSuggestions().length > 0) {
      <div class="cp-skills__suggest">
        <span class="cp-skills__suggest-label">Quick add:</span>
        @for (s of visibleSuggestions(); track s) {
          <app-custom-status-pill variant="neutral" size="xl" [interactive]="true" [label]="'+ ' + s"
            [ariaLabel]="'Add ' + s" (clicked)="add([s])" />
        }
        @if (hiddenCount() > 0 || showAll()) {
          <app-custom-primary-button variant="link" size="sm"
            [label]="showAll() ? 'Show less' : '+' + hiddenCount() + ' more'" (clicked)="showAll.set(!showAll())" />
        }
      </div>
    }
  `,
  styles: `
    :host {
      display: flex;
      flex-direction: column;
      gap: var(--space-lg);
    }

    .cp-skills__chips,
    .cp-skills__suggest {
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      gap: var(--space-xs);
    }

    .cp-skills__empty {
      font-size: var(--text-sm);
      color: var(--color-muted);
    }

    .cp-skills__input-row {
      display: flex;
      align-items: flex-start;
      gap: var(--space-xs);
    }

    .cp-skills__input {
      flex: 1;
      min-width: 0;
    }

    /* Match the field height so the button lines up with the input. */
    :host ::ng-deep .cp-skills__input-row app-custom-primary-button {
      --cp-btn-min-height: var(--field-min-height-md);
    }

    .cp-skills__suggest {
      padding-top: var(--space-md);
      border-top: 1px solid var(--color-border);
    }

    .cp-skills__suggest-label {
      margin-right: var(--space-2xs);
      font-size: var(--text-sm);
      color: var(--color-muted);
    }

    @media (max-width: 639px) {
      .cp-skills__input-row {
        flex-direction: column;
        align-items: stretch;
      }
    }
  `,
})
export class CustomSkillsEditor {
  readonly skills = model<readonly string[]>([]);
  readonly suggestions = input<readonly string[]>([]);
  readonly inputId = input<string>('skills-input');
  readonly placeholder = input<string>('Add a skill or subject (e.g. Mathematics, Guitar, Python)…');
  readonly emptyText = input<string>('No skills added yet. Type below or pick a quick suggestion.');
  /** How many suggestions show before "+N more". */
  readonly suggestionLimit = input<number>(6);

  protected readonly draft = signal('');
  protected readonly showAll = signal(false);

  private readonly unused = computed(() => {
    const have = new Set(this.skills().map((s) => s.toLowerCase()));
    return this.suggestions().filter((s) => !have.has(s.toLowerCase()));
  });

  protected readonly visibleSuggestions = computed(() =>
    this.showAll() ? this.unused() : this.unused().slice(0, this.suggestionLimit()),
  );

  protected readonly hiddenCount = computed(() =>
    Math.max(0, this.unused().length - this.suggestionLimit()),
  );

  /** Adds items, skipping blanks and case-insensitive duplicates. */
  add(items: readonly string[]): void {
    const current = [...this.skills()];
    const seen = new Set(current.map((s) => s.toLowerCase()));
    for (const raw of items) {
      const item = raw.trim();
      if (item && !seen.has(item.toLowerCase())) {
        seen.add(item.toLowerCase());
        current.push(item);
      }
    }
    if (current.length !== this.skills().length) {
      this.skills.set(current);
    }
  }

  remove(skill: string): void {
    this.skills.set(this.skills().filter((s) => s !== skill));
  }

  protected addFromDraft(): void {
    this.add(this.draft().split(/[,;\n|]+/));
    this.draft.set('');
  }

  protected onKeydown(event: KeyboardEvent): void {
    if (event.key === 'Enter' || event.key === ',') {
      event.preventDefault();
      this.addFromDraft();
    }
  }
}
