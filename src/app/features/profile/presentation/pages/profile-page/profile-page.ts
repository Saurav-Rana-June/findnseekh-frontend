import { isPlatformBrowser } from '@angular/common';
import {
  ChangeDetectionStrategy,
  Component,
  computed,
  effect,
  ElementRef,
  inject,
  PLATFORM_ID,
  signal,
  viewChild,
} from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { APP_ROUTE_PATHS } from '../../../../../core/constants/app.constants';
import { CustomAvatarComponent } from '../../../../../shared/components/custom-avatar/custom-avatar';
import {
  BreadcrumbItem,
  CustomBreadcrumb,
} from '../../../../../shared/components/custom-breadcrumb/custom-breadcrumb';
import {
  ChoiceCardOption,
  CustomChoiceCards,
} from '../../../../../shared/components/custom-choice-cards/custom-choice-cards';
import { CustomCloseOutlinedButton } from '../../../../../shared/components/custom-close-outlined-button/custom.close.outlined.button';
import { CustomImageCropperModalComponent } from '../../../../../shared/components/custom-image-cropper-modal/custom-image-cropper-modal';
import { CustomNotice } from '../../../../../shared/components/custom-notice/custom-notice';
import { CustomInlineAlert } from '../../../../../shared/components/custom-inline-alert/custom-inline-alert';
import { CustomPrimaryButton } from '../../../../../shared/components/custom-primary-button/custom.primary.button';
import { CustomSkillsEditor } from '../../../../../shared/components/custom-skills-editor/custom-skills-editor';
import { CustomStatusPill } from '../../../../../shared/components/custom-status-pill/custom.status.pill';
import { CustomTextField } from '../../../../../shared/components/custom-textfield/custom.textfield';
import { TeacherLocationCoordinatesComponent } from '../../../../../shared/components/teacher-location-coordinates/teacher-location-coordinates';
import {
  latitudeValidators,
  longitudeValidators,
  optionalHttpUrlValidator,
  parseCoordinateInput,
} from '../../../../../shared/validators/teacher-location.validators';
import {
  LearningLevel,
  StudentProfileUpdatePayload,
  TeacherProfile,
  TeacherGender,
  TeacherProfileUpdatePayload,
  TeachingMode,
} from '../../../../auth/domain/entities/auth.entity';
import { AuthStore } from '../../../../auth/presentation/state/auth.store';

interface ProfileSection {
  readonly id: string;
  readonly label: string;
  readonly done: boolean;
}

const TEACHING_MODES: readonly ChoiceCardOption<TeachingMode>[] = [
  { value: 'both', label: 'Both modes', hint: 'Offer both online and local in-person lessons' },
  { value: 'online', label: 'Online only', hint: 'Teach remotely via video conferencing' },
  { value: 'offline', label: 'In-person only', hint: "Teach face-to-face at your place or the student's" },
];

/** '' = not set: the avatar is then picked from all styles. */
type GenderChoice = TeacherGender | '';

const GENDER_OPTIONS: readonly ChoiceCardOption<GenderChoice>[] = [
  { value: 'male', label: 'Male', hint: 'Your profile shows a male avatar' },
  { value: 'female', label: 'Female', hint: 'Your profile shows a female avatar' },
  { value: '', label: 'Prefer not to say', hint: 'Any avatar style' },
];

const LEARNING_MODES: readonly ChoiceCardOption<TeachingMode>[] = [
  { value: 'online', label: 'Online only', hint: 'Learn remotely via video calls from anywhere' },
  { value: 'offline', label: 'In person', hint: "Meet the tutor at home or at their studio" },
  { value: 'both', label: 'Flexible', hint: 'Open to both online and in-person sessions' },
];

const LEARNING_LEVELS: readonly ChoiceCardOption<LearningLevel>[] = [
  { value: 'beginner', label: 'Beginner', hint: 'Starting from scratch' },
  { value: 'intermediate', label: 'Intermediate', hint: 'Have the basics, want to improve' },
  { value: 'advanced', label: 'Advanced', hint: 'Exam prep or mastery' },
];

const SKILL_SUGGESTIONS: readonly string[] = [
  'Guitar',
  'Yoga',
  'Python Programming',
  'Mathematics',
  'Spoken English',
  'Drawing & Painting',
  'Piano & Keyboard',
  'Vocal & Singing',
  'Physics',
  'Dance',
  'Baking & Cooking',
  'Web Development',
];

@Component({
  selector: 'app-profile-page',
  imports: [
    ReactiveFormsModule,
    CustomAvatarComponent,
    CustomBreadcrumb,
    CustomChoiceCards,
    CustomCloseOutlinedButton,
    CustomImageCropperModalComponent,
    CustomInlineAlert,
    CustomNotice,
    CustomPrimaryButton,
    CustomSkillsEditor,
    CustomStatusPill,
    CustomTextField,
    TeacherLocationCoordinatesComponent,
  ],
  templateUrl: './profile-page.html',
  styleUrl: './profile-page.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ProfilePage {
  protected readonly authStore = inject(AuthStore);
  private readonly router = inject(Router);
  private readonly fb = inject(FormBuilder);
  private readonly platformId = inject(PLATFORM_ID);

  protected readonly fileInputRef = viewChild<ElementRef<HTMLInputElement>>('fileInput');

  protected readonly teachingModes = TEACHING_MODES;
  protected readonly genderOptions = GENDER_OPTIONS;
  protected readonly learningModes = LEARNING_MODES;
  protected readonly learningLevels = LEARNING_LEVELS;
  protected readonly skillSuggestions = SKILL_SUGGESTIONS;

  protected readonly user = this.authStore.user;
  protected readonly teacherProfile = this.authStore.teacherProfile;
  protected readonly studentProfile = this.authStore.studentProfile;
  protected readonly isTeacher = computed(() => this.user()?.roles.includes('teacher') ?? false);

  protected readonly breadcrumbs = computed((): readonly BreadcrumbItem[] => [
    { label: 'Home', route: '/' },
    { label: this.isTeacher() ? 'Profile & teaching details' : 'Profile & learning preferences' },
  ]);

  // Avatar upload & 1:1 cropper
  protected readonly profileImageUrl = signal<string | null>(null);
  protected readonly selectedRawImage = signal<string | null>(null);
  protected readonly isCropperOpen = signal(false);

  // ── Teacher ──
  protected readonly skills = signal<readonly string[]>([]);
  protected readonly isSavedRecently = signal(false);
  protected readonly activeSection = signal('section-bio');

  protected readonly form = this.fb.nonNullable.group({
    bio: ['', [Validators.maxLength(1000)]],
    qualification: ['', [Validators.maxLength(150)]],
    experienceYears: [0, [Validators.min(0), Validators.max(80)]],
    teachingMode: ['both' as TeachingMode, [Validators.required]],
    gender: ['' as GenderChoice],
    phone: ['', [Validators.maxLength(20)]],
    city: ['', [Validators.maxLength(100)]],
    state: ['', [Validators.maxLength(100)]],
    latitude: [null as number | null, latitudeValidators],
    longitude: [null as number | null, longitudeValidators],
    googleMapLink: ['', [Validators.maxLength(500), optionalHttpUrlValidator]],
  });

  private readonly teacherValue = toSignal(this.form.valueChanges, {
    initialValue: this.form.getRawValue(),
  });

  /** Completion state per form card; drives the notice, the section nav ticks and "Complete missing fields". */
  protected readonly sections = computed<readonly ProfileSection[]>(() => {
    this.teacherValue();
    const v = this.form.getRawValue();
    return [
      { id: 'section-bio', label: 'Bio & introduction', done: v.bio.trim().length > 0 },
      {
        id: 'section-credentials',
        label: 'Teaching mode & experience',
        done: v.qualification.trim().length > 0 && Number(v.experienceYears) > 0,
      },
      { id: 'section-skills', label: 'Skills & subjects', done: this.skills().length > 0 },
      {
        id: 'section-location',
        label: 'Contact & coordinates',
        done: v.city.trim().length > 0 && v.latitude != null && v.longitude != null,
      },
    ];
  });

  protected readonly readyCount = computed(() => this.sections().filter((s) => s.done).length);
  protected readonly firstIncomplete = computed(() => this.sections().find((s) => !s.done) ?? null);

  // ── Student ──
  protected readonly studentSkills = signal<readonly string[]>([]);
  protected readonly isStudentSavedRecently = signal(false);

  protected readonly studentForm = this.fb.nonNullable.group({
    phone: ['', [Validators.maxLength(20)]],
    city: ['', [Validators.maxLength(100)]],
    state: ['', [Validators.maxLength(100)]],
    learningMode: ['both' as TeachingMode, [Validators.required]],
    learningLevel: ['beginner' as LearningLevel],
    learningGoals: ['', [Validators.maxLength(1000)]],
  });

  constructor() {
    if (isPlatformBrowser(this.platformId)) {
      this.authStore.getStudentProfile();
      this.authStore.getTeacherProfile();
    }

    effect(() => {
      const profile = this.teacherProfile();
      if (profile) {
        this.applyTeacherProfile(profile);
      }

      const student = this.studentProfile();
      if (student) {
        this.studentForm.patchValue({
          phone: student.phone ?? '',
          city: student.city ?? '',
          state: student.state ?? '',
          learningMode: student.learningMode ?? 'both',
          learningLevel: student.learningLevel ?? 'beginner',
          learningGoals: student.learningGoals ?? '',
        });
        if (student.skillsToLearn?.length) {
          this.studentSkills.set([...student.skillsToLearn]);
        }
      }

      const user = this.user();
      if (user?.phone) {
        if (!this.form.controls.phone.value) this.form.patchValue({ phone: user.phone });
        if (!this.studentForm.controls.phone.value) this.studentForm.patchValue({ phone: user.phone });
      }
    });
  }

  private applyTeacherProfile(profile: TeacherProfile): void {
    this.form.reset({
      bio: profile.bio ?? '',
      qualification: profile.qualification ?? '',
      experienceYears: profile.experienceYears ?? 0,
      teachingMode: profile.teachingMode ?? 'both',
      gender: profile.gender ?? '',
      phone: profile.phone ?? this.user()?.phone ?? '',
      city: profile.city ?? '',
      state: profile.state ?? '',
      latitude: profile.latitude ?? null,
      longitude: profile.longitude ?? null,
      googleMapLink: profile.googleMapLink ?? '',
    });
    this.skills.set([...(profile.skills ?? [])]);
  }

  protected onBack(): void {
    if (typeof window !== 'undefined' && window.history.length > 1) {
      window.history.back();
    } else {
      this.router.navigate(['/']);
    }
  }

  protected scrollToSection(id: string): void {
    this.activeSection.set(id);
    if (isPlatformBrowser(this.platformId)) {
      document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  }

  // Avatar
  protected triggerFileInput(): void {
    this.fileInputRef()?.nativeElement.click();
  }

  protected onFileSelected(event: Event): void {
    const input = event.target as HTMLInputElement;
    const file = input.files?.[0];
    if (!file || !file.type.startsWith('image/')) return;

    const reader = new FileReader();
    reader.onload = () => {
      this.selectedRawImage.set(reader.result as string);
      this.isCropperOpen.set(true);
      input.value = ''; // allow picking the same file again
    };
    reader.readAsDataURL(file);
  }

  protected onImageCropped(croppedDataUrl: string): void {
    this.profileImageUrl.set(croppedDataUrl);
    this.onCropperClosed();
  }

  protected onCropperClosed(): void {
    this.isCropperOpen.set(false);
    this.selectedRawImage.set(null);
  }

  // Teacher actions
  protected setTeachingMode(mode: TeachingMode): void {
    this.form.controls.teachingMode.setValue(mode);
  }

  protected setGender(gender: GenderChoice): void {
    this.form.controls.gender.setValue(gender);
    this.form.controls.gender.markAsDirty();
  }

  protected onDiscard(): void {
    const profile = this.teacherProfile();
    if (profile) {
      this.applyTeacherProfile(profile);
    } else {
      this.form.reset();
      this.skills.set([]);
    }
  }

  protected onSave(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    const raw = this.form.getRawValue();
    const payload: TeacherProfileUpdatePayload = {
      bio: raw.bio.trim() || null,
      qualification: raw.qualification.trim() || null,
      skills: [...this.skills()],
      experienceYears: Number(raw.experienceYears) || 0,
      teachingMode: raw.teachingMode,
      gender: raw.gender || null,
      phone: raw.phone.trim() || null,
      city: raw.city.trim() || null,
      state: raw.state.trim() || null,
      latitude: parseCoordinateInput(raw.latitude),
      longitude: parseCoordinateInput(raw.longitude),
      googleMapLink: raw.googleMapLink.trim() || null,
    };

    this.authStore.updateTeacherProfile(payload, () => {
      this.isSavedRecently.set(true);
      setTimeout(() => this.isSavedRecently.set(false), 3500);
    });
  }

  // Student actions
  protected setStudentLearningMode(mode: TeachingMode): void {
    this.studentForm.controls.learningMode.setValue(mode);
  }

  protected setStudentLearningLevel(level: LearningLevel): void {
    this.studentForm.controls.learningLevel.setValue(level);
  }

  protected onSaveStudent(): void {
    if (this.studentForm.invalid) {
      this.studentForm.markAllAsTouched();
      return;
    }

    const raw = this.studentForm.getRawValue();
    const payload: StudentProfileUpdatePayload = {
      phone: raw.phone.trim() || null,
      city: raw.city.trim() || null,
      state: raw.state.trim() || null,
      learningMode: raw.learningMode,
      learningLevel: raw.learningLevel,
      learningGoals: raw.learningGoals.trim() || null,
      skillsToLearn: [...this.studentSkills()],
    };

    this.authStore.updateStudentProfile(payload, () => {
      this.isStudentSavedRecently.set(true);
      setTimeout(() => this.isStudentSavedRecently.set(false), 3500);
    });
  }

  protected onBecomeTeacher(): void {
    this.authStore.becomeTeacher();
  }

  protected onLogout(): void {
    this.authStore.logout(() => {
      void this.router.navigate(['/', APP_ROUTE_PATHS.root]);
    });
  }
}
