import { ComponentFixture, TestBed } from '@angular/core/testing';
import { CustomSearchBar, SearchBarQuery } from './custom-search-bar';

describe('CustomSearchBar', () => {
  let fixture: ComponentFixture<CustomSearchBar>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({ imports: [CustomSearchBar] }).compileComponents();
    fixture = TestBed.createComponent(CustomSearchBar);
    fixture.componentRef.setInput('location', 'Noida');
    fixture.componentRef.setInput('skill', 'Guitar');
    fixture.detectChanges();
  });

  it('emits the current location and skill on submit', () => {
    let emitted: SearchBarQuery | null = null;
    fixture.componentInstance.submitted.subscribe((q) => (emitted = q));

    const form: HTMLFormElement = fixture.nativeElement.querySelector('form');
    form.dispatchEvent(new Event('submit'));

    expect(emitted).toEqual({ location: 'Noida', skill: 'Guitar' });
  });
});
