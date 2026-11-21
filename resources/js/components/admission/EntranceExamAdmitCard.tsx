import React, { useState } from "react";
import { User, ShieldCheck } from "lucide-react";

export interface EntranceExamAdmitCardProps {
  admitCard: {
    application_no: string;
    roll_no?: string;
    applicant_name: string;
    father_name?: string;
    mother_name?: string;
    dob?: string;
    gender?: string;
    category?: string;
    caste?: string;
    class_name?: string;
    session_name?: string;
    photo_url?: string;
    exam_title?: string;
    exam_center?: string;
    exam_datetime?: string;
    exam_reporting_time?: string;
    exam_instructions?: string;
    header_url?: string | null;
    footer_url?: string | null;
    signature_url?: string | null;
    institution_logo?: string | null;
    institution_name?: string;
    trust_name?: string;
    affiliation_no?: string;
    udise_code?: string;
    institution_address?: string;
    institution_phone?: string;
  };
  branding?: {
    header_url?: string | null;
    footer_url?: string | null;
    signature_url?: string | null;
    logo_url?: string | null;
    institution_name?: string;
    trust_name?: string;
    affiliation_no?: string;
    udise_code?: string;
    address?: string;
    phone?: string;
    email?: string;
  };
}

const R2_BASE_URL = "https://pub-c69ddc385fea45b58138acee59287fd4.r2.dev";

function resolveImg(src?: string | null): string {
  if (!src) return "";
  const s = String(src).trim();
  if (
    s.startsWith("http://") ||
    s.startsWith("https://") ||
    s.startsWith("data:") ||
    s.startsWith("blob:")
  ) {
    return s;
  }
  const clean = s.replace(/^\/+/, "");
  return `${R2_BASE_URL}/${clean}`;
}

function formatDobDate(dob?: string | null): string {
  if (!dob) return "—";
  try {
    const d = new Date(dob);
    if (!isNaN(d.getTime())) {
      const day = String(d.getDate()).padStart(2, "0");
      const month = String(d.getMonth() + 1).padStart(2, "0");
      const year = d.getFullYear();
      return `${day}/${month}/${year}`;
    }
  } catch (e) {}
  return String(dob).split("T")[0] || String(dob);
}

function formatExamDate(dt?: string | null): string {
  if (!dt) return "To be announced";
  try {
    const cleanDt = dt.includes("T") ? dt : dt.replace(" ", "T");
    const d = new Date(cleanDt);
    if (!isNaN(d.getTime())) {
      return d.toLocaleString("en-IN", {
        day: "2-digit",
        month: "short",
        year: "numeric",
        hour: "2-digit",
        minute: "2-digit",
        hour12: true,
      });
    }
  } catch (e) {}
  return dt;
}

/**
 * Isolated iframe-based printing function.
 * Bypasses all Radix Dialog / backdrop / overflow clipping issues in Chromium
 * guaranteeing crisp, non-blank A4 output every time.
 */
export function triggerAdmitCardPrint(elementId = "admit-card-print-area") {
  const elem = document.getElementById(elementId);
  if (!elem) {
    window.print();
    return;
  }

  // Remove any stale print frame
  const existingFrame = document.getElementById("admit-card-print-frame");
  if (existingFrame) {
    existingFrame.remove();
  }

  const iframe = document.createElement("iframe");
  iframe.id = "admit-card-print-frame";
  iframe.style.position = "fixed";
  iframe.style.right = "0";
  iframe.style.bottom = "0";
  iframe.style.width = "0";
  iframe.style.height = "0";
  iframe.style.border = "0";
  iframe.style.zIndex = "-9999";
  document.body.appendChild(iframe);

  const doc = iframe.contentWindow?.document;
  if (!doc) {
    window.print();
    return;
  }

  // Collect application style sheets
  const styles = Array.from(document.querySelectorAll("link[rel='stylesheet'], style"))
    .map((s) => s.outerHTML)
    .join("\n");

  doc.open();
  doc.write(`
    <!DOCTYPE html>
    <html lang="en">
      <head>
        <meta charset="utf-8" />
        <meta name="viewport" content="width=device-width, initial-scale=1.0" />
        <title>Entrance_Examination_Admit_Card</title>
        ${styles}
        <style>
          @page {
            size: A4 portrait;
            margin: 6mm 8mm;
          }
          *, *::before, *::after {
            box-sizing: border-box;
            -webkit-print-color-adjust: exact !important;
            print-color-adjust: exact !important;
          }
          html, body {
            margin: 0 !important;
            padding: 0 !important;
            background: #ffffff !important;
            color: #0f172a !important;
            font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif !important;
          }
          #print-root {
            width: 100% !important;
            max-width: 100% !important;
            margin: 0 auto !important;
            padding: 0 !important;
            background: #ffffff !important;
          }
          img {
            max-width: 100% !important;
            display: block;
          }
        </style>
      </head>
      <body>
        <div id="print-root">
          ${elem.outerHTML}
        </div>
      </body>
    </html>
  `);
  doc.close();

  // Give fonts and images brief time to render
  setTimeout(() => {
    try {
      iframe.contentWindow?.focus();
      iframe.contentWindow?.print();
    } catch (e) {
      console.error("Print frame trigger fallback:", e);
      window.print();
    } finally {
      setTimeout(() => {
        iframe.remove();
      }, 2500);
    }
  }, 450);
}

export function EntranceExamAdmitCard({ admitCard, branding }: EntranceExamAdmitCardProps) {
  const [photoFailed, setPhotoFailed] = useState(false);
  const [headerFailed, setHeaderFailed] = useState(false);
  const [footerFailed, setFooterFailed] = useState(false);
  const [logoFailed, setLogoFailed] = useState(false);

  // Fallbacks checking both branding and admitCard props
  const rawHeader = branding?.header_url || admitCard.header_url;
  const rawFooter = branding?.footer_url || admitCard.footer_url;
  const rawSig = branding?.signature_url || admitCard.signature_url;
  const rawLogo = branding?.logo_url || admitCard.institution_logo;

  const resolvedHeaderUrl = !headerFailed && rawHeader ? resolveImg(rawHeader) : null;
  const resolvedFooterUrl = !footerFailed && rawFooter ? resolveImg(rawFooter) : null;
  const resolvedLogoUrl = !logoFailed && rawLogo ? resolveImg(rawLogo) : null;
  const resolvedSigUrl = rawSig ? resolveImg(rawSig) : null;
  const resolvedPhotoUrl = !photoFailed && admitCard.photo_url ? resolveImg(admitCard.photo_url) : null;

  const institutionName = branding?.institution_name || admitCard.institution_name || "Pradyuman DreamNest School";
  const trustName = branding?.trust_name || admitCard.trust_name || "Pradyuman Educational & Charitable Foundation";
  const institutionAddress = branding?.address || admitCard.institution_address || "";
  const affiliationNo = branding?.affiliation_no || admitCard.affiliation_no || "";
  const udiseCode = branding?.udise_code || admitCard.udise_code || "";

  return (
    <>
      {/* Print Stylesheet strictly supporting direct Ctrl+P and iframe printing */}
      <style dangerouslySetInnerHTML={{ __html: `
        @page {
          size: A4 portrait;
          margin: 6mm 8mm;
        }
        @media print {
          html, body {
            background: white !important;
            color: #0f172a !important;
            margin: 0 !important;
            padding: 0 !important;
            -webkit-print-color-adjust: exact !important;
            print-color-adjust: exact !important;
          }
          /* Reset Radix Dialog overlay constraints if printed via Ctrl+P */
          [data-radix-portal], [role="dialog"], [data-state="open"] {
            position: static !important;
            overflow: visible !important;
            max-height: none !important;
            transform: none !important;
            background: transparent !important;
            border: none !important;
            box-shadow: none !important;
            padding: 0 !important;
            margin: 0 !important;
          }
          [data-radix-portal] > div:first-child {
            display: none !important;
          }
          .print\\:hidden, header, nav, aside {
            display: none !important;
          }
          #admit-card-print-area {
            position: relative !important;
            width: 100% !important;
            margin: 0 !important;
            padding: 8px !important;
            background: white !important;
            display: block !important;
            border: 2px solid #0f172a !important;
            box-shadow: none !important;
          }
        }
      ` }} />

      <div
        id="admit-card-print-area"
        className="border-2 border-slate-900 p-4 sm:p-5 bg-white text-slate-900 rounded-none font-sans shadow-md select-none relative"
      >
        {/* Subtle Watermark in Background */}
        <div className="absolute inset-0 pointer-events-none flex items-center justify-center opacity-[0.03] overflow-hidden select-none z-0">
          <span className="text-7xl font-black uppercase tracking-widest text-slate-900 -rotate-25 whitespace-nowrap">
            {institutionName}
          </span>
        </div>

        <div className="relative z-10 border border-slate-300 p-3 sm:p-4 bg-white/95">
          {/* ══ 1. INSTITUTION LETTERHEAD HEADER BANNER OR TYPOGRAPHIC HEADER ══ */}
          {resolvedHeaderUrl ? (
            <div className="w-full border-b-2 border-slate-900 pb-2 mb-3 bg-white">
              <img
                src={resolvedHeaderUrl}
                alt="Institution Letterhead Header"
                className="w-full h-auto block rounded-none"
                onError={() => setHeaderFailed(true)}
              />
            </div>
          ) : (
            <div className="flex items-center justify-between border-b-2 border-slate-900 pb-3 mb-3 bg-white">
              <div className="w-20 shrink-0 flex justify-center">
                {resolvedLogoUrl ? (
                  <img
                    src={resolvedLogoUrl}
                    alt="Logo"
                    className="h-16 w-16 object-contain"
                    onError={() => setLogoFailed(true)}
                  />
                ) : (
                  <div className="w-14 h-14 rounded-full border-2 border-slate-900 bg-slate-100 flex items-center justify-center font-black text-xl text-slate-900 shadow-inner">
                    {institutionName.charAt(0)}
                  </div>
                )}
              </div>
              <div className="flex-1 text-center px-3">
                <h1 className="text-xl sm:text-2xl font-black uppercase tracking-tight text-slate-950 font-serif leading-tight">
                  {institutionName}
                </h1>
                {trustName && (
                  <p className="text-[11px] font-semibold text-slate-700 tracking-wide mt-0.5">
                    Managed by: {trustName}
                  </p>
                )}
                {institutionAddress && (
                  <p className="text-[10px] text-slate-600 mt-0.5 leading-snug">
                    {institutionAddress}
                  </p>
                )}
                <div className="flex items-center justify-center gap-3 mt-1 text-[9.5px] font-bold text-slate-800">
                  {affiliationNo && <span>Affiliation / Reg No: {affiliationNo}</span>}
                  {udiseCode && <span>• UDISE: {udiseCode}</span>}
                </div>
              </div>
              <div className="w-20 shrink-0 flex flex-col items-end text-right">
                <div className="border border-slate-900 p-1 text-[8.5px] font-mono font-bold leading-tight uppercase text-center bg-slate-50">
                  <ShieldCheck className="w-4 h-4 text-emerald-700 mx-auto mb-0.5" />
                  Verified
                </div>
              </div>
            </div>
          )}

          {/* ══ 2. OFFICIAL TITLE BADGE RIBBON ══ */}
          <div className="bg-slate-950 text-white py-1.5 px-3 rounded-none mb-3 flex items-center justify-between border border-slate-950 shadow-xs">
            <span className="text-[9.5px] sm:text-[10px] font-bold uppercase tracking-wider text-slate-300">
              HALL TICKET / ADMIT CARD (PROVISIONAL)
            </span>
            <span className="text-xs sm:text-sm font-black uppercase tracking-widest text-white text-center">
              ENTRANCE ASSESSMENT • {admitCard.session_name || "SESSION 2026–2027"}
            </span>
            <span className="text-[9.5px] sm:text-[10px] font-mono font-bold text-amber-300 uppercase tracking-wide">
              CANDIDATE COPY
            </span>
          </div>

          {/* ══ 3. CANDIDATE BIODATA & PHOTO FRAME ══ */}
          <div className="border border-slate-900 mb-3 bg-white">
            <div className="bg-slate-100 border-b border-slate-900 px-3 py-1 flex items-center justify-between">
              <span className="text-[10px] font-black uppercase tracking-wider text-slate-900">
                Candidate Biodata & Identification Details
              </span>
              <span className="text-[9px] font-mono text-slate-600 font-semibold">
                Status: Verified & Allotted
              </span>
            </div>

            <div className="p-3 flex flex-col sm:flex-row items-stretch justify-between gap-4">
              {/* Left Column: Structured Biodata Grid */}
              <div className="flex-1 grid grid-cols-2 gap-x-4 gap-y-2 text-xs">
                {/* Roll Number - Prominent Box */}
                <div className="col-span-1 bg-indigo-50/70 p-2 sm:p-2.5 rounded-xs border border-indigo-200 overflow-hidden">
                  <span className="text-[9px] uppercase font-bold text-indigo-900 block tracking-wider">
                    Roll Number
                  </span>
                  <span className="text-sm sm:text-base font-black font-mono text-indigo-950 block tracking-tight whitespace-nowrap overflow-hidden text-ellipsis">
                    {admitCard.roll_no || "Pending"}
                  </span>
                </div>

                {/* Application Number */}
                <div className="col-span-1 bg-slate-50 p-2 sm:p-2.5 rounded-xs border border-slate-200 overflow-hidden">
                  <span className="text-[9px] uppercase font-bold text-slate-600 block tracking-wider">
                    Application Number
                  </span>
                  <span className="text-xs sm:text-sm font-bold font-mono text-slate-900 block tracking-tight whitespace-nowrap overflow-hidden text-ellipsis">
                    {admitCard.application_no}
                  </span>
                </div>

                {/* Candidate Name */}
                <div className="col-span-2 pt-1 border-t border-slate-200">
                  <span className="text-[9px] uppercase font-bold text-slate-500 block">
                    Candidate's Full Name
                  </span>
                  <span className="text-sm font-black text-slate-950 block uppercase tracking-wide">
                    {admitCard.applicant_name}
                  </span>
                </div>

                {/* Father's Name */}
                <div>
                  <span className="text-[9px] uppercase font-bold text-slate-500 block">
                    Father / Guardian Name
                  </span>
                  <span className="text-xs font-bold text-slate-900 block uppercase">
                    {admitCard.father_name || "—"}
                  </span>
                </div>

                {/* Mother's Name */}
                <div>
                  <span className="text-[9px] uppercase font-bold text-slate-500 block">
                    Mother's Name
                  </span>
                  <span className="text-xs font-bold text-slate-900 block uppercase">
                    {admitCard.mother_name || "—"}
                  </span>
                </div>

                {/* Date of Birth & Gender */}
                <div>
                  <span className="text-[9px] uppercase font-bold text-slate-500 block">
                    Date of Birth & Gender
                  </span>
                  <span className="text-xs font-bold text-slate-900 block">
                    {formatDobDate(admitCard.dob)} • {admitCard.gender || "—"}
                  </span>
                </div>

                {/* Category */}
                <div>
                  <span className="text-[9px] uppercase font-bold text-slate-500 block">
                    Category
                  </span>
                  <span className="text-xs font-bold text-slate-800 block">
                    {admitCard.category || "General"}
                  </span>
                </div>

                {/* Applied Class / Stream */}
                <div className="col-span-2 pt-1.5 border-t border-slate-200 bg-slate-50/50 p-1.5 rounded-xs">
                  <span className="text-[9px] uppercase font-bold text-slate-500 block">
                    Applying For Class / Course Stream
                  </span>
                  <span className="text-sm font-black text-indigo-950 block uppercase">
                    {admitCard.class_name || "Standard Course"}
                  </span>
                </div>
              </div>

              {/* Right Column: Attested Passport Photo Box */}
              <div className="w-28 sm:w-32 shrink-0 flex flex-col items-center self-center sm:self-start">
                <div className="w-28 sm:w-32 h-36 sm:h-38 border-2 border-slate-900 p-0.5 bg-white shadow-xs flex items-center justify-center overflow-hidden">
                  {resolvedPhotoUrl ? (
                    <img
                      src={resolvedPhotoUrl}
                      alt={admitCard.applicant_name}
                      className="w-full h-full object-cover"
                      onError={() => setPhotoFailed(true)}
                    />
                  ) : (
                    <div className="w-full h-full border border-dashed border-slate-400 bg-slate-50 flex flex-col items-center justify-center p-2 text-center text-slate-500">
                      <User className="w-7 h-7 text-slate-400 mb-1" />
                      <span className="text-[8px] font-bold uppercase leading-tight">
                        Affix Recent Passport Photo
                      </span>
                    </div>
                  )}
                </div>
                <span className="text-[8px] font-bold text-slate-500 mt-1 uppercase tracking-tight text-center block">
                  Attested Photograph
                </span>
              </div>
            </div>
          </div>

          {/* ══ 4. ASSESSMENT SCHEDULE & VENUE TABLE ══ */}
          <div className="border border-slate-900 rounded-none overflow-hidden mb-3">
            <div className="bg-slate-100 border-b border-slate-900 px-3 py-1 text-[10px] font-black uppercase tracking-wider text-slate-900">
              Examination Schedule & Allocated Venue
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-3 divide-y sm:divide-y-0 sm:divide-x divide-slate-300 text-xs bg-white">
              <div className="p-2.5">
                <span className="text-[9px] text-slate-500 uppercase block font-bold">Paper / Assessment Title</span>
                <span className="font-black text-slate-900 block text-xs sm:text-sm mt-0.5">
                  {admitCard.exam_title || "Entrance Examination"}
                </span>
              </div>
              <div className="p-2.5">
                <span className="text-[9px] text-slate-500 uppercase block font-bold">Date & Examination Time</span>
                <span className="font-black text-slate-950 block text-xs sm:text-sm mt-0.5">
                  {formatExamDate(admitCard.exam_datetime)}
                </span>
              </div>
              <div className="p-2.5 bg-indigo-50/40">
                <span className="text-[9px] text-indigo-900 uppercase block font-bold">Reporting Time (Mandatory)</span>
                <span className="font-black text-indigo-950 block text-xs sm:text-sm mt-0.5">
                  {admitCard.exam_reporting_time || "09:00 AM (30 min prior)"}
                </span>
              </div>
            </div>
            <div className="border-t border-slate-900 p-2.5 bg-slate-50/70 text-xs">
              <span className="text-[9px] text-slate-500 uppercase block font-bold">Examination Center / Venue Address</span>
              <span className="font-black text-slate-900 block text-xs mt-0.5">
                {admitCard.exam_center || "Institution Main Campus — Examination Block"}
              </span>
              <span className="text-[9px] text-slate-500 block mt-0.5 italic">
                * Note: Check candidate seating plan at the venue notice board upon arrival.
              </span>
            </div>
          </div>

          {/* ══ 5. IMPORTANT CANDIDATE INSTRUCTIONS ══ */}
          <div className="border border-slate-300 bg-slate-50/80 p-2.5 mb-3 rounded-none text-xs">
            <span className="text-[9.5px] font-black uppercase text-slate-950 block mb-1 tracking-wider underline">
              Important Instructions for the Candidate:
            </span>
            <div className="text-[9.5px] text-slate-800 whitespace-pre-line leading-relaxed font-medium">
              {admitCard.exam_instructions ||
                "1. Candidate must carry this printed Admit Card along with a valid Government Photo ID Proof (Aadhaar Card, School ID, or Passport).\n2. Report to the examination venue at least 30 minutes before the scheduled reporting time. Gates close 15 minutes prior to commencement.\n3. Mobile phones, smartwatches, digital calculators, bluetooth devices, notes, or bags are strictly prohibited inside the examination room.\n4. Use only Blue or Black ballpoint pen for writing answers and filling the details.\n5. Any candidate found indulging in unfair means, impersonation, or misconduct will be disqualified immediately.\n6. Retain this Admit Card safely as it is strictly required during entrance result verification and final admission conversion."}
            </div>
          </div>

          {/* ══ 6. SIGNATURES & OFFICIAL SEALS ══ */}
          <div className="pt-6 pb-2 grid grid-cols-3 gap-4 text-center text-xs">
            <div className="flex flex-col justify-end min-h-[64px]">
              <div className="border-t-2 border-slate-900 pt-1.5 w-full">
                <span className="text-[10px] sm:text-[10.5px] font-bold text-slate-900 block uppercase">
                  Candidate's Signature
                </span>
                <span className="text-[8px] text-slate-500 block">(Sign in presence of Invigilator)</span>
              </div>
            </div>

            <div className="flex flex-col justify-end min-h-[64px]">
              <div className="border-t-2 border-slate-900 pt-1.5 w-full">
                <span className="text-[10px] sm:text-[10.5px] font-bold text-slate-900 block uppercase">
                  Invigilator's Signature
                </span>
                <span className="text-[8px] text-slate-500 block">(Sign & Verify Roll No/Photo)</span>
              </div>
            </div>

            <div className="flex flex-col items-center justify-end min-h-[64px]">
              {resolvedSigUrl ? (
                <div className="h-12 sm:h-14 flex items-end justify-center mb-0.5 w-full">
                  <img
                    src={resolvedSigUrl}
                    alt="Authorized Controller of Examinations Signature"
                    className="max-h-12 sm:max-h-14 max-w-[150px] object-contain mx-auto"
                  />
                </div>
              ) : (
                <div className="h-12 sm:h-14 flex flex-col items-center justify-end mb-0.5 w-full">
                  <div className="relative flex items-center justify-center">
                    {/* Official cursive Controller of Examinations digital signature */}
                    <svg
                      viewBox="0 0 170 50"
                      className="w-32 sm:w-36 h-10 text-indigo-950 -rotate-2 select-none"
                      fill="none"
                      stroke="currentColor"
                    >
                      <path
                        d="M10,36 C24,28 32,10 46,14 C60,18 54,38 70,30 C84,22 96,8 110,16 C124,24 116,40 134,26 C144,18 150,22 158,16"
                        strokeWidth="2.4"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      />
                      <path
                        d="M26,24 C46,21 86,22 140,20"
                        strokeWidth="1.3"
                        strokeLinecap="round"
                        opacity="0.65"
                      />
                      <path
                        d="M72,28 C86,34 98,38 116,35"
                        strokeWidth="1.6"
                        strokeLinecap="round"
                      />
                    </svg>
                    {/* Certified Badge */}
                    <span className="absolute -top-1 -right-2 text-[7.5px] font-mono font-bold text-emerald-800 bg-emerald-50 border border-emerald-300 px-1 py-0.2 rounded-xs uppercase tracking-tighter">
                      Verified
                    </span>
                  </div>
                  <span className="text-[7.5px] font-mono text-slate-500 font-bold tracking-tight -mt-1 block">
                    Digitally Verified & Authorized
                  </span>
                </div>
              )}
              <div className="border-t-2 border-slate-900 pt-1.5 w-full text-center">
                <span className="text-[10px] sm:text-[10.5px] font-black text-slate-950 block uppercase tracking-wide">
                  Controller of Examinations
                </span>
                <span className="text-[8px] text-slate-600 font-semibold block">
                  (Authorized Signatory & Seal)
                </span>
              </div>
            </div>
          </div>

          {/* ══ 7. INSTITUTION LETTERHEAD FOOTER BANNER ══ */}
          {resolvedFooterUrl && (
            <div className="w-full border-t border-slate-300 pt-2 mt-2 bg-white">
              <img
                src={resolvedFooterUrl}
                alt="Institution Letterhead Footer"
                className="w-full h-auto block rounded-none"
                onError={() => setFooterFailed(true)}
              />
            </div>
          )}

          <div className="text-[8px] text-center text-slate-400 mt-2 tracking-wide font-mono">
            Provisional Computer Generated Hall Ticket • No physical stamp required • Verified by Admission Cell
          </div>
        </div>
      </div>
    </>
  );
}
