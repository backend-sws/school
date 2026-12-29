import { z } from "zod";
import { emailSchemaRequired, safeRequiredString } from "./common";

const staffDocSchema = z.object({
  id: z.number().optional(),
  doc_type: z.string().min(1, "Document type is required"),
  doc_title: z.string().max(150).optional().nullable(),
  file_url: z.string().min(1, "File is required"),
  remarks: z.string().max(255).optional().nullable(),
});

export const staffFormSchema = z.object({
  avatar: z.union([z.string(), z.instanceof(File)]).optional(),
  name: safeRequiredString(150, "Name is required"),
  email: emailSchemaRequired(),
  mobile: z.string().max(20, "Invalid mobile number").optional().or(z.literal("")),
  alternate_mobile: z.string().max(20, "Invalid alternate mobile").optional().or(z.literal("")),
  role_id: safeRequiredString(50, "Please select a role"),
  category: safeRequiredString(50, "Please select a category"),
  department_ids: z.array(z.any()).optional(),
  subject_ids: z.array(z.any()).optional(),
  send_invitation: z.boolean().optional(),
  password: z.string().min(6, "Password must be at least 6 characters").optional().or(z.literal("")),
  status: z.union([z.number(), z.boolean()]).optional(),

  // Employment & Qualification
  employee_id: z.string().max(50).optional().or(z.literal("")),
  designation: z.string().max(100).optional().or(z.literal("")),
  joining_date: z.string().optional().or(z.literal("")),
  appointment_type: z.string().max(30).optional().or(z.literal("")),
  qualification: z.string().max(200).optional().or(z.literal("")),
  professional_qualification: z.string().max(100).optional().or(z.literal("")),
  trained_status: z.boolean().optional(),
  experience_years: z.union([z.string(), z.number()]).optional(),
  previous_organization: z.string().max(200).optional().or(z.literal("")),
  bio: z.string().max(2000).optional().or(z.literal("")),

  // Personal & Identity
  father_spouse_name: z.string().max(150).optional().or(z.literal("")),
  gender: z.string().max(20).optional().or(z.literal("")),
  dob: z.string().optional().or(z.literal("")),
  blood_group: z.string().max(15).optional().or(z.literal("")),
  marital_status: z.string().max(30).optional().or(z.literal("")),
  aadhaar_no: z.string().max(12, "Aadhaar must be 12 digits").optional().or(z.literal("")),
  pan_no: z.string().max(20).optional().or(z.literal("")),

  // Address & Emergency Contact
  address: z.string().max(500).optional().or(z.literal("")),
  city: z.string().max(100).optional().or(z.literal("")),
  state: z.string().max(100).optional().or(z.literal("")),
  pincode: z.string().max(12).optional().or(z.literal("")),
  emergency_contact_name: z.string().max(150).optional().or(z.literal("")),
  emergency_contact_relation: z.string().max(50).optional().or(z.literal("")),
  emergency_contact_phone: z.string().max(20).optional().or(z.literal("")),

  // Bank Details
  bank_name: z.string().max(150).optional().or(z.literal("")),
  bank_account_no: z.string().max(50).optional().or(z.literal("")),
  bank_ifsc: z.string().max(20).optional().or(z.literal("")),

  // Documents
  documents: z.array(staffDocSchema).optional(),
});

export type StaffFormValues = z.infer<typeof staffFormSchema>;
