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
  useAddCategoryDocument,
  useCreateDocument,
} from "@/api/hooks/admin.hook";
import {
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "../ui/alert-dialog";
import { X } from "lucide-react";
import { useParams } from "react-router";

const formSchema = z.object({
  name: z.string().min(1, "Name is required"),
});
type AdminFormValues = z.infer<typeof formSchema>;

const AddCategoryDocument = ({ onClose }: { onClose: () => void }) => {
  const { id } = useParams();
  const { mutateAsync, isPending } = useAddCategoryDocument();
  const { mutateAsync: createDoc, isPending: isCreatingDoc } =
    useCreateDocument();

  const form = useForm<AdminFormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      name: "",
    },
  });

  const onSubmit = async (data: AdminFormValues) => {
    const res = await createDoc(data.name);

    await mutateAsync({ categoryId: Number(id), documentId: res.id });

    form.reset();
    onClose();
  };
  return (
    <AlertDialogContent className="sm:max-w-lg">
      <AlertDialogHeader>
        <div className="flex items-start justify-between">
          <div className="text-left">
            <AlertDialogTitle className="text-dark-green text-lg">
              Add Document
            </AlertDialogTitle>
            <AlertDialogDescription>
              Fill in the details below to add document to the category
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
                <FormLabel>Document Name</FormLabel>
                <FormControl>
                  <Input
                    placeholder="Name"
                    className="bg-gray-50 py-5"
                    {...field}
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          <AlertDialogFooter>
            <LoadingBtn
              loading={isPending || isCreatingDoc}
              type="submit"
              className="w-full bg-green-700 py-5 font-semibold text-white hover:bg-green-800"
            >
              Add Document
            </LoadingBtn>
          </AlertDialogFooter>
        </form>
      </Form>
    </AlertDialogContent>
  );
};
export default AddCategoryDocument;
