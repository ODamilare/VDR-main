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
import FileUploadField from "../utils/file-upload";
import { useCreateCategory } from "@/api/hooks/admin.hook";
import { resolveFileUrl } from "../utils";
import { useState } from "react";

const formSchema = z.object({
  name: z.string().min(1, "Name is required"),
  image: z.instanceof(File).optional().nullable(),
});

type formValues = z.infer<typeof formSchema>;

const CreateCategoryModal = ({ onClose }: { onClose: () => void }) => {
  const { mutateAsync, isPending } = useCreateCategory();
  const [isUploading, setIsUploading] = useState(false);
  const form = useForm<formValues>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      name: "",
    },
  });
  const handleFileChange = (file: File, onChange: (value: any) => void) => {
    if (!file) return;
    onChange(file);
  };

  const onSubmit = async (data: formValues) => {
    try {
      const body = { name: data.name, image: "" };

      if (data.image) {
        setIsUploading(true);

        body.image = (await resolveFileUrl(data.image)) || "";
        setIsUploading(false);
      }
      await mutateAsync(body);
      form.reset();
      onClose();
    } catch (error) {
      console.error("Error creating category:", error);
      setIsUploading(false);
    } finally {
      setIsUploading(false);
    }
  };

  return (
    <AlertDialogContent className="sm:max-w-lg">
      <AlertDialogHeader>
        <div className="flex items-start justify-between">
          <div>
            <AlertDialogTitle>Create Category</AlertDialogTitle>
            <AlertDialogDescription className="mt-1 text-sm">
              Fill in the details below to create a new transaction category
            </AlertDialogDescription>
          </div>
          <AlertDialogCancel>
            <X />
          </AlertDialogCancel>
        </div>
      </AlertDialogHeader>
      <Form {...form}>
        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
          <FormField
            control={form.control}
            name="name"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Category Name</FormLabel>
                <FormControl>
                  <Input
                    placeholder="Category Name"
                    className="bg-gray-50 py-5"
                    {...field}
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
          <FileUploadField
            control={form.control}
            name="image"
            label="Category's Image"
            acceptTypes=".png,.jpg,.jpeg"
            onReset={() => form.setValue("image", null)}
            handleFileChange={handleFileChange}
          />

          <AlertDialogFooter>
            <LoadingBtn
              loading={isPending || isUploading}
              type="submit"
              className="w-full bg-green-700 py-5 font-semibold text-white hover:bg-green-800"
            >
              Create Category
            </LoadingBtn>
          </AlertDialogFooter>
        </form>
      </Form>
    </AlertDialogContent>
  );
};
export default CreateCategoryModal;
