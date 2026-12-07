import React from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowRight, Check } from 'lucide-react';
import PageHeader from '../components/PageHeader';
import Reveal from '../components/Reveal';
import { CLASSES_COURSES } from '../data/schoolData';

interface ClassesPageProps {
  onSelectClassForAdmission: (className: string) => void;
}

const ADMISSION_CLASS_MAP: Record<string, string> = {
  'Pre-Nursery · Nursery · KG (Class 0)': 'Pre-Nursery / Nursery',
  'Class 1 to Class 3': 'Class 1 – 3',
  'Class 4 & Class 5': 'Class 4 – 5',
  'Class 6 to Class 8': 'Class 6 – 8',
  'Class 9 & Class 10': 'Class 9 – 10',
};

export default function ClassesPage({ onSelectClassForAdmission }: ClassesPageProps) {
  const navigate = useNavigate();

  return (
    <div className="bg-white text-[#343033] overflow-x-clip">
      <PageHeader
        breadcrumb="Classes & Courses"
        eyebrow="Academic Continuum"
        title="Classes & Pedagogical Wings"
        description="From foundational early-childhood development to rigorous secondary preparation, our curriculum supports every stage with personalized mentorship and intellectual curiosity."
        highlights={[
          { label: 'Grades Offered', value: 'Pre-Nursery to Class 10' },
          { label: 'Pedagogical Wings', value: `${CLASSES_COURSES.length} Structured Stages` },
        ]}
      />

      {/* 5-Stage Progressive Learning Continuum */}
      <section className="py-14 sm:py-20 bg-white">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 space-y-5">
          {CLASSES_COURSES.map((course, idx) => {
            const stageNumber = String(idx + 1).padStart(2, '0');
            return (
              <Reveal key={course.wing} delay={idx * 0.06}>
                <div className="cb-interactive-card bg-white rounded-sm border border-[#E5E3E4] hover:border-[#651F2D] overflow-hidden">
                  <div className="grid grid-cols-1 lg:grid-cols-12">
                    {/* Left Stage Identity Column */}
                    <div className="lg:col-span-4 bg-[#F4F4F4] lg:border-r border-b lg:border-b-0 border-[#E5E3E4] p-6 sm:p-7 flex flex-col justify-between">
                      <div>
                        <div className="flex items-center justify-between text-xs mb-3">
                          <span className="font-mono font-semibold text-[#651F2D] tabular-nums">
                            Stage {stageNumber}
                          </span>
                          <span className="text-[#5C575A] font-medium">
                            CBSE Continuum
                          </span>
                        </div>
                        <p className="text-xs font-semibold tracking-[0.08em] uppercase text-[#651F2D] mb-1.5">
                          {course.classes}
                        </p>
                        <h2 className="font-display font-bold text-xl text-[#343033] leading-snug">
                          {course.wing}
                        </h2>
                      </div>

                      <div className="pt-5 mt-5 border-t border-[#E5E3E4]">
                        <button
                          type="button"
                          onClick={() => {
                            onSelectClassForAdmission(
                              ADMISSION_CLASS_MAP[course.classes] || course.classes
                            );
                            navigate('/admissions');
                          }}
                          className="cb-interactive-btn group w-full py-2.5 px-4 rounded-sm bg-[#651F2D] hover:bg-[#4E1622] text-white font-semibold text-xs sm:text-sm flex items-center justify-center gap-2 cursor-pointer min-h-[44px]"
                        >
                          <span>Enquire for {course.classes}</span>
                          <ArrowRight className="w-4 h-4 text-white shrink-0 transition-transform duration-250 ease-out group-hover:translate-x-1" />
                        </button>
                      </div>
                    </div>

                    {/* Right Curriculum Focus & Highlights */}
                    <div className="lg:col-span-8 p-6 sm:p-7 flex flex-col justify-between space-y-5">
                      <div>
                        <h3 className="text-[11px] font-semibold uppercase tracking-[0.12em] text-[#651F2D] mb-2">
                          Academic Focus
                        </h3>
                        <p className="text-[#343033] text-sm sm:text-[15px] leading-[1.75]">
                          {course.focus}
                        </p>
                      </div>

                      <div className="pt-4 border-t border-[#E5E3E4]">
                        <h3 className="text-[11px] font-semibold uppercase tracking-[0.12em] text-[#651F2D] mb-3">
                          Key Curriculum Highlights
                        </h3>
                        <ul className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                          {course.highlights.map((h) => (
                            <li
                              key={h}
                              className="text-xs sm:text-[13px] text-[#343033] font-medium flex items-start gap-2"
                            >
                              <Check className="w-4 h-4 text-[#651F2D] shrink-0 mt-0.5" />
                              <span className="leading-snug">{h}</span>
                            </li>
                          ))}
                        </ul>
                      </div>
                    </div>
                  </div>
                </div>
              </Reveal>
            );
          })}
        </div>
      </section>

      {/* Balanced School Day — Open Hairline Grid on Light Grey */}
      <section className="py-14 sm:py-20 bg-[#F4F4F4] border-t border-[#E5E3E4]">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          <Reveal>
            <div className="max-w-xl mb-10 space-y-3">
              <div className="flex items-center gap-3">
                <span aria-hidden="true" className="w-7 h-[1.5px] bg-[#651F2D]" />
                <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#651F2D]">
                  Daily Cadence
                </p>
              </div>
              <h2 className="font-display font-bold text-2xl sm:text-3xl text-[#651F2D]">
                A Balanced School Day
              </h2>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
              {[
                {
                  index: '01',
                  title: 'Morning Assembly & Academics',
                  desc: 'Multilingual morning thought, core STEM concepts, language laboratories, and interactive problem solving.',
                },
                {
                  index: '02',
                  title: 'Midday Nutrition & Activity',
                  desc: 'Nutritious wholesome lunch, guided sports, robotics innovation time, and co-curricular fine arts.',
                },
                {
                  index: '03',
                  title: 'Evening Prep (Hostellers)',
                  desc: 'Supervised homework support, reading circles, recreational fitness, and values mentorship.',
                },
              ].map((slot) => (
                <div
                  key={slot.title}
                  className="border-t border-[#E5E3E4] pt-5"
                >
                  <div className="font-mono text-xs font-semibold text-[#651F2D] mb-2.5 tabular-nums">
                    {slot.index}
                  </div>
                  <h3 className="font-display font-bold text-[#343033] text-base mb-2">
                    {slot.title}
                  </h3>
                  <p className="text-sm text-[#5C575A] leading-relaxed">{slot.desc}</p>
                </div>
              ))}
            </div>
          </Reveal>
        </div>
      </section>
    </div>
  );
}
