import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { StudentSummaryView } from './StudentSummaryView';
import { PathSelectorView } from './PathSelectorView';
import { GraduationBannerView } from './GraduationBannerView';
import type { StudentInfo } from '../models/types';

const mockStudent: StudentInfo = {
  name: 'นางสาวเพิร์ล ไวท์',
  studentId: '65050111',
  degree: 'วิทยาศาสตรบัณฑิต',
  program: 'สาขาวิชาวิทยาการคอมพิวเตอร์',
};

describe('StudentSummaryView — Pearl White & Red Consolidated Top Summary', () => {
  it('renders eligible state cleanly with single Earned Credits readout and Emerald status', () => {
    const handleNavigateTab = vi.fn();

    const { container } = render(
      <StudentSummaryView
        studentInfo={mockStudent}
        totalEarned={135}
        totalRequired={135}
        cumulativeGPA={3.68}
        curriculumName="วท.บ. วิทยาการคอมพิวเตอร์ (หลักสูตร 2564)"
        isEligible={true}
        missingCount={0}
        inProgressCount={0}
        onNavigateTab={handleNavigateTab}
      />
    );

    expect(screen.getByText('นางสาวเพิร์ล ไวท์')).toBeDefined();
    expect(screen.getByText(/65050111/)).toBeDefined();
    expect(screen.getByText('3.68')).toBeDefined();
    expect(screen.getByText('100%')).toBeDefined();
    expect(screen.getByText('ความคืบหน้ารวม')).toBeDefined();
    expect(screen.getByText('มีคุณสมบัติครบถ้วนตามเกณฑ์สำเร็จการศึกษา')).toBeDefined();

    // Single Earned Credits ratio (not duplicated inside the SVG ring)
    expect(screen.getAllByText(/\/ 135 นก\./)).toHaveLength(1);
    expect(screen.getByText('0')).toBeDefined();

    // Missing pill shows completed state and invokes missing tab; in-progress pill hidden when 0
    const missingPill = screen.getByRole('button', { name: /ผ่านวิชาบังคับครบแล้ว/ });
    fireEvent.click(missingPill);
    expect(handleNavigateTab).toHaveBeenCalledWith('missing');
    expect(screen.queryByRole('button', { name: /กำลังเรียนเทอมนี้/ })).toBeNull();

    // Ensure no legacy dark or KMITL orange classes remain
    expect(container.innerHTML).not.toMatch(/slate-900|slate-950|indigo-|orange-/);
  });

  it('renders incomplete state with remaining credits and clickable shortcut pills', () => {
    const handleNavigateTab = vi.fn();

    render(
      <StudentSummaryView
        studentInfo={mockStudent}
        totalEarned={85}
        totalRequired={135}
        cumulativeGPA={3.03}
        curriculumName="วท.บ. วิทยาการคอมพิวเตอร์ (หลักสูตร 2564)"
        isEligible={false}
        missingCount={8}
        inProgressCount={5}
        onNavigateTab={handleNavigateTab}
      />
    );

    expect(screen.getByText('ยังไม่ผ่านเกณฑ์สำเร็จการศึกษา')).toBeDefined();
    expect(screen.getByText('63%')).toBeDefined();
    expect(screen.getByText('3.03')).toBeDefined();
    expect(screen.getByText('50')).toBeDefined();

    // Earned credits appears once (not inside ring)
    expect(screen.getAllByText(/85/)).toHaveLength(1);

    const missingPill = screen.getByRole('button', { name: /วิชาบังคับที่ยังขาด 8 วิชา/ });
    const inProgressPill = screen.getByRole('button', { name: /กำลังเรียนเทอมนี้ 5 วิชา/ });

    fireEvent.click(missingPill);
    expect(handleNavigateTab).toHaveBeenCalledWith('missing');

    fireEvent.click(inProgressPill);
    expect(handleNavigateTab).toHaveBeenCalledWith('in_progress');
    expect(handleNavigateTab).toHaveBeenCalledTimes(2);
  });

  it('handles edge cases: zero GPA, overflow credits (>100%), and omitted optional props', () => {
    render(
      <StudentSummaryView
        studentInfo={mockStudent}
        totalEarned={142}
        totalRequired={135}
        cumulativeGPA={0}
        missingCount={0}
        inProgressCount={2}
      />
    );

    expect(screen.getByText('-')).toBeDefined();
    expect(screen.getByText('100%')).toBeDefined();
    expect(screen.getByText('0')).toBeDefined();

    // Clicking shortcut pills without onNavigateTab should not throw
    fireEvent.click(screen.getByRole('button', { name: /ผ่านวิชาบังคับครบแล้ว/ }));
    fireEvent.click(screen.getByRole('button', { name: /กำลังเรียนเทอมนี้ 2 วิชา/ }));
  });

  it('displays passed, in-progress, total studied, and remaining-after-term credits when totalInProgress is provided', () => {
    render(
      <StudentSummaryView
        studentInfo={mockStudent}
        totalEarned={85}
        totalInProgress={18}
        totalRequired={135}
        cumulativeGPA={3.03}
        curriculumName="วท.บ. วิทยาการคอมพิวเตอร์ (หลักสูตร 2564)"
        isEligible={false}
        missingCount={8}
        inProgressCount={6}
      />
    );

    expect(screen.getByText('เรียนผ่านแล้ว (สะสม)')).toBeDefined();
    expect(screen.getByText('18 นก.')).toBeDefined();
    expect(screen.getByText('รวมลงเรียน 103 จาก 135 นก.')).toBeDefined();
    expect(screen.getByText('หากผ่านเทอมนี้เหลือ 32 นก.')).toBeDefined();
    expect(
      screen.getByRole('button', { name: /กำลังเรียนเทอมนี้ 6 วิชา \(18 นก\.\)/ })
    ).toBeDefined();

    // Preserves single Earned Credits readout invariant
    expect(screen.getAllByText(/\/ 135 นก\./)).toHaveLength(1);
    expect(screen.getAllByText(/85/)).toHaveLength(1);
  });

  it('supports optional embedded PathSelectorView when currentPath and onSelectPath are provided', () => {
    const handleSelectPath = vi.fn();

    render(
      <StudentSummaryView
        studentInfo={mockStudent}
        totalEarned={90}
        totalRequired={127}
        cumulativeGPA={3.25}
        curriculumId="stat_2565"
        currentPath="coop"
        onSelectPath={handleSelectPath}
        isEligible={false}
        missingCount={4}
        inProgressCount={3}
      />
    );

    const radios = screen.getAllByRole('radio');
    expect(radios).toHaveLength(3);
    const coopRadio = screen.getByRole('radio', { name: /สหกิจศึกษา/ });
    expect(coopRadio.getAttribute('aria-checked')).toBe('true');

    const overseasRadio = screen.getByRole('radio', { name: /การฝึกงานต่างประเทศ/ });
    fireEvent.click(overseasRadio);
    expect(handleSelectPath).toHaveBeenCalledWith('overseas_training');
  });
});

describe('PathSelectorView — 2-Track CS & 3-Track Stat with Fallback', () => {
  it('renders 2 tracks for CS 2564 with accessible radiogroup/radio semantics', () => {
    const handleSelectPath = vi.fn();

    const { container } = render(
      <PathSelectorView
        curriculumId="cs_2564"
        currentPath="special_problem"
        onSelectPath={handleSelectPath}
      />
    );

    expect(screen.getByText('แผนการศึกษาทางเลือก (Alternative Study Track)')).toBeDefined();
    expect(screen.getByRole('radiogroup', { name: 'เลือกแผนการศึกษาทางเลือก' })).toBeDefined();

    const radios = screen.getAllByRole('radio');
    expect(radios).toHaveLength(2);
    expect(radios[0].getAttribute('aria-checked')).toBe('true');
    expect(radios[1].getAttribute('aria-checked')).toBe('false');

    fireEvent.click(radios[1]);
    expect(handleSelectPath).toHaveBeenCalledWith('coop');

    // No truncation or legacy dark/orange styling
    expect(container.innerHTML).not.toMatch(/truncate|line-clamp-2|slate-900|slate-950|indigo-|orange-/);
  });

  it('renders 3 tracks for Stat 2565 including Overseas Internship and supports arrow-key navigation', () => {
    const handleSelectPath = vi.fn();

    render(
      <PathSelectorView
        curriculumId="stat_2565"
        currentPath="overseas_training"
        onSelectPath={handleSelectPath}
        layout="grid"
      />
    );

    const radiogroup = screen.getByRole('radiogroup');
    expect(radiogroup.className).toContain('md:grid-cols-3');

    const radios = screen.getAllByRole('radio');
    expect(radios).toHaveLength(3);
    expect(radios[0].getAttribute('aria-checked')).toBe('false');
    expect(radios[1].getAttribute('aria-checked')).toBe('false');
    expect(radios[2].getAttribute('aria-checked')).toBe('true');
    expect(screen.getByText('การฝึกงานต่างประเทศ (Overseas Internship)')).toBeDefined();
    expect(screen.getByText('05406169')).toBeDefined();
    expect(screen.getByText('05406172')).toBeDefined();

    // ArrowRight wraps from last track (overseas_training) to first (special_problem)
    fireEvent.keyDown(radios[2], { key: 'ArrowRight' });
    expect(handleSelectPath).toHaveBeenCalledWith('special_problem');

    // ArrowLeft from first track wraps to last (overseas_training)
    fireEvent.keyDown(radios[0], { key: 'ArrowLeft' });
    expect(handleSelectPath).toHaveBeenCalledWith('overseas_training');

    // Home jumps to first track and End jumps to last track
    fireEvent.keyDown(radios[2], { key: 'Home' });
    expect(handleSelectPath).toHaveBeenCalledWith('special_problem');
    fireEvent.keyDown(radios[0], { key: 'End' });
    expect(handleSelectPath).toHaveBeenCalledWith('overseas_training');
  });

  it('falls back cleanly to special_problem when cs_2564 receives overseas_training', () => {
    const handleSelectPath = vi.fn();

    render(
      <PathSelectorView
        curriculumId="cs_2564"
        currentPath="overseas_training"
        onSelectPath={handleSelectPath}
      />
    );

    const radios = screen.getAllByRole('radio');
    expect(radios).toHaveLength(2);
    expect(radios[0].getAttribute('aria-checked')).toBe('true');
    expect(radios[1].getAttribute('aria-checked')).toBe('false');
  });
});

describe('GraduationBannerView — Pearl White & Red Light Mode', () => {
  it('renders eligible banner in light Emerald palette without dark-mode classes', () => {
    const { container } = render(
      <GraduationBannerView
        isEligible={true}
        totalEarned={135}
        totalRequired={135}
        missingCount={0}
        curriculumName="วท.บ. วิทยาการคอมพิวเตอร์ (หลักสูตร 2564)"
      />
    );

    expect(screen.getByText(/ยินดีด้วย! คุณมีคุณสมบัติครบถ้วนตามเกณฑ์สำเร็จการศึกษา/)).toBeDefined();
    expect(container.innerHTML).not.toMatch(/slate-900|slate-950|emerald-950|indigo-|orange-/);
  });

  it('renders incomplete banner in light Amber/Crimson palette without dark-mode classes', () => {
    const { container } = render(
      <GraduationBannerView
        isEligible={false}
        totalEarned={120}
        totalRequired={135}
        missingCount={2}
      />
    );

    expect(screen.getAllByText(/ยังไม่ผ่านเกณฑ์สำเร็จการศึกษา/).length).toBeGreaterThan(0);
    expect(screen.getByText(/ขาดอีก 15 หน่วยกิต/)).toBeDefined();
    expect(screen.getByText(/มีวิชาบังคับที่ยังไม่ผ่าน 2 วิชา/)).toBeDefined();
    expect(container.innerHTML).not.toMatch(/slate-900|slate-950|amber-950|rose-950|indigo-|orange-/);
  });
});
