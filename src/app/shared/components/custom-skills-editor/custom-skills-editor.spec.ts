import { ComponentFixture, TestBed } from '@angular/core/testing';
import { CustomSkillsEditor } from './custom-skills-editor';

describe('CustomSkillsEditor', () => {
  let fixture: ComponentFixture<CustomSkillsEditor>;
  let editor: CustomSkillsEditor;

  beforeEach(async () => {
    await TestBed.configureTestingModule({ imports: [CustomSkillsEditor] }).compileComponents();
    fixture = TestBed.createComponent(CustomSkillsEditor);
    editor = fixture.componentInstance;
    fixture.componentRef.setInput('skills', ['Guitar']);
    fixture.detectChanges();
  });

  it('adds several items at once and ignores case-insensitive duplicates', () => {
    editor.add(['guitar', ' Yoga ', '', 'Python']);
    expect(editor.skills()).toEqual(['Guitar', 'Yoga', 'Python']);
  });

  it('removes a skill', () => {
    editor.remove('Guitar');
    expect(editor.skills()).toEqual([]);
  });
});
