/* eslint-disable @typescript-eslint/no-explicit-any */
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { ArrowLeft } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Card, CardContent, CardTitle } from "@/components/ui/card";
import LoadingBtn from "@/components/utils/loading-btn";
import { useAuth } from "@/api/auth.context";
import { useUpdateProfile } from "@/api/hooks/user.hook";
import { Link, useNavigate } from "react-router";
import FileUploadField from "@/components/utils/file-upload";
import FileUploadList from "@/components/utils/multi-file-upload";
import {
  companyCategories,
  resolveFileArray,
  resolveFileUrl,
} from "@/components/utils";
import { useState } from "react";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

const businessProfileSchema = z.object({
  companyName: z
    .string()
    .min(2, "Organisation Name must be at least 2 characters"),
  category: z.string().min(1, "Organisation category is required"),
  address: z
    .string()
    .min(2, "Organisation Address must be at least 2 characters"),
  registrationNumber: z.string().min(1, "Registration Number is required"),
  taxNumber: z.string().min(1, "Tax Identification Number is required"),
  proofOfAuthority: z.string().optional().nullable(),
  cac: z.string().optional().nullable(),
  memart: z.string().optional().nullable(),
  // directorId: z.string().optional().nullable(),
});
const profileSchema = z.object({
  fullName: z.string().min(2, "Name must be at least 2 characters"),
  email: z.string().email("Please enter a valid email address"),
  phone: z.string().regex(/^\+\d+$/, {
    message: "Phone number must include country code",
  }),
  expertise: z.string().min(2, "Please specify your area of expertise"),
  experience: z.coerce
    .number()
    .min(0, "Experience cannot be negative")
    .max(100, "Please enter a realistic value"),

  nationalId: z
    .string()
    .min(11, "NIN must be at least 11 characters")
    .max(11, "NIN must be 11 characters long"),
  bvn: z
    .string()
    .min(11, "BVN must be at least 11 characters")
    .max(11, "BVN must be 11 characters long"),
  proofOfAddress: z.any().optional().nullable(),
  certifications: z.array(z.any().optional().nullable()),
  workHistory: z.array(z.any().optional().nullable()),
});

const EditProfileForm = () => {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [isUploading, setIsUploading] = useState(false);
  const isBusiness = user?.type === "business";
  const { isPending, mutateAsync: updateProfile } = useUpdateProfile();

  const individualProfileSchema = z.object({
    ...profileSchema.shape,
    ...Object.fromEntries(
      Object.entries(businessProfileSchema.shape).map(([k, s]) => [
        k,
        (s as z.ZodTypeAny).optional(),
      ]),
    ),
  });

  const businessOnlySchema = z.object({
    ...profileSchema.shape,
    ...businessProfileSchema.shape,
  });

  const formSchema = z.union([individualProfileSchema, businessOnlySchema]);

  type FormValues = z.infer<typeof formSchema>;

  const form = useForm<FormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      companyName: user?.business?.name,
      category: user?.business?.description,
      address: user?.business?.address,
      registrationNumber: user?.business?.registrationNumber,
      taxNumber: user?.business?.taxNumber,
      proofOfAuthority: user?.business?.proofOfAuthority,
      cac: user?.business?.cac,
      memart: user?.business?.memart,
      // Common for all users
      fullName: user?.fullName,
      email: user?.email,
      phone: user?.phone,
      expertise: user?.profile.expertise || "",
      experience: user?.profile.experience,
      nationalId: user?.profile.nationalId || "",
      bvn: user?.profile?.bvn || "",
      proofOfAddress: user?.profile?.proofOfAddress,
      certifications: user?.profile?.certifications,
      workHistory: user?.profile?.workHistory,
    },
  });

  const handleFileChange = (file: File, onChange: (value: any) => void) => {
    if (!file) return;
    onChange(file);
  };
  const handleCategory = (value: string) => {
    form.setValue("category", value, { shouldValidate: true });
  };
  const handleAddFile = (fieldName: string, file: File) => {
    if (!file) return;

    const currentFiles = form.getValues(fieldName as any) as (File | string)[];

    form.setValue(fieldName as any, [...currentFiles, file]);
  };

  const handleRemoveFile = (fieldName: string, index: number) => {
    const currentFiles = form.getValues(fieldName as any) as (File | string)[];

    const updated = currentFiles.slice();
    updated.splice(index, 1);

    form.setValue(fieldName as any, updated);
  };

  async function onSubmit(data: FormValues) {
    const submissionData: Record<string, any> = { ...data };

    try {
      setIsUploading(true);
      submissionData.proofOfAddress = await resolveFileUrl(data.proofOfAddress);

      if ("companyName" in data) {
        submissionData.proofOfAuthority = await resolveFileUrl(
          data.proofOfAuthority,
        );
        submissionData.cac = await resolveFileUrl(data.cac);
        submissionData.memart = await resolveFileUrl(data.memart);
      }

      // multi-file fields
      submissionData.certifications = await resolveFileArray(
        data.certifications,
      );

      submissionData.workHistory = await resolveFileArray(data.workHistory);

      setIsUploading(false);

      await updateProfile({
        id: String(user?.id),
        data: submissionData,
      });
    } catch (err) {
      console.error("Upload or update failed:", err);
      setIsUploading(false);
    } finally {
      setIsUploading(false);
    }
  }

  return (
    <div className="px-2 py-6 pt-0 md:px-6">
      <Button variant="ghost" asChild className="-ml-2">
        <Link to="/user/profile">
          <ArrowLeft />
          Back
        </Link>
      </Button>
      <h1 className="text-dark-green mt-3 mb-6 text-lg font-semibold md:text-xl">
        Edit Your Profile
      </h1>

      <Form {...form}>
        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-8">
          {/* Organisation Information Section */}
          {isBusiness && (
            <Card>
              <CardContent className="space-y-6 pt-0 md:space-y-8">
                <CardTitle className="text-dark-green text-lg font-semibold">
                  Organisation Information
                </CardTitle>
                <div className="grid gap-8 md:grid-cols-2">
                  <FormField
                    control={form.control}
                    name="companyName"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Organisation Name</FormLabel>
                        <FormControl>
                          <Input className="bg-gray-50 py-5" {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="category"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Organisation Category</FormLabel>
                        <Select
                          onValueChange={handleCategory}
                          defaultValue={field.value}
                        >
                          <FormControl>
                            <SelectTrigger className="bg-gray-50 py-5">
                              <SelectValue placeholder="Select a representative category" />
                            </SelectTrigger>
                          </FormControl>
                          <SelectContent>
                            {companyCategories.map((category) => (
                              <SelectItem
                                key={category.value}
                                value={category.value}
                              >
                                {category.label}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={form.control}
                    name="address"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Company Address</FormLabel>
                        <FormControl>
                          <Input className="bg-gray-50 py-5" {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={form.control}
                    name="registrationNumber"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Registration Number</FormLabel>
                        <FormControl>
                          <Input className="bg-gray-50 py-5" {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={form.control}
                    name="taxNumber"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Tax Identification Number (TIN)</FormLabel>
                        <FormControl>
                          <Input className="bg-gray-50 py-5" {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FileUploadField
                    control={form.control}
                    name="proofOfAuthority"
                    label="Director's Proof of Authority"
                    onReset={() => form.setValue("proofOfAuthority", null)}
                    handleFileChange={handleFileChange}
                  />
                  <FileUploadField
                    control={form.control}
                    name="cac"
                    label="CAC (Corporate Affairs Commission) Certificate"
                    onReset={() => form.setValue("cac", null)}
                    handleFileChange={handleFileChange}
                  />
                  <FileUploadField
                    control={form.control}
                    name="memart"
                    label="MEMART (Memorandum and Articles of Association) Certificate"
                    onReset={() => form.setValue("memart", null)}
                    handleFileChange={handleFileChange}
                  />
                </div>
              </CardContent>
            </Card>
          )}
          {/* Personal Information Section */}
          <Card>
            <CardContent className="space-y-6 pt-0 md:space-y-8">
              <CardTitle className="text-dark-green text-lg font-semibold">
                Personal Information
              </CardTitle>
              <div className="grid gap-8 md:grid-cols-2">
                <FormField
                  control={form.control}
                  name="fullName"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Full Name</FormLabel>
                      <FormControl>
                        <Input className="bg-gray-50 py-5" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="email"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Email Address</FormLabel>
                      <FormControl>
                        <Input
                          className="bg-gray-50 py-5"
                          disabled
                          {...field}
                          type="email"
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="phone"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Phone Number</FormLabel>
                      <FormControl>
                        <Input className="bg-gray-50 py-5" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="expertise"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Area of Expertise</FormLabel>
                      <FormControl>
                        <Input className="bg-gray-50 py-5" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="experience"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Years of Experience</FormLabel>
                      <FormControl>
                        <Input
                          className="bg-gray-50 py-5"
                          {...field}
                          type="number"
                          min="0"
                          max="100"
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>
            </CardContent>
          </Card>

          {/* ID Verification Section */}
          <Card>
            <CardContent className="space-y-6 pt-0 md:space-y-8">
              <CardTitle className="text-dark-green text-lg font-semibold">
                ID Verification
              </CardTitle>
              <div className="grid gap-8 md:grid-cols-2">
                <FormField
                  control={form.control}
                  name="nationalId"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>
                        National Identification Number (NIN)
                      </FormLabel>
                      <FormControl>
                        <Input className="bg-gray-50 py-5" {...field} />
                      </FormControl>
                      <FormDescription>
                        Your 11-digit National Identification Number
                      </FormDescription>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="bvn"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Bank Verification Number (BVN)</FormLabel>
                      <FormControl>
                        <Input
                          type="number"
                          className="bg-gray-50 py-5"
                          {...field}
                        />
                      </FormControl>
                      <FormDescription>
                        Your 11-digit Bank Verification Number
                      </FormDescription>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>
              <FileUploadField
                control={form.control}
                name="proofOfAddress"
                label="Proof of Address"
                description="Upload a utility bill or bank statement as proof of address (PDF or image)"
                onReset={() => form.setValue("proofOfAddress", null)}
                handleFileChange={handleFileChange}
              />
            </CardContent>
          </Card>
          {/* Professional Information Section */}
          <Card>
            <CardContent className="space-y-6 pt-0 md:space-y-8">
              <CardTitle className="text-dark-green text-lg font-semibold">
                Professional Information
              </CardTitle>
              {/* Certifications */}
              <FileUploadList
                label="Certifications"
                description="Upload digital copies of your professional certifications"
                files={form.watch("certifications")}
                fieldName="certifications"
                onAddFile={handleAddFile}
                onRemoveFile={handleRemoveFile}
                addLabel="Add a certification"
              />
              <FileUploadList
                label="Work History"
                description=" Upload your resume, CV, or other work history documents"
                files={form.watch("workHistory")}
                fieldName="workHistory"
                onAddFile={handleAddFile}
                onRemoveFile={handleRemoveFile}
                addLabel="Add work history"
              />
              {/* <div>
                <FormLabel className="text-base">Certifications</FormLabel>
                <FormDescription>
                  Upload digital copies of your professional certifications
                </FormDescription>

                <div className="mt-4 space-y-2">
                  {form.watch("certifications").map(
                    (
                      cert: {
                        id: any;
                        filename: string | null | undefined;
                      },
                      index: number,
                    ) => (
                      <div
                        key={cert.id || index}
                        className="bg-muted/50 flex items-center rounded-md border p-3"
                      >
                        <div className="flex flex-1 items-center gap-2">
                          <FileText className="text-muted-foreground h-6 w-6" />
                          <span className="text-sm">{cert.filename}</span>
                        </div>
                        <Button
                          type="button"
                          variant="ghost"
                          size="sm"
                          onClick={() =>
                            handleRemoveFile("certifications", index)
                          }
                        >
                          <X className="h-4 w-4" />
                        </Button>
                      </div>
                    ),
                  )}

                  <div className="mt-4 flex w-full items-center justify-center">
                    <label className="bg-muted/50 hover:bg-muted flex h-24 w-full cursor-pointer flex-col items-center justify-center rounded-lg border-2 border-dashed">
                      <div className="flex flex-col items-center justify-center px-4 py-6">
                        <Plus className="text-muted-foreground mb-1 h-6 w-6" />
                        <p className="text-muted-foreground text-sm">
                          Add a certification
                        </p>
                      </div>
                      <input
                        type="file"
                        className="hidden"
                        accept=".pdf,.png,.jpg,.jpeg"
                        onChange={(e) => {
                          if (e.target.files?.[0]) {
                            handleAddFile("certifications", e.target.files[0]);
                          }
                        }}
                      />
                    </label>
                  </div>
                </div>
              </div> */}

              {/* Work History */}
              {/* <div>
                <FormLabel className="text-base">Work History</FormLabel>
                <FormDescription>
                  Upload your resume, CV, or other work history documents
                </FormDescription>

                <div className="mt-4 space-y-2">
                  {form
                    .watch("workHistory")
                    .map(
                      (
                        work: { id: any; filename: string | null | undefined },
                        index: number,
                      ) => (
                        <div
                          key={work.id || index}
                          className="bg-muted/50 flex items-center rounded-md border p-3"
                        >
                          <div className="flex flex-1 items-center gap-2">
                            <FileText className="text-muted-foreground h-6 w-6" />
                            <span className="text-sm">{work.filename}</span>
                          </div>
                          <Button
                            type="button"
                            variant="ghost"
                            size="sm"
                            onClick={() =>
                              handleRemoveFile("workHistory", index)
                            }
                          >
                            <X className="h-4 w-4" />
                          </Button>
                        </div>
                      ),
                    )}

                  <div className="mt-4 flex w-full items-center justify-center">
                    <label className="bg-muted/50 hover:bg-muted flex h-24 w-full cursor-pointer flex-col items-center justify-center rounded-lg border-2 border-dashed">
                      <div className="flex flex-col items-center justify-center px-4 py-6">
                        <Plus className="text-muted-foreground mb-1 h-6 w-6" />
                        <p className="text-muted-foreground text-sm">
                          Add a work history document
                        </p>
                      </div>
                      <input
                        type="file"
                        className="hidden"
                        accept=".pdf,.doc,.docx"
                        onChange={(e) => {
                          if (e.target.files?.[0]) {
                            handleAddFile("workHistory", e.target.files[0]);
                          }
                        }}
                      />
                    </label>
                  </div>
                </div>
              </div> */}
            </CardContent>
          </Card>

          <div className="flex justify-end gap-4">
            <Button
              type="button"
              className="text-dark-green border-dark-green min-w-28 bg-inherit hover:text-green-800 md:min-w-32"
              variant="outline"
              onClick={() => navigate(-1)}
            >
              Cancel
            </Button>
            <LoadingBtn
              loading={isPending || isUploading}
              // disabled={!form.formState.isDirty}
              type="submit"
              className="bg-dark-green py-5 hover:bg-green-800"
            >
              Save Changes
            </LoadingBtn>
          </div>
        </form>
      </Form>
    </div>
  );
};
export default EditProfileForm;
