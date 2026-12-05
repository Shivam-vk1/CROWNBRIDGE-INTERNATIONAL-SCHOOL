import React from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowRight, Check, Clock } from 'lucide-react';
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
    <div className="bg-[#F7F6F0]">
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
      <section className="py-16 sm:py-20 bg-[#F7F6F0]">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
          {CLASSES_COURSES.map((course, idx) => {
            const stageNumber = String(idx + 1).padStart(2, '0');
            return (
              <Reveal key={course.wing} delay={idx * 0.04}>
                <div className="bg-white rounded-2xl border border-[#DCE6D8] hover:border-[#C5A46D] transition-colors overflow-hidden">
                  <div className="grid grid-cols-1 lg:grid-cols-12">
                    {/* Left Stage Identity Column */}
                    <div className="lg:col-span-4 bg-[#10291D] text-white p-7 sm:p-8 flex flex-col justify-between">
                      <div>
                        <div className="flex items-center justify-between text-xs mb-4">
                          <span className="font-mono font-semibold text-[#C5A46D]">
                            Stage {stageNumber}
                          </span>
                          <span className="text-[#DCE6D8]/75 font-medium">
                            CBSE Continuum
                          </span>
                        </div>
                        <p className="text-xs font-semibold tracking-[0.08em] uppercase text-[#C5A46D] mb-2">
                          {course.classes}
                        </p>
                        <h2 className="font-display font-bold text-xl sm:text-2xl text-white leading-snug">
                          {course.wing}
                        </h2>
                      </div>

                      <div className="pt-6 mt-6 border-t border-white/15">
                        <button
                          type="button"
                          onClick={() => {
                            onSelectClassForAdmission(
                              ADMISSION_CLASS_MAP[course.classes] || course.classes
                            );
                            navigate('/admissions');
                          }}
                          className="w-full py-3 px-4 rounded-lg bg-[#C5A46D] hover:bg-[#B8955C] text-[#10291D] font-semibold text-xs sm:text-sm transition-colors flex items-center justify-center gap-2 cursor-pointer min-h-[44px]"
                        >
                          <span>Enquire for {course.classes}</span>
                          <ArrowRight className="w-4 h-4 shrink-0" />
                        </button>
                      </div>
                    </div>

                    {/* Right Curriculum Focus & Highlights */}
                    <div className="lg:col-span-8 p-7 sm:p-8 flex flex-col justify-between space-y-6">
                      <div>
                        <h3 className="text-xs font-semibold uppercase tracking-[0.12em] text-[#1C3B2A] mb-2.5">
                          Academic Focus
                        </h3>
                        <p className="text-[#252B27]/85 text-sm sm:text-[15px] leading-[1.75]">
                          {course.focus}
                        </p>
                      </div>

                      <div>
                        <h3 className="text-xs font-semibold uppercase tracking-[0.12em] text-[#1C3B2A] mb-3">
                          Key Curriculum Highlights
                        </h3>
                        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                          {course.highlights.map((h) => (
                            <div
                              key={h}
                              className="text-xs sm:text-[13px] bg-[#F7F6F0] border border-[#DCE6D8] px-3.5 py-3 rounded-xl text-[#10291D] font-medium flex items-start gap-2"
                            >
                              <Check className="w-4 h-4 text-[#C5A46D] shrink-0 mt-0.5" />
                              <span className="leading-snug">{h}</span>
                            </div>
                          ))}
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </Reveal>
            );
          })}
        </div>
      </section>

      {/* Balanced School Day */}
      <section className="py-16 sm:py-20 bg-white border-t border-[#DCE6D8]">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          <Reveal>
            <div className="max-w-xl mb-10 space-y-3">
              <div className="flex items-center gap-3">
                <span aria-hidden="true" className="w-8 h-[1px] bg-[#C5A46D]" />
                <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#1C3B2A]">
                  Daily Cadence
                </p>
              </div>
              <h2 className="font-display font-bold text-2xl sm:text-3xl text-[#10291D]">
                A Balanced School Day
              </h2>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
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
                  className="p-7 rounded-2xl bg-[#F7F6F0] border border-[#DCE6D8]"
                >
                  <div className="flex items-center justify-between mb-4">
                    <span className="w-10 h-10 rounded-xl bg-[#10291D] text-[#C5A46D] flex items-center justify-center">
                      <Clock className="w-4.5 h-4.5" />
                    </span>
                    <span className="font-mono text-xs text-[#C5A46D]">{slot.index}</span>
                  </div>
                  <h3 className="font-display font-bold text-[#10291D] text-base mb-2">
                    {slot.title}
                  </h3>
                  <p className="text-sm text-[#252B27]/80 leading-relaxed">{slot.desc}</p>
                </div>
              ))}
            </div>
          </Reveal>
        </div>
      </section>
    </div>
  );
}
