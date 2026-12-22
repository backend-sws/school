import React, { forwardRef, useEffect, useState } from "react";
import { ID_CARD_PLACEHOLDER, EMPTY_CARD_DATA, getCardDetailsHeaderLabel } from "@/constants/idCard/editorConfig";
import { ID_CARD_CONTENT } from "@/constants/idCard/formConfig";
import { cn } from "@/lib/utils";
import { User, QrCode as QrCodeIcon } from "lucide-react";
import { useInstitution } from "@/hooks/use-institution";
import R2Api from "@/lib/api/r2Api";
import QRCode from "qrcode";

const EDITOR = ID_CARD_CONTENT.editor;

// ─── Holder data for live preview (student, staff, visitor) ──
export interface IdCardHolderData {
    name?: string;
    reg_no?: string;
    stream?: string;
    blood_group?: string;
    dob?: string;
    mobile?: string;
    valid_until?: string;
    photo_url?: string;
    father_name?: string;
    mother_name?: string;
    address?: string;
    department?: string;
    session?: string;
    employee_id?: string;
    designation?: string;
    joining_date?: string;
    purpose?: string;
    host_name?: string;
    organization?: string;
    email?: string;
}

/** @deprecated Use IdCardHolderData */
export type IdCardStudentData = IdCardHolderData;

export interface IdCardFaceProps {
    data: {
        name?: string;
        card_type?: string;
        background_color?: string;
        logo_url?: string;
        color_scheme?: {
            primary?: string;
            secondary?: string;
            text?: string;
            bg?: string;
            header_font_size?: number;
            name_font_size?: number;
            label_font_size?: number;
            value_font_size?: number;
        };
    };
    selectedFields?: string[];
    studentData?: IdCardHolderData | null;
    verificationUrl?: string;
    noShadow?: boolean;
    className?: string;
    style?: React.CSSProperties;
}

export const FieldRow = ({
    label,
    value,
    labelSize = 8,
    valueSize = 10,
}: {
    label: string;
    value?: string;
    labelSize?: number;
    valueSize?: number;
}) => (
    <div className="flex flex-col items-center">
        <span
            className="uppercase font-black tracking-widest text-muted-foreground/40 leading-none mb-0.5"
            style={{ fontSize: `${labelSize}px` }}
        >
            {label}
        </span>
        <span
            className="font-bold text-foreground leading-tight tracking-tight text-center"
            style={{ fontSize: `${valueSize}px` }}
        >
            {value}
        </span>
    </div>
);

export const BackFieldRow = ({
    label,
    value,
    labelSize = 8,
    valueSize = 12,
}: {
    label: string;
    value?: string;
    labelSize?: number;
    valueSize?: number;
}) => (
    <div className="flex flex-col gap-0.5">
        <span
            className="uppercase font-black tracking-widest text-muted-foreground/40"
            style={{ fontSize: `${labelSize}px` }}
        >
            {label}
        </span>
        <span
            className="font-semibold text-foreground leading-tight"
            style={{ fontSize: `${valueSize}px` }}
        >
            {value}
        </span>
        <div className="h-px bg-border/50 mt-1" />
    </div>
);

const ALLOWED_FIELDS_BY_TYPE: Record<string, Set<string>> = {
    student: new Set([
        "roll_no", "stream", "department", "session", "dob", "blood_group",
        "father_name", "mother_name", "address", "mobile", "valid_until",
    ]),
    staff: new Set([
        "employee_id", "designation", "department", "session", "joining_date",
        "dob", "blood_group", "mobile", "email", "address", "valid_until",
    ]),
    temporary: new Set([
        "organization", "purpose", "host_name", "mobile", "email", "address", "valid_until",
    ]),
};

const FRONT_FIELD_LABELS: Record<string, string> = {
    stream: "Class / Stream",
    designation: "Designation",
    employee_id: "Employee ID",
    purpose: "Purpose",
    organization: "Organization",
    blood_group: "Blood Group",
    dob: "Date of Birth",
    mobile: "Contact",
    email: "Email",
    session: "Session",
    department: "Department",
    valid_until: "Valid Until",
    father_name: "Father's Name",
    mother_name: "Mother's Name",
    joining_date: "Joining Date",
    host_name: "Host",
    address: "Address",
    roll_no: "Roll No",
};

const BACK_FIELD_LABELS: Record<string, string> = {
    father_name: "Father's Name",
    mother_name: "Mother's Name",
    address: "Address",
    mobile: "Contact",
    email: "Email",
    department: "Department",
    session: "Session",
    joining_date: "Joining Date",
    host_name: "Host",
    stream: "Class / Stream",
    designation: "Designation",
    employee_id: "Employee ID",
    blood_group: "Blood Group",
    dob: "Date of Birth",
    valid_until: "Valid Until",
    purpose: "Purpose",
    organization: "Organization",
    roll_no: "Roll No",
};

/**
 * Pixel-perfect FRONT FACE of the ID Card
 */
export const IdCardFront = forwardRef<HTMLDivElement, IdCardFaceProps>(
    ({ data, selectedFields = [], studentData, noShadow = false, className, style }, ref) => {
        const { color_scheme, background_color, logo_url: templateLogoUrl } = data;
        const { name: institutionName, logoUrl: contextLogoUrl } = useInstitution();
        const logoUrl = templateLogoUrl || contextLogoUrl;
        const [logoError, setLogoError] = useState(false);

        const showLogoImage = !!logoUrl && !logoError;
        const logoInitial = (institutionName || "I").charAt(0).toUpperCase();

        useEffect(() => {
            setLogoError(false);
        }, [logoUrl]);

        const primaryColor = color_scheme?.primary || background_color || "#1a237e";
        const textColor = color_scheme?.text || "#ffffff";
        const bgColor = color_scheme?.bg || "#f8fafc";
        const headerFontSize = Number(color_scheme?.header_font_size) || 10;
        const nameFontSize = Number(color_scheme?.name_font_size) || 16;
        const labelFontSize = Number(color_scheme?.label_font_size) || 8;
        const valueFontSize = Number(color_scheme?.value_font_size) || 10;

        const s = studentData
            ? { ...EMPTY_CARD_DATA, ...studentData }
            : { ...ID_CARD_PLACEHOLDER };

        const allowedSet = ALLOWED_FIELDS_BY_TYPE[data.card_type || "student"] ?? ALLOWED_FIELDS_BY_TYPE.student;
        const hasField = (key: string) => selectedFields.includes(key);
        const frontOrderedKeys = selectedFields.filter((key) => {
            if (!(key in FRONT_FIELD_LABELS) || !allowedSet.has(key)) return false;
            if (studentData) {
                const val = (s as Record<string, string | undefined>)[key];
                return Boolean(val && String(val).trim());
            }
            return true;
        });

        return (
            <div
                ref={ref}
                data-id-card-face="front"
                className={cn(
                    "w-[300px] min-h-[460px] rounded-[20px] overflow-hidden flex flex-col transition-all duration-300 border border-border shrink-0 box-border",
                    noShadow ? "shadow-none" : "shadow-xl",
                    className
                )}
                style={{ backgroundColor: bgColor, ...style }}
            >
                {/* Header Section */}
                <div
                    className="min-h-[118px] pt-3.5 px-4 pb-10 flex flex-col items-center justify-center text-center gap-1.5 relative shrink-0"
                    style={{ backgroundColor: primaryColor, color: textColor }}
                >
                    <div className="absolute top-0 right-0 w-28 h-28 bg-white/10 rounded-full -mr-14 -mt-14 blur-2xl pointer-events-none" />

                    {hasField("institution_logo") && (
                        <div className="size-11 rounded-lg bg-white flex items-center justify-center shadow-md border border-white/40 overflow-hidden shrink-0">
                            {showLogoImage ? (
                                <img
                                    src={logoUrl}
                                    alt={`${institutionName || "Institution"} logo`}
                                    className="size-full object-contain p-1"
                                    onError={() => setLogoError(true)}
                                />
                            ) : (
                                <span className="text-sm font-black text-primary/80">{logoInitial}</span>
                            )}
                        </div>
                    )}

                    {hasField("institution_name") && (
                        <div
                            className="font-black uppercase tracking-[0.16em] leading-snug px-1 break-words w-full"
                            style={{ fontSize: `${headerFontSize}px` }}
                        >
                            {institutionName || "Institution Name"}
                        </div>
                    )}
                </div>

                {/* Profile Section */}
                <div className="flex-1 px-4 -mt-7 flex flex-col items-center">
                    {hasField("photo") && (
                        <div className="size-24 rounded-[24px] bg-card border-4 border-background shadow-lg flex items-center justify-center overflow-hidden z-20 relative shrink-0">
                            <div className="size-full bg-muted flex items-center justify-center text-muted-foreground">
                                <User className="size-10 opacity-20" />
                            </div>
                            {s.photo_url && (
                                <img
                                    src={R2Api.imageSrc(s.photo_url)}
                                    alt={s.name}
                                    className="absolute inset-0 size-full object-cover"
                                    onError={(e) => {
                                        e.currentTarget.style.display = "none";
                                    }}
                                />
                            )}
                        </div>
                    )}

                    <div className="mt-3 flex flex-col items-center w-full grow">
                        {hasField("name") && (
                            <div
                                className="font-black tracking-tight text-center leading-snug mb-0.5 text-foreground break-words max-w-full px-2"
                                style={{ fontSize: `${nameFontSize}px` }}
                            >
                                {s.name}
                            </div>
                        )}

                        {hasField("reg_no") && (
                            <div
                                className="font-bold text-muted-foreground/60 tracking-[0.15em] mb-3 uppercase truncate max-w-full leading-snug"
                                style={{ fontSize: `${Math.max(7, labelFontSize + 1)}px` }}
                            >
                                {s.reg_no}
                            </div>
                        )}

                        <div className="w-full space-y-1.5 mt-1 pb-2">
                            {frontOrderedKeys.map((key) => (
                                <FieldRow
                                    key={key}
                                    label={FRONT_FIELD_LABELS[key]}
                                    value={(s as Record<string, string | undefined>)[key]}
                                    labelSize={labelFontSize}
                                    valueSize={valueFontSize}
                                />
                            ))}
                        </div>
                    </div>

                    <div className="mt-auto mb-5 w-full flex flex-col items-center gap-3 shrink-0">
                        <div
                            className="h-0.5 w-20 rounded-full opacity-20"
                            style={{ backgroundColor: primaryColor }}
                        />
                    </div>
                </div>
            </div>
        );
    }
);
IdCardFront.displayName = "IdCardFront";

/**
 * Pixel-perfect BACK FACE of the ID Card
 */
export const IdCardBack = forwardRef<HTMLDivElement, IdCardFaceProps>(
    ({ data, selectedFields = [], studentData, verificationUrl, noShadow = false, className, style }, ref) => {
        const { color_scheme, background_color, card_type } = data;
        const [qrUrl, setQrUrl] = useState<string | null>(null);

        const primaryColor = color_scheme?.primary || background_color || "#1a237e";
        const textColor = color_scheme?.text || "#ffffff";
        const bgColor = color_scheme?.bg || "#f8fafc";
        const headerFontSize = Number(color_scheme?.header_font_size) || 10;
        const labelFontSize = Number(color_scheme?.label_font_size) || 8;
        const valueFontSize = Number(color_scheme?.value_font_size) || 11;

        const s = studentData
            ? { ...EMPTY_CARD_DATA, ...studentData }
            : { ...ID_CARD_PLACEHOLDER };

        const allowedSet = ALLOWED_FIELDS_BY_TYPE[card_type || "student"] ?? ALLOWED_FIELDS_BY_TYPE.student;
        const hasField = (key: string) => selectedFields.includes(key);
        const backOrderedKeys = selectedFields.filter((key) => {
            if (!(key in BACK_FIELD_LABELS) || !allowedSet.has(key)) return false;
            if (studentData) {
                const val = (s as Record<string, string | undefined>)[key];
                return Boolean(val && String(val).trim());
            }
            return true;
        });

        useEffect(() => {
            const rawQr = verificationUrl || (s.reg_no ? `VERIFY-ID:${s.reg_no}` : "");
            if (rawQr) {
                QRCode.toDataURL(rawQr, {
                    margin: 1,
                    width: 240,
                    color: {
                        dark: "#18181b",
                        light: "#ffffff",
                    },
                })
                    .then((url) => setQrUrl(url))
                    .catch(() => setQrUrl(null));
            } else {
                setQrUrl(null);
            }
        }, [verificationUrl, s.reg_no]);

        return (
            <div
                ref={ref}
                data-id-card-face="back"
                className={cn(
                    "w-[300px] min-h-[460px] rounded-[20px] overflow-hidden flex flex-col transition-all duration-300 border border-border shrink-0 box-border",
                    noShadow ? "shadow-none" : "shadow-xl",
                    className
                )}
                style={{ backgroundColor: bgColor, ...style }}
            >
                {/* Back header strip */}
                <div
                    className="min-h-14 py-2 flex items-center justify-center relative overflow-hidden shrink-0 px-4"
                    style={{ backgroundColor: primaryColor, color: textColor }}
                >
                    <div className="absolute top-0 left-0 w-20 h-20 bg-white/10 rounded-full -ml-10 -mt-10 blur-xl pointer-events-none" />
                    <span
                        className="font-black uppercase tracking-[0.2em] opacity-90 text-center leading-snug break-words"
                        style={{ fontSize: `${headerFontSize}px` }}
                    >
                        {getCardDetailsHeaderLabel(card_type)}
                    </span>
                </div>

                {/* Back content */}
                <div className="flex-1 p-5 flex flex-col gap-3">
                    {backOrderedKeys.map((key) => (
                        <BackFieldRow
                            key={key}
                            label={BACK_FIELD_LABELS[key]}
                            value={(s as Record<string, string | undefined>)[key]}
                            labelSize={labelFontSize}
                            valueSize={valueFontSize}
                        />
                    ))}

                    <div className="mt-auto flex flex-col items-center gap-3 shrink-0">
                        {hasField("qr_code") && (
                            <div className="size-20 p-1.5 bg-white rounded-xl shadow-sm border border-border/50 flex items-center justify-center overflow-hidden">
                                {qrUrl ? (
                                    <img
                                        src={qrUrl}
                                        alt="Scan to verify ID card"
                                        className="size-full object-contain"
                                    />
                                ) : (
                                    <QrCodeIcon className="size-full text-zinc-800" />
                                )}
                            </div>
                        )}
                        <div
                            className="h-0.5 w-20 rounded-full opacity-20"
                            style={{ backgroundColor: primaryColor }}
                        />
                    </div>
                </div>
            </div>
        );
    }
);
IdCardBack.displayName = "IdCardBack";

interface IdCardPreviewProps {
    data: {
        name?: string;
        card_type?: string;
        background_color?: string;
        color_scheme?: {
            primary?: string;
            secondary?: string;
            text?: string;
            bg?: string;
            header_font_size?: number;
            name_font_size?: number;
            label_font_size?: number;
            value_font_size?: number;
        };
    };
    selectedFields?: string[];
    backFields?: string[];
    activeSide?: "front" | "back";
    compact?: boolean;
    /** When provided, renders holder data instead of placeholders */
    studentData?: IdCardHolderData | null;
    studentName?: string;
    verificationUrl?: string;
    frontRef?: React.Ref<HTMLDivElement>;
    backRef?: React.Ref<HTMLDivElement>;
    forExport?: boolean;
}

export const IdCardPreview: React.FC<IdCardPreviewProps> = ({
    data,
    selectedFields = [],
    backFields = [],
    studentData,
    studentName,
    verificationUrl,
    frontRef,
    backRef,
    forExport = false,
}) => {
    const isLive = !!studentData;
    const [selectedSide, setSelectedSide] = useState<"front" | "back" | null>(null);

    if (forExport) {
        return (
            <div className="flex flex-row items-start justify-center gap-6 p-2 bg-white">
                <IdCardFront
                    ref={frontRef}
                    data={data}
                    selectedFields={selectedFields}
                    studentData={studentData}
                    verificationUrl={verificationUrl}
                    noShadow
                />
                <IdCardBack
                    ref={backRef}
                    data={data}
                    selectedFields={backFields}
                    studentData={studentData}
                    verificationUrl={verificationUrl}
                    noShadow
                />
            </div>
        );
    }

    return (
        <div className={cn("flex flex-row flex-wrap items-start justify-center gap-6 py-6")}>
            <div className="basis-full text-center text-sm font-medium text-muted-foreground uppercase tracking-widest">
                {isLive && studentName
                    ? `${EDITOR.previewLive}: ${studentName}`
                    : isLive
                    ? EDITOR.previewLive
                    : EDITOR.previewPlaceholder}
            </div>

            {/* Front Card */}
            <div
                className={cn(
                    "transition-all duration-300 cursor-pointer rounded-[22px]",
                    selectedSide === "front" && "ring-2 ring-primary ring-offset-2 ring-offset-background"
                )}
                onClick={(e) => {
                    e.stopPropagation();
                    setSelectedSide((prev) => (prev === "front" ? null : "front"));
                }}
            >
                <div className="text-[10px] font-bold text-center text-muted-foreground/60 uppercase tracking-widest mb-2">
                    {EDITOR.previewFront}
                </div>
                <IdCardFront
                    ref={frontRef}
                    data={data}
                    selectedFields={selectedFields}
                    studentData={studentData}
                    verificationUrl={verificationUrl}
                />
            </div>

            {/* Back Card */}
            <div
                className={cn(
                    "transition-all duration-300 cursor-pointer rounded-[22px]",
                    selectedSide === "back" && "ring-2 ring-primary ring-offset-2 ring-offset-background"
                )}
                onClick={(e) => {
                    e.stopPropagation();
                    setSelectedSide((prev) => (prev === "back" ? null : "back"));
                }}
            >
                <div className="text-[10px] font-bold text-center text-muted-foreground/60 uppercase tracking-widest mb-2">
                    {EDITOR.previewBack}
                </div>
                <IdCardBack
                    ref={backRef}
                    data={data}
                    selectedFields={backFields}
                    studentData={studentData}
                    verificationUrl={verificationUrl}
                />
            </div>
        </div>
    );
};
