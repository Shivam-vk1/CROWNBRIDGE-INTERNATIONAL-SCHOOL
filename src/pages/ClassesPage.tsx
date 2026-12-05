import React from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowRight, Check, Clock } from 'lucide-react';
import PageHeader from '../components/PageHeader';
import { CLASSES_COURSES } from '../data/schoolData';

interface ClassesPageProps {
  onSelectClassForAdmission: (className: string) => void;
}

export default function ClassesPage({ onSelectClassForAdmission }: ClassesPageProps) {
  const navigate = useNavigate();

  return (
    <div>
      <PageHeader
        breadcrumb="Classes & Courses"
        eyebrow="Academic Continuum"
        title="Classes & Pedagogical Wings"
        description="From foundational early-childhood development to rigorous secondary preparation, our curriculum supports every stage with personalized mentorship and intellectual curiosity."
        highlights={[
          { label: 'Grades Offered', value: 'Pre-Nursery to Class 10' },
          { label: 'Pedagogical Wings', value: '4 Structured Stages' },
        ]}
      />

      <div className="py-10 sm:py-12 px-4 sm:px-6 lg:px-8 max-w-6xl mx-auto">
        {/* Class Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-10">
          {CLASSES_COURSES.map((course, idx) => (
            <div
              key={course.wing}
              className={`${idx % 2 === 0 ? 'bg-[#F1F7E9]' : 'bg-[#F5F6F4]'} p-7 rounded-2xl border border-[#E5EAE2] flex flex-col justify-between`}
            >
              <div>
                <div className="text-xs font-semibold text-[#4A992D] mb-1">
                  {course.classes}
                </div>
                <h2 className="text-xl font-display font-bold text-[#111A14] mb-2">
                  {course.wing}
                </h2>
                <p className="text-[#4B5550] text-sm leading-relaxed mb-5">{course.focus}</p>

                <div>
                  <h3 className="text-[11px] font-semibold text-[#647069] uppercase tracking-wider mb-2.5">
                    Key Curriculum Highlights
                  </h3>
                  <div className="space-y-2">
                    {course.highlights.map((h) => (
                      <div
                        key={h}
                        className="text-xs bg-white border border-[#E6ECE2] p-2.5 rounded-xl text-[#2B362F] flex items-center gap-2"
                      >
                        <Check className="w-3.5 h-3.5 text-[#4A992D] shrink-0" />
                        <span>{h}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              <div className="mt-6 pt-4 border-t border-[#111A14]/10">
                <button
                  type="button"
                  onClick={() => {
                    onSelectClassForAdmission(course.classes);
                    navigate('/admissions');
                  }}
                  className="w-full py-2.5 px-4 rounded-xl bg-[#111A14] hover:bg-[#1E2E24] text-white font-semibold text-xs transition-colors flex items-center justify-center gap-2 cursor-pointer"
                >
                  <span>Inquire for {course.classes}</span>
                  <ArrowRight className="w-3.5 h-3.5 text-[#9BE14B]" />
                </button>
              </div>
            </div>
          ))}
        </div>

        {/* Daily Schedule Overview */}
        <div className="bg-white p-7 rounded-2xl border border-[#E6ECE2]">
          <h2 className="text-xl font-display font-bold text-[#111A14] mb-5">
            A Balanced School Day
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
            {[
              {
                title: 'Morning Assembly & Academics',
                desc: 'Multilingual morning thought, core STEM concepts, language laboratories, and interactive problem solving.',
              },
              {
                title: 'Midday Nutrition & Activity',
                desc: 'Nutritious wholesome lunch, guided sports, robotics innovation time, and co-curricular fine arts.',
              },
              {
                title: 'Evening Prep (Hostellers)',
                desc: 'Supervised homework support, reading circles, recreational fitness, and values mentorship.',
              },
            ].map((slot) => (
              <div key={slot.title} className="p-5 rounded-2xl bg-[#F5F6F4]">
                <div className="font-display font-semibold text-[#111A14] text-sm mb-1.5 flex items-center gap-2">
                  <Clock className="w-4 h-4 text-[#4A992D] shrink-0" />
                  <span>{slot.title}</span>
                </div>
                <p className="text-xs text-[#4B5550] leading-relaxed">{slot.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
