import { createElement } from 'react';
import { expect } from 'vitest';
import { fireEvent, render, screen, within } from '@testing-library/react';
import type { RenderResult } from '@testing-library/react';
import App from '../../src/App';
import {
  AUDIT_STORAGE_KEY,
  type SyntheticAlternativePath,
  type SyntheticCurriculumId,
  type SyntheticStoredAuditState,
} from '../fixtures/syntheticTranscripts';

export type WorkspaceTabLabel =
  | 'โครงสร้างหมวดวิชา'
  | 'วิชาบังคับที่ยังขาด'
  | 'กำลังเรียนเทอมนี้';

export type MajorGroupFilterOption =
  | 'all'
  | 'หมวดวิชาศึกษาทั่วไป'
  | 'หมวดวิชาเฉพาะ'
  | 'หมวดวิชาเลือกเสรี';

export function renderApp(): RenderResult {
  return render(createElement(App));
}

export function getFileInput(): HTMLInputElement {
  return screen.getByLabelText('อัปโหลดไฟล์ใบทรานสคริปต์ PDF') as HTMLInputElement;
}

export function getDropzone(): HTMLElement {
  return screen.getByRole('button', {
    name: /คลิกหรือลากไฟล์ใบทรานสคริปต์ PDF/,
  });
}

export function uploadFileViaInput(file: File): void {
  const input = getFileInput();
  fireEvent.change(input, { target: { files: [file] } });
}

export function dropFileOnDropzone(file: File): void {
  const dropzone = getDropzone();
  fireEvent.dragOver(dropzone);
  fireEvent.drop(dropzone, { dataTransfer: { files: [file] } });
}

export function seedAuditStorage(state: SyntheticStoredAuditState | string): void {
  const serialized = typeof state === 'string' ? state : JSON.stringify(state);
  localStorage.setItem(AUDIT_STORAGE_KEY, serialized);
}

export function readAuditStorageRaw(): string | null {
  return localStorage.getItem(AUDIT_STORAGE_KEY);
}

export function getCurriculumSelect(): HTMLSelectElement {
  return screen.getByLabelText('เลือกหลักสูตรการศึกษา') as HTMLSelectElement;
}

export function selectCurriculum(curriculumId: SyntheticCurriculumId): void {
  const select = getCurriculumSelect();
  fireEvent.change(select, { target: { value: curriculumId } });
}

const TRACK_PATTERNS: Record<SyntheticAlternativePath, RegExp> = {
  special_problem: /ปัญหาพิเศษ/,
  coop: /สหกิจศึกษา/,
  overseas_training: /ฝึกงานต่างประเทศ|Overseas/i,
};

export function getTrackRadios(): HTMLElement[] {
  const radiogroup = screen.getByRole('radiogroup', {
    name: /แผนการศึกษาทางเลือก/,
  });
  return within(radiogroup).getAllByRole('radio');
}

export function selectTrack(track: SyntheticAlternativePath): void {
  const radios = getTrackRadios();
  const target = radios.find((radio) => TRACK_PATTERNS[track].test(radio.textContent || ''));
  if (!target) {
    throw new Error(`Track radio not found for ${track}`);
  }
  fireEvent.click(target);
}

export function getWorkspaceTablist(): HTMLElement {
  return screen.getByRole('tablist');
}

export function getWorkspaceTabs(): HTMLElement[] {
  return within(getWorkspaceTablist()).getAllByRole('tab');
}

export function getWorkspaceTab(label: WorkspaceTabLabel): HTMLElement {
  const tabs = getWorkspaceTabs();
  const found = tabs.find((tab) => (tab.textContent || '').includes(label));
  if (!found) {
    throw new Error(`Workspace tab not found: ${label}`);
  }
  return found;
}

export function expectTabBadgeCount(label: WorkspaceTabLabel, count: number): void {
  const tab = getWorkspaceTab(label);
  const pattern = new RegExp(`(?:^|\\D)${count}(?:\\D|$)`);
  expect(tab.textContent || '').toMatch(pattern);
}

export function selectWorkspaceTab(label: WorkspaceTabLabel): void {
  fireEvent.click(getWorkspaceTab(label));
}

export function getActiveTabpanel(): HTMLElement {
  return screen.getByRole('tabpanel');
}

export function getVisibleCategoryCards(): HTMLElement[] {
  return within(getActiveTabpanel()).getAllByRole('article');
}

export function querySummaryShortcutPill(target: 'missing' | 'in_progress'): HTMLElement | null {
  const pattern =
    target === 'missing'
      ? /(?:วิชาบังคับที่ยังขาด|วิชาบังคับที่ยังไม่ผ่าน|ขาดวิชาบังคับ|ยังไม่ผ่าน|ยังขาด|ขาดอีก)/
      : /(?:กำลังเรียนเทอมนี้|กำลังศึกษา|กำลังเรียน)/;

  const buttons = screen.queryAllByRole('button');
  return (
    buttons.find((btn) => {
      if (btn.getAttribute('role') === 'tab') return false;
      if (btn.closest('[role="tablist"]')) return false;
      if (btn.closest('[role="tabpanel"]')) return false;
      if (btn.closest('[role="radiogroup"]')) return false;
      if (btn.closest('header')) return false;
      return pattern.test(btn.textContent || '');
    }) ?? null
  );
}

export function findSummaryShortcutPill(target: 'missing' | 'in_progress'): HTMLElement {
  const pill = querySummaryShortcutPill(target);
  if (!pill) {
    throw new Error(`Top summary shortcut pill not found for target: ${target}`);
  }
  return pill;
}

export function clickSummaryShortcutPill(target: 'missing' | 'in_progress'): void {
  fireEvent.click(findSummaryShortcutPill(target));
}

export function findMajorGroupButton(group: MajorGroupFilterOption): HTMLElement {
  const panel = getActiveTabpanel();
  const pattern =
    group === 'all'
      ? /(?:ทั้งหมด|ทุกหมวด|\bAll\b)/i
      : new RegExp(group);

  const buttons = within(panel).getAllByRole('button');
  const filterBtn = buttons.find((btn) => {
    if (btn.hasAttribute('aria-expanded')) return false;
    return pattern.test((btn.textContent || '').trim());
  });

  if (!filterBtn) {
    throw new Error(`Major group filter button not found for: ${group}`);
  }
  return filterBtn;
}

export function selectMajorGroupFilter(group: MajorGroupFilterOption): void {
  fireEvent.click(findMajorGroupButton(group));
}

function findSmallestCardContainerForButton(
  btn: HTMLButtonElement,
  panel: HTMLElement,
  categoryPattern: RegExp
): HTMLElement | null {
  let current: HTMLElement | null = btn;
  while (current && current !== panel) {
    if (!current.matches('[role="tabpanel"]')) {
      const expandButtonsInside = current.querySelectorAll('button[aria-expanded]').length;
      if (expandButtonsInside === 1) {
        const textMatches = categoryPattern.test(current.textContent || '');
        const ariaLabelMatches =
          current === btn && categoryPattern.test(btn.getAttribute('aria-label') || '');
        if (textMatches || ariaLabelMatches) {
          return current;
        }
      }
    }
    current = current.parentElement;
  }
  return null;
}

function resolveFullCardRoot(
  matched: HTMLElement,
  btn: HTMLButtonElement,
  panel: HTMLElement
): HTMLElement {
  if (matched !== btn) {
    return matched;
  }

  const semanticCard = btn.closest<HTMLElement>('article, section, li');
  if (
    semanticCard &&
    panel.contains(semanticCard) &&
    !semanticCard.matches('[role="tabpanel"]') &&
    semanticCard.querySelectorAll('button[aria-expanded]').length === 1
  ) {
    return semanticCard;
  }

  let card: HTMLElement = matched;
  while (
    card.parentElement &&
    card.parentElement !== panel &&
    !card.parentElement.matches('[role="tabpanel"]') &&
    card.parentElement.querySelectorAll('button[aria-expanded]').length === 1
  ) {
    card = card.parentElement;
  }
  return card;
}

export function findExpandableCategoryCard(categoryPattern: RegExp): {
  button: HTMLButtonElement;
  card: HTMLElement;
} {
  const panel = getActiveTabpanel();
  const expandButtons = panel.querySelectorAll<HTMLButtonElement>('button[aria-expanded]');
  for (const btn of expandButtons) {
    const matched = findSmallestCardContainerForButton(btn, panel, categoryPattern);
    if (matched) {
      return { button: btn, card: resolveFullCardRoot(matched, btn, panel) };
    }
  }
  throw new Error(`Expandable category card button not found for pattern: ${categoryPattern}`);
}

export function toggleCategoryExpansion(categoryPattern: RegExp): HTMLElement {
  const { button } = findExpandableCategoryCard(categoryPattern);
  fireEvent.click(button);
  return button;
}

export function clickReset(): void {
  const header = document.querySelector('header');
  if (!header) {
    throw new Error('Header landmark not found');
  }
  const resetBtn = within(header).getByRole('button', { name: /รีเซ็ต/ });
  fireEvent.click(resetBtn);
}

export function setViewportWidth(width: number): void {
  Object.defineProperty(window, 'innerWidth', {
    writable: true,
    configurable: true,
    value: width,
  });
  fireEvent(window, new Event('resize'));
}
