import React from "react";

export interface AdmitCardScheduleItem {
  id?: number | string;
  subject_name: string;
  sitting?: string; // e.g. "1st", "2nd"
  exam_date?: string; // e.g. "16-09-2026"
  day?: string; // e.g. "WEDNESDAY"
  timing?: string; // e.g. "09:30 A.M TO 11:30 A.M"
}

export interface GurukulAdmitCardProps {
  institution?: {
    name?: string;
    code?: string;
    reg_no?: string;
    affiliation_no?: string;
    address?: string;
    trust?: string;
    contact?: string;
    email?: string;
    website?: string;
    logo_url?: string;
    established_year?: string | number;
    receipt_header?: string | null;
    receipt_footer?: string | null;
    authorized_signature?: string | null;
    admit_card_instructions?: string | null;
  };
  student?: {
    student_id?: string;
    name?: string;
    father_name?: string;
    mother_name?: string;
    dob?: string;
    roll_no?: string;
    reg_no?: string;
    admission_no?: string;
    class_name?: string;
    section?: string;
    photo_url?: string;
  };
  exam?: {
    name?: string;
    session?: { name?: string };
    term?: { name?: string };
  };
  schedules?: AdmitCardScheduleItem[];
}

const DEFAULT_INSTRUCTIONS: string[] = [
  "Check the exam timetable carefully.",
  "Students must bring the Admit Card and show it to the invigilator(s) on duty and should preserve it for future requirements.",
  "Calculator, Digital Watch, or any Electronic Device is NOT ALLOWED.",
  "Arrive at the School at least 15 minutes before the start of the Examination.",
  "Student is barred from entering the examination hall 15 minutes after the written examination starts.",
  "Ensure that you use the washroom before arriving for your exam as you will not be permitted to leave during the first hour.",
  "Normally, you are required to answer questions using Pencil (KIDS TO STD-II), BLUE or BLACK INK PEN (STD-III to STD-VIII).",
  "Keep your eyes on your own paper. Remember, copying is cheating!",
  "You must remain silent until after you have exited the school building.",
  "When the exam ends the Invigilator calls \"TIME IS OVER. PENS, PENCILS DOWN\".",
  "If you have any difficulty with the exam paper, raise your hand and wait for the invigilator to respond.",
  "Make sure that you are prepared for the exam. Have your pen(s), pencil(s), pencil sharpener, extra lead(s) or refill(s), and your eraser available and ready.",
];

export function GurukulAdmitCard({
  institution,
  student,
  exam,
  schedules = [],
}: GurukulAdmitCardProps) {
  const inst = institution || {};
  const stud = student || {};
  const ex = exam || {};

  const schoolName = inst.name || "INSTITUTION NAME";
  const schoolAddress = inst.address || "";
  const schoolTrust = inst.trust || "";
  const contactNo = inst.contact
    ? inst.contact.startsWith("Contact")
      ? inst.contact
      : `Contact: ${inst.contact}`
    : "";
  const email = inst.email || "";
  const logoUrl = inst.logo_url || "";
  const regNo = inst.reg_no || inst.affiliation_no || "";
  const estdYear = inst.established_year ? `ESTD. ${inst.established_year}` : "";
  const receiptHeader = inst.receipt_header || "";
  const receiptFooter = inst.receipt_footer || "";
  const authorizedSignature = inst.authorized_signature || "";

  const examTitle = ex.name ? ex.name.toUpperCase() : "EXAMINATION";
  const sessionName = ex.session?.name || "";
  const termName = ex.term?.name || "";

  const studentName = stud.name || "—";
  const fatherName = stud.father_name || "—";
  const motherName = stud.mother_name || "—";
  const dob = stud.dob || "—";
  const studentId = stud.student_id || stud.admission_no || stud.reg_no || "—";
  const className = stud.class_name || "—";
  const sectionName = stud.section || "—";
  const rollNo = stud.roll_no || "—";

  // Parse instructions from settings or fallback to defaults
  const customLines = (inst.admit_card_instructions || "")
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter(Boolean);

  const instructionLines = customLines.length > 0 ? customLines : DEFAULT_INSTRUCTIONS;

  // Helper to render superscript for sitting (1st -> 1st)
  const renderSitting = (sittingStr?: string) => {
    if (!sittingStr) {
      return (
        <span>
          1<sup>st</sup>
        </span>
      );
    }
    const match = sittingStr.match(/^(\d+)(st|nd|rd|th)$/i);
    if (match) {
      return (
        <span>
          {match[1]}
          <sup>{match[2].toLowerCase()}</sup>
        </span>
      );
    }
    return <span>{sittingStr}</span>;
  };

  return (
    <div className="printable-marksheet w-full max-w-[210mm] mx-auto bg-white text-slate-900 font-sans text-xs leading-snug select-none border-2 border-slate-900 shadow-sm print:shadow-none print:min-h-[277mm] flex flex-col">
      {/* Inner frame */}
      <div className="border border-slate-400 m-1 flex-1 flex flex-col">
        {/* Header Section: Use Receipt Header Banner if configured, else Official Institution Header */}
        {receiptHeader ? (
          <div className="w-full border-b-2 border-slate-900 bg-white">
            <img
              src={receiptHeader}
              alt={schoolName}
              className="w-full h-auto max-h-32 object-contain mx-auto block"
            />
          </div>
        ) : (
          <div className="px-4 pt-2.5 pb-2 border-b-2 border-slate-900 bg-white">
            {(estdYear || regNo) && (
              <div className="flex justify-between items-center text-[10px] font-bold text-slate-700 tracking-wide mb-1">
                <span>{estdYear}</span>
                <span>{regNo ? `AFFILIATION / REG. NO: ${regNo}` : ""}</span>
              </div>
            )}
            <div className="flex items-center justify-between gap-3">
              <div className="w-16 flex-shrink-0 flex justify-center">
                {logoUrl ? (
                  <img
                    src={logoUrl}
                    alt="Institution Logo"
                    className="h-14 w-14 object-contain"
                  />
                ) : (
                  <div className="w-14 h-14 rounded-full border-2 border-slate-900 flex items-center justify-center font-serif font-bold text-xl text-slate-900 bg-slate-50">
                    {schoolName.charAt(0)}
                  </div>
                )}
              </div>

              <div className="flex-1 text-center">
                <h1 className="text-xl sm:text-2xl font-black tracking-wide font-serif text-slate-900 uppercase leading-tight">
                  {schoolName}
                </h1>
                {schoolTrust && (
                  <p className="text-[10px] font-semibold text-slate-600 uppercase tracking-wider mt-0.5">
                    {schoolTrust}
                  </p>
                )}
                {schoolAddress && (
                  <p className="text-[10.5px] font-medium text-slate-800 mt-0.5">
                    {schoolAddress}
                  </p>
                )}
                {(contactNo || email) && (
                  <p className="text-[10px] font-semibold text-slate-700 mt-0.5">
                    {[contactNo, email ? `Email: ${email}` : ""].filter(Boolean).join("  |  ")}
                  </p>
                )}
              </div>

              <div className="w-16 flex-shrink-0" />
            </div>
          </div>
        )}

        {/* Exam Title Banner - Light & Ink-Friendly */}
        <div className="bg-slate-100 text-slate-900 text-center py-2 px-3 border-b-2 border-slate-800">
          <h2 className="text-sm sm:text-base font-extrabold uppercase tracking-widest text-slate-900">
            {examTitle} — ADMIT CARD / HALL TICKET
          </h2>
          {(sessionName || termName) && (
            <p className="text-[10.5px] font-semibold tracking-wider text-slate-600 uppercase mt-0.5">
              {[sessionName ? `ACADEMIC SESSION: ${sessionName}` : "", termName ? `TERM: ${termName}` : ""]
                .filter(Boolean)
                .join("  •  ")}
            </p>
          )}
        </div>

        {/* Body Content */}
        <div className="p-3 space-y-3 flex-1 flex flex-col">
          {/* Student Details & Photo */}
          <div className="flex items-stretch border border-slate-800 rounded-sm overflow-hidden">
            <div className="flex-1 divide-y divide-slate-300 border-r border-slate-800">
              <div className="grid grid-cols-12">
                <div className="col-span-3 bg-slate-100 font-bold px-2.5 py-1.5 border-r border-slate-300 uppercase text-[10.5px] text-slate-700">
                  Student Name
                </div>
                <div className="col-span-9 px-2.5 py-1.5 font-extrabold uppercase text-[11.5px] text-slate-900">
                  {studentName}
                </div>
              </div>

              <div className="grid grid-cols-12">
                <div className="col-span-3 bg-slate-100 font-bold px-2.5 py-1.5 border-r border-slate-300 uppercase text-[10.5px] text-slate-700">
                  Student ID
                </div>
                <div className="col-span-4 px-2.5 py-1.5 font-bold border-r border-slate-300 uppercase text-[11px]">
                  {studentId}
                </div>
                <div className="col-span-2 bg-slate-100 font-bold px-2 py-1.5 border-r border-slate-300 uppercase text-[10.5px] text-slate-700">
                  DOB
                </div>
                <div className="col-span-3 px-2.5 py-1.5 font-bold uppercase text-[11px]">
                  {dob}
                </div>
              </div>

              <div className="grid grid-cols-12">
                <div className="col-span-3 bg-slate-100 font-bold px-2.5 py-1.5 border-r border-slate-300 uppercase text-[10.5px] text-slate-700">
                  Class &amp; Sec
                </div>
                <div className="col-span-4 px-2.5 py-1.5 font-bold border-r border-slate-300 uppercase text-[11px]">
                  {className} {sectionName && sectionName !== "—" ? `(${sectionName})` : ""}
                </div>
                <div className="col-span-2 bg-slate-100 font-bold px-2 py-1.5 border-r border-slate-300 uppercase text-[10.5px] text-slate-700">
                  Roll No.
                </div>
                <div className="col-span-3 px-2.5 py-1.5 font-extrabold uppercase text-[11px]">
                  {rollNo}
                </div>
              </div>

              <div className="grid grid-cols-12">
                <div className="col-span-3 bg-slate-100 font-bold px-2.5 py-1.5 border-r border-slate-300 uppercase text-[10.5px] text-slate-700">
                  Father&apos;s Name
                </div>
                <div className="col-span-9 px-2.5 py-1.5 font-bold uppercase text-[11px]">
                  {fatherName}
                </div>
              </div>

              <div className="grid grid-cols-12">
                <div className="col-span-3 bg-slate-100 font-bold px-2.5 py-1.5 border-r border-slate-300 uppercase text-[10.5px] text-slate-700">
                  Mother&apos;s Name
                </div>
                <div className="col-span-9 px-2.5 py-1.5 font-bold uppercase text-[11px]">
                  {motherName}
                </div>
              </div>
            </div>

            {/* Passport Photo Box */}
            <div className="w-32 flex-shrink-0 flex flex-col items-center justify-center p-1.5 bg-slate-50/50">
              {stud.photo_url ? (
                <img
                  src={stud.photo_url}
                  alt={studentName}
                  className="w-24 h-28 object-cover border border-slate-400 rounded-sm"
                />
              ) : (
                <div className="w-24 h-28 border border-dashed border-slate-500 rounded-sm flex items-center justify-center p-2 text-center bg-white">
                  <span className="text-[8.5px] font-bold leading-snug text-slate-500 uppercase">
                    Affix Recent Passport Photo
                  </span>
                </div>
              )}
            </div>
          </div>

          {/* Examination Schedule Table */}
          <div>
            <div className="flex items-center justify-between mb-1">
              <h3 className="font-extrabold uppercase tracking-wider text-[11px] text-slate-900">
                Examination Schedule
              </h3>
              <span className="text-[9.5px] font-semibold text-slate-500 uppercase">
                Total Papers: {schedules.length}
              </span>
            </div>

            <table className="w-full border-collapse border border-slate-800 text-[10.5px]">
              <thead>
                <tr className="bg-slate-100 text-slate-900 font-extrabold border-b border-slate-800">
                  <th className="border border-slate-400 px-2 py-1.5 text-center w-[6%] uppercase">#</th>
                  <th className="border border-slate-400 px-2.5 py-1.5 text-left w-[34%] uppercase">Subject</th>
                  <th className="border border-slate-400 px-2 py-1.5 text-center w-[10%] uppercase">Sitting</th>
                  <th className="border border-slate-400 px-2 py-1.5 text-center w-[15%] uppercase">Exam Date</th>
                  <th className="border border-slate-400 px-2 py-1.5 text-center w-[14%] uppercase">Day</th>
                  <th className="border border-slate-400 px-2 py-1.5 text-center w-[21%] uppercase">Timing</th>
                </tr>
              </thead>
              <tbody>
                {schedules.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="border border-slate-300 py-3 text-center text-slate-500 italic">
                      No exam schedule configured for this class.
                    </td>
                  </tr>
                ) : (
                  schedules.map((item, index) => {
                    const isSecondSitting =
                      item.sitting?.toLowerCase().includes("2") || item.sitting === "2nd";
                    return (
                      <tr
                        key={item.id ?? index}
                        className={index % 2 === 1 ? "bg-slate-50/70" : "bg-white"}
                      >
                        <td className="border border-slate-300 px-2 py-1 text-center font-semibold text-slate-600">
                          {index + 1}
                        </td>
                        <td className="border border-slate-300 px-2.5 py-1 font-bold uppercase text-slate-900">
                          {item.subject_name}
                        </td>
                        <td
                          className={`border border-slate-300 px-2 py-1 text-center font-bold ${
                            isSecondSitting ? "bg-slate-200/70" : ""
                          }`}
                        >
                          {renderSitting(item.sitting)}
                        </td>
                        <td className="border border-slate-300 px-2 py-1 text-center font-bold tabular-nums">
                          {item.exam_date}
                        </td>
                        <td className="border border-slate-300 px-2 py-1 text-center font-semibold uppercase text-slate-700">
                          {item.day}
                        </td>
                        <td
                          className={`border border-slate-300 px-2 py-1 text-center font-bold tabular-nums ${
                            isSecondSitting ? "bg-slate-200/70" : ""
                          }`}
                        >
                          {item.timing}
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>

          {/* General / Examination Instructions */}
          <div className="border border-slate-400 rounded-sm bg-slate-50/50 p-2.5">
            <div className="flex flex-wrap items-baseline justify-between gap-1 border-b border-slate-300 pb-1 mb-1.5">
              <h4 className="font-extrabold text-[10.5px] uppercase tracking-wide text-slate-900">
                General / Examination Instructions for Students
              </h4>
              <span className="text-[9px] italic text-slate-600">
                In case of any discrepancy in the hall ticket, please contact the school office immediately.
              </span>
            </div>

            <ol className="text-[9px] leading-snug text-slate-800 space-y-0.5 list-none">
              {instructionLines.map((line, idx) => {
                const hasNumberPrefix = /^\d+[.)]\s*/.test(line);
                return (
                  <li key={idx}>
                    {hasNumberPrefix ? line : `${idx + 1}. ${line}`}
                  </li>
                );
              })}
            </ol>
          </div>

          {/* Signature Section (Bottom - fills remaining A4 space cleanly) */}
          <div className="mt-auto grid grid-cols-3 gap-4 pt-8 pb-2 px-2 border-t border-slate-300 items-end">
            <div className="text-center">
              <div className="h-16" />
              <div className="border-t border-slate-700 pt-1 text-[10.5px] font-bold uppercase text-slate-800 mx-4">
                Class Teacher
              </div>
            </div>

            <div className="text-center">
              <div className="h-16 flex items-center justify-center">
                <span className="text-[9px] font-semibold uppercase tracking-widest text-slate-400">
                  Official Seal
                </span>
              </div>
              <div className="border-t border-slate-700 pt-1 text-[10.5px] font-bold uppercase text-slate-800 mx-6">
                School Seal
              </div>
            </div>

            <div className="text-center">
              <div className="h-16 flex items-end justify-center pb-0.5">
                {authorizedSignature ? (
                  <img
                    src={authorizedSignature}
                    alt="Principal Signature"
                    className="max-h-14 max-w-[160px] object-contain mx-auto"
                  />
                ) : null}
              </div>
              <div className="border-t border-slate-700 pt-1 text-[10.5px] font-bold uppercase text-slate-900 mx-4">
                Principal
              </div>
            </div>
          </div>
        </div>

        {/* Footer Section: Use Receipt Footer Banner if configured, else Official Footer Strip */}
        {receiptFooter ? (
          <div className="w-full border-t border-slate-400 bg-white">
            <img
              src={receiptFooter}
              alt="Footer"
              className="w-full h-auto max-h-24 object-contain mx-auto block"
            />
          </div>
        ) : (
          <div className="border-t border-slate-300 bg-slate-50 px-4 py-1.5 flex items-center justify-between text-[9px] text-slate-600">
            <span>{schoolName}</span>
            <span>Computer-generated Admit Card • Must be carried to every exam</span>
          </div>
        )}
      </div>
    </div>
  );
}
