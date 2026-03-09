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
import {
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "../ui/alert-dialog";
import { X } from "lucide-react";
import { useInviteMod } from "@/api/hooks/admin.hook";
import LoadingBtn from "../utils/loading-btn";

const formSchema = z.object({
  fullName: z.string().min(1, "Name is required"),
  email: z.string().email("Invalid email"),
});
type AdminFormValues = z.infer<typeof formSchema>;

const AddRegulatorModal = ({
  role,
  onClose,
}: {
  role: "admin" | "regulator" | "super-admin";
  onClose: () => void;
}) => {
  enum AdminType {
    "admin" = 1,
    "regulator" = 2,
    "super-admin" = 3,
  }
  const { mutateAsync, isPending } = useInviteMod();
  const form = useForm<AdminFormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      fullName: "",
      email: "",
    },
  });

  const onSubmit = async (data: AdminFormValues) => {
    const finalData = { ...data, roleId: AdminType[role] };
    await mutateAsync(finalData);
    form.reset();
    onClose();
  };
  return (
    <AlertDialogContent className="sm:max-w-lg">
      <AlertDialogHeader>
        <div className="flex justify-between">
          <AlertDialogTitle>Add {role}</AlertDialogTitle>
          <AlertDialogCancel>
            <X />
          </AlertDialogCancel>
        </div>

        <AlertDialogDescription className="text-sm">
          Fill in the details below to add a new {role}
        </AlertDialogDescription>
      </AlertDialogHeader>
      <Form {...form}>
        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
          <div className="grid gap-4">
            <FormField
              control={form.control}
              name="fullName"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Full Name</FormLabel>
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

            <FormField
              control={form.control}
              name="email"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Email</FormLabel>
                  <FormControl>
                    <Input
                      type="email"
                      placeholder="Email"
                      className="bg-gray-50 py-5"
                      {...field}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
          </div>

          <AlertDialogFooter>
            <LoadingBtn
              loading={isPending}
              type="submit"
              className="bg-dark-green w-full py-5 font-semibold text-white hover:bg-green-800"
            >
              Add {role}
            </LoadingBtn>
          </AlertDialogFooter>
        </form>
      </Form>
    </AlertDialogContent>
  );
};
export default AddRegulatorModal;
