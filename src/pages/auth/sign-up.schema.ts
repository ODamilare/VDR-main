import { z } from "zod";

export const signUpSchema = z.object({
  // Company information page
  companyName: z.string().min(1, "Organisation name is required"),
  companyRegNo: z
    .string()
    .min(1, "Organisation registration number is required"),
  taxNo: z.string().min(1, "Organisation TIN is required"),
  address: z.string().min(1, "Organisation Address is required"),
  // companyEmail: z.string().email("Invalid email"),
  category: z.string().min(1, "Organisation category is required"),
  // Director's information
  // id: z
  //   .any()
  //   .refine((file) => file instanceof File, {
  //     message: "Government ID is required",
  //   })
  //   .optional(),
  proofOfAuthority: z
    .any()
    .refine((file) => file instanceof File, {
      message: "Proof of authority is required",
    })
    .optional(),
  cac: z
    .any()
    .refine((file) => file instanceof File, {
      message: "CAC Certificate is required",
    })
    .optional(),
  memart: z
    .any()
    .refine((file) => file instanceof File, {
      message: "Memorandum and Articles of Association is required",
    })
    .optional(),
  // Basic information page
  info: z
    .object({
      fullName: z
        .string({ required_error: "Full name is required" })
        .min(1, "Full name is required"),
      // email: z
      //   .string({ message: "Email Address is required" })
      //   .email("Please enter a valid email"),
      phone: z
        .string({ message: "Phone number is required" })
        .regex(/^\+\d+$/, {
          message: "Phone number must include country code",
        }),
      password: z.string({ required_error: "Password is required" }).min(6, {
        message: "Password must be at least 6 characters",
      }),
      confirmPassword: z.string({ message: "Confirm Password is required" }),
      termsAgreed: z.literal(true, {
        errorMap: () => ({
          message: "You must accept the platform and transaction terms.",
        }),
      }),
    })
    .refine((data) => data.password === data.confirmPassword, {
      message: "Passwords do not match",
      path: ["confirmPassword"],
    }),

  // ID Verification
  bvn: z
    .string()
    .min(1, "BVN is required")
    .min(11, "BVN must be at least 11 characters")
    .max(11, "BVN must be exactly  11 characters")
    .optional(),
  nationalId: z
    .string()
    .min(1, "NIN is required")
    .min(11, "NIN must be at least 11 characters")
    .max(11, "NIN must be exactly  11 characters")
    .optional(),
  proofOfAddress: z.any().optional().nullable(),

  // Professional information
  expertise: z.string().min(1, "Area of expertise is required").optional(),
  experience: z.string().min(1, "Years of experience is required").optional(),
  certifications: z.array(z.any().optional().nullable()).optional(),
  workHistory: z.array(z.any().optional().nullable()).optional(),
});

export const signUpUserSchema = z.object({
  // Company information page
  companyName: z.string().optional(),
  companyRegNo: z
    .string()

    .optional(),
  taxNo: z.string().optional(),
  address: z.string().optional(),
  // companyEmail: z.string().email("Invalid email").optional(),
  category: z.string().optional(),
  // Director's information
  // id: z
  //   .any()
  //   .refine((file) => file instanceof File, {
  //     message: "Government ID is required",
  //   })
  //   .optional(),
  proofOfAuthority: z
    .any()
    .refine((file) => file instanceof File, {
      message: "Proof of authority is required",
    })
    .optional(),
  cac: z
    .any()
    .refine((file) => file instanceof File, {
      message: "CAC Certificate is required",
    })
    .optional(),
  memart: z
    .any()
    .refine((file) => file instanceof File, {
      message: "Memorandum and Articles of Association is required",
    })
    .optional(),
  // Basic information page
  info: z
    .object({
      fullName: z
        .string({ required_error: "Full name is required" })
        .min(1, "Full name is required"),
      // email: z
      //   .string({ message: "Email Address is required" })
      //   .email("Please enter a valid email"),
      phone: z
        .string({ message: "Phone number is required" })
        .regex(/^\+\d+$/, {
          message: "Phone number must include country code",
        }),
      password: z.string({ required_error: "Password is required" }).min(6, {
        message: "Password must be at least 6 characters",
      }),
      confirmPassword: z.string({ message: "Confirm Password is required" }),
      termsAgreed: z.literal(true, {
        errorMap: () => ({
          message: "You must accept the platform and transaction terms.",
        }),
      }),
    })
    .refine((data) => data.password === data.confirmPassword, {
      message: "Passwords do not match",
      path: ["confirmPassword"],
    }),

  // ID Verification
  bvn: z
    .string()
    .min(1, "BVN is required")
    .min(11, "BVN must be at least 11 characters")
    .max(11, "BVN must be exactly  11 characters")
    .optional(),
  nationalId: z
    .string()
    .min(1, "NIN is required")
    .min(11, "BVN must be at least 11 characters")
    .max(11, "BVN must be exactly  11 characters")
    .optional(),
  proofOfAddress: z.any().optional().nullable(),

  // Professional information
  expertise: z.string().min(1, "Area of expertise is required").optional(),
  experience: z.string().min(1, "Years of experience is required").optional(),
  certifications: z.array(z.any().optional().nullable()).optional(),
  workHistory: z.array(z.any().optional().nullable()).optional(),
});
