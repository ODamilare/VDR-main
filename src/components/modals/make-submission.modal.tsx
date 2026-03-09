/* eslint-disable @typescript-eslint/no-explicit-any */
import { useForm } from "react-hook-form";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "../ui/form";
import { Input } from "../ui/input";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import LoadingBtn from "../utils/loading-btn";
import {
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "../ui/alert-dialog";
import { X } from "lucide-react";
import { formatNumberWithCommas, resolveFileArray } from "../utils";
import {
  SubmissionData,
  useEditSubmission,
  useMakeSubmission,
} from "@/api/hooks/submission.hook";
import { useParams } from "react-router";
import FileUploadList from "../utils/multi-file-upload";
import { useState } from "react";
import { Textarea } from "../ui/textarea";

const formSchema = z.object({
  materialCost: z.string().min(1, "Material cost is required"),
  laborCost: z.string().min(1, "Labour cost is required"),
  miscellaneousExpenses: z
    .string()
    .min(1, "Miscellaneous Expenses is required"),
  timeline: z.string().min(1, "Transaction Timeline is required"),
  comments: z.string().optional(),
  documents: z
    .union([z.array(z.instanceof(File)), z.array(z.string())])
    .optional()
    .nullable(),
});
type AdminFormValues = z.infer<typeof formSchema>;

const MakeSubmissionModal = ({
  onClose,
  isEditing,
  submission,
}: {
  onClose: () => void;
  isEditing?: boolean;
  submission?: SubmissionData;
}) => {
  const [isUploading, setIsUploading] = useState(false);
  const { submissionId, id } = useParams();
  const transactionID = Number(id);
  const transactionId = Number(submissionId);
  const plainDefault = {
    materialCost: "",
    laborCost: "",
    miscellaneousExpenses: "",
    timeline: "",
    comments: "",
    documents: [],
  };
  const editingDefault = {
    materialCost: formatNumberWithCommas(submission?.materialCost),
    laborCost: formatNumberWithCommas(submission?.laborCost),
    miscellaneousExpenses: formatNumberWithCommas(
      submission?.miscellaneousExpenses,
    ),
    timeline: String(submission?.timeline),
    comments: submission?.comments,
    documents: submission?.documents,
  };
  const form = useForm<AdminFormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: isEditing ? editingDefault : plainDefault,
  });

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

  const { isPending, mutateAsync } = useMakeSubmission();
  const { isPending: isEditLoading, mutateAsync: editAsync } =
    useEditSubmission();

  const onSubmit = async (data: AdminFormValues) => {
    const finalData = {
      materialCost: parseInt(data.materialCost.replace(/,/g, "")),
      laborCost: parseInt(data.laborCost.replace(/,/g, "")),
      miscellaneousExpenses: parseInt(
        data?.miscellaneousExpenses.replace(/,/g, ""),
      ),
      timeline: parseInt(data.timeline),
      comments: data.comments,
      documents: data.documents,
    };
    setIsUploading(true);
    finalData.documents = await resolveFileArray(data.documents);
    try {
      if (isEditing) {
        await editAsync({ transactionId, data: finalData });
        setIsUploading(false);
        form.reset();
        onClose();
      } else {
        await mutateAsync({ transactionId: transactionID, data: finalData });
        setIsUploading(false);
        form.reset();
        onClose();
      }
    } catch (error) {
      console.error("Error: ", error);
    } finally {
      setIsUploading(false);
    }
  };

  return (
    <AlertDialogContent className="max-h-screen max-w-sm overflow-y-scroll md:max-w-2xl">
      <AlertDialogHeader>
        <div className="flex items-start justify-between">
          <div>
            <AlertDialogTitle>
              {isEditing ? "Edit" : "Make a"} Submission
            </AlertDialogTitle>
            <AlertDialogDescription className="mt-1 hidden text-sm md:block">
              Fill in the details below to {isEditing ? "edit" : "make"} your
              submission
            </AlertDialogDescription>
          </div>
          <AlertDialogCancel>
            <X />
          </AlertDialogCancel>
        </div>
      </AlertDialogHeader>
      <Form {...form}>
        <form
          onSubmit={form.handleSubmit(onSubmit)}
          className="space-y-5 md:space-y-6"
        >
          <div>
            <p className="text-dark-green mb-2 text-base font-medium md:text-lg">
              Submission Breakdown
            </p>
            <div className="grid gap-4 md:grid-cols-2 md:gap-6">
              <FormField
                control={form.control}
                name="materialCost"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Material Cost </FormLabel>
                    <FormControl>
                      <Input
                        placeholder="Material cost"
                        className="bg-gray-50 py-5"
                        value={field.value}
                        onChange={(e) => {
                          const formattedValue = formatNumberWithCommas(
                            e.target.value,
                          );
                          field.onChange(formattedValue);
                        }}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="laborCost"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Labour Cost </FormLabel>
                    <FormControl>
                      <Input
                        placeholder="Labour cost"
                        className="bg-gray-50 py-5"
                        value={field.value}
                        onChange={(e) => {
                          const formattedValue = formatNumberWithCommas(
                            e.target.value,
                          );
                          field.onChange(formattedValue);
                        }}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="miscellaneousExpenses"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Miscellaneous Expenses</FormLabel>
                    <FormControl>
                      <Input
                        placeholder="Miscellaneous expenses"
                        className="bg-gray-50 py-5"
                        value={field.value}
                        onChange={(e) => {
                          const formattedValue = formatNumberWithCommas(
                            e.target.value,
                          );
                          field.onChange(formattedValue);
                        }}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="timeline"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Submission Timeline </FormLabel>
                    <FormControl>
                      <Input
                        placeholder="Submission timeline (in weeks)"
                        className="bg-gray-50 py-5"
                        {...field}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="comments"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Additional Comments </FormLabel>
                    <FormControl>
                      <Textarea
                        placeholder="Additional comments"
                        className="bg-gray-50"
                        {...field}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>
          </div>

          <FileUploadList
            label="Documents"
            description="Upload documents providing more information about your submission"
            files={form.watch("documents")}
            fieldName="documents"
            onAddFile={handleAddFile}
            onRemoveFile={handleRemoveFile}
            addLabel="Attach documents"
          />
          <AlertDialogFooter>
            <LoadingBtn
              loading={isPending || isUploading || isEditLoading}
              type="submit"
              className="bg-dark-green w-full py-5 font-semibold text-white hover:bg-green-800"
            >
              Make Submission
            </LoadingBtn>
          </AlertDialogFooter>
        </form>
      </Form>
    </AlertDialogContent>
  );
};
export default MakeSubmissionModal;
