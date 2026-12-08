import React, { useRef } from 'react';
import { Compass, CheckCircle2, FileCode, Briefcase, Globe } from 'lucide-react';
import type { AlternativePath, CurriculumId } from '../models/types';
import { getCurriculum } from '../models/curriculums/registry';

export interface PathSelectorViewProps {
  currentPath: AlternativePath;
  onSelectPath: (path: AlternativePath) => void;
  curriculumId?: CurriculumId;
  layout?: 'stack' | 'grid';
  embedded?: boolean;
}

const cardContainerClasses =
  'bg-[#FCFBF7] border border-[#E2DDD0] rounded-3xl p-5 sm:p-6 md:p-8 shadow-xs flex flex-col justify-between h-full';

const radioBaseClasses =
  'w-full text-left p-3 rounded-2xl border transition-[border-color,background-color,box-shadow,transform] duration-150 active:scale-[0.99] cursor-pointer flex items-start justify-between gap-3 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2D6A4F] focus-visible:ring-offset-2 focus-visible:ring-offset-[#FCFBF7]';

const radioSelectedClasses =
  'bg-[#EAF2ED] border-[#2D6A4F] ring-1 ring-[#2D6A4F]/25 text-[#23211C] shadow-xs';

const radioUnselectedClasses =
  'bg-[#F5F2EB] border-[#E2DDD0] text-[#575248] hover:border-[#B8D4C3] hover:bg-[#EAF2ED]/50';

function getPathIcon(pathKey: AlternativePath): React.ReactNode {
  switch (pathKey) {
    case 'special_problem':
      return <FileCode className="w-5 h-5" aria-hidden="true" />;
    case 'coop':
      return <Briefcase className="w-5 h-5" aria-hidden="true" />;
    case 'overseas_training':
      return <Globe className="w-5 h-5" aria-hidden="true" />;
    default:
      return <Compass className="w-5 h-5" aria-hidden="true" />;
  }
}

function getPathDescription(curriculumId: CurriculumId, pathKey: AlternativePath): string {
  if (curriculumId === 'stat_2565') {
    switch (pathKey) {
      case 'special_problem':
        return 'โครงงานปัญหาพิเศษ (05406172 ปัญหาพิเศษ รวม 6 หน่วยกิต)';
      case 'coop':
        return 'การปฏิบัติงานสหกิจศึกษาในสถานประกอบการเต็มเวลา 1 ภาคเรียน (05406168 สหกิจศึกษา รวม 6 หน่วยกิต)';
      case 'overseas_training':
        return 'การปฏิบัติการฝึกงานต่างประเทศ (05406169 รวม 6 หน่วยกิต)';
    }
  }
  switch (pathKey) {
    case 'special_problem':
      return 'โครงงานวิจัยและพัฒนาซอฟต์แวร์ 2 ภาคเรียน (05506098 ปัญหาพิเศษ 1 และ 05506099 ปัญหาพิเศษ 2 รวม 6 หน่วยกิต)';
    case 'coop':
      return 'การปฏิบัติงานในสถานประกอบการเต็มเวลา 1 ภาคการศึกษา (05506117 สหกิจศึกษา รวม 6 หน่วยกิต)';
    default:
      return 'การศึกษาทางเลือก 6 หน่วยกิต';
  }
}

export const PathSelectorView: React.FC<PathSelectorViewProps> = ({
  currentPath,
  onSelectPath,
  curriculumId = 'cs_2564',
  layout = 'stack',
  embedded = false,
}) => {
  const buttonRefs = useRef<Array<HTMLButtonElement | null>>([]);
  const curriculum = getCurriculum(curriculumId);
  const availablePaths = Object.entries(curriculum.alternativePaths).filter(
    (entry): entry is [AlternativePath, NonNullable<(typeof entry)[1]>] => entry[1] !== undefined
  );

  const effectivePath: AlternativePath = curriculum.alternativePaths[currentPath]
    ? currentPath
    : (availablePaths[0]?.[0] ?? 'special_problem');

  const radiogroupLayoutClasses =
    layout === 'grid'
      ? `grid grid-cols-1 gap-3 ${availablePaths.length >= 3 ? 'md:grid-cols-3' : 'md:grid-cols-2'}`
      : 'flex flex-col gap-2.5';

  const handleRadioKeyDown = (
    event: React.KeyboardEvent<HTMLButtonElement>,
    index: number
  ) => {
    if (availablePaths.length <= 1) {
      return;
    }

    let nextIndex: number | null = null;
    if (event.key === 'ArrowRight' || event.key === 'ArrowDown') {
      nextIndex = (index + 1) % availablePaths.length;
    } else if (event.key === 'ArrowLeft' || event.key === 'ArrowUp') {
      nextIndex = (index - 1 + availablePaths.length) % availablePaths.length;
    } else if (event.key === 'Home') {
      nextIndex = 0;
    } else if (event.key === 'End') {
      nextIndex = availablePaths.length - 1;
    }

    if (nextIndex !== null) {
      event.preventDefault();
      const [nextPath] = availablePaths[nextIndex];
      onSelectPath(nextPath);
      buttonRefs.current[nextIndex]?.focus();
    }
  };

  const content = (
    <div className="space-y-3.5">
      <div className="flex items-start gap-2.5">
        <div className="w-8 h-8 rounded-xl bg-[#EAF2ED] border border-[#B8D4C3] flex items-center justify-center text-[#2D6A4F] shrink-0">
          <Compass className="w-4 h-4" aria-hidden="true" />
        </div>
        <div className="min-w-0">
          <h3 className="text-sm sm:text-base font-semibold text-[#23211C] break-words">
            แผนการศึกษาทางเลือก (Alternative Study Track)
          </h3>
          <p className="text-xs text-[#575248] break-words">
            หมวดวิชาเฉพาะ - การศึกษาทางเลือก (<span className="tabular-nums">6</span> หน่วยกิต) กรุณาเลือกแผนการศึกษา
          </p>
        </div>
      </div>

      <div
        role="radiogroup"
        aria-label="เลือกแผนการศึกษาทางเลือก"
        className={radiogroupLayoutClasses}
      >
        {availablePaths.map(([pathKey, pathOption], index) => {
          const isSelected = effectivePath === pathKey;
          const courseCodes = pathOption.courses.map((course) => course.code).join(' & ');

          return (
            <button
              key={pathKey}
              ref={(el) => {
                buttonRefs.current[index] = el;
              }}
              type="button"
              role="radio"
              aria-checked={isSelected}
              tabIndex={isSelected ? 0 : -1}
              onClick={() => onSelectPath(pathKey)}
              onKeyDown={(event) => handleRadioKeyDown(event, index)}
              className={[
                radioBaseClasses,
                isSelected ? radioSelectedClasses : radioUnselectedClasses,
              ].join(' ')}
            >
              <div className="flex items-start gap-3 min-w-0">
                <div
                  className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 transition-colors duration-150 ${
                    isSelected
                      ? 'bg-[#2D6A4F] text-[#FCFBF7] border border-[#21513C]'
                      : 'bg-[#FCFBF7] text-[#575248] border border-[#E2DDD0]'
                  }`}
                >
                  {getPathIcon(pathKey)}
                </div>

                <div className="min-w-0 space-y-1">
                  <span className="font-semibold text-sm text-[#23211C] block whitespace-normal break-words leading-snug">
                    {pathOption.nameTH}
                  </span>
                  <p className="text-xs text-[#575248] leading-relaxed whitespace-normal break-words">
                    {getPathDescription(curriculumId, pathKey)}
                  </p>
                  {courseCodes && (
                    <span
                      className={`inline-block font-mono text-[11px] font-semibold px-2 py-0.5 rounded-md border tabular-nums ${
                        isSelected
                          ? 'bg-[#FCFBF7] text-[#1E563F] border-[#B8D4C3]'
                          : 'bg-[#FCFBF7] text-[#575248] border-[#E2DDD0]'
                      }`}
                    >
                      {courseCodes}
                    </span>
                  )}
                </div>
              </div>

              <div className="shrink-0 pt-0.5 pl-1">
                {isSelected ? (
                  <CheckCircle2 className="w-4 h-4 text-[#2D6A4F]" aria-hidden="true" />
                ) : (
                  <div
                    className="w-4 h-4 rounded-full border border-[#CFC8B8] bg-[#FCFBF7]"
                    aria-hidden="true"
                  />
                )}
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );

  if (embedded) {
    return <section aria-label="แผนการศึกษาทางเลือก">{content}</section>;
  }

  return <section className={cardContainerClasses}>{content}</section>;
};
