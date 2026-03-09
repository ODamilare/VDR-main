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
import { useInvite } from "@/api/hooks/admin.hook";
import {
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "../ui/alert-dialog";
import { X } from "lucide-react";

const formSchema = z.object({
  name: z.string().min(1, "Name is required"),
  email: z.string().min(1, "Email Address is required").email("Invalid email"),
});
type AdminFormValues = z.infer<typeof formSchema>;

const InviteUsersAsAdmin = ({
  action,
  label,
  onClose,
}: {
  action: string;
  label: string;
  onClose: () => void;
}) => {
  const form = useForm<AdminFormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      name: "",
      email: "",
    },
  });

  const { isPending, mutateAsync } = useInvite();
  const onSubmit = async (data: AdminFormValues) => {
    const body = {
      ...data,
      type: action,
    };
    await mutateAsync(body);
    form.reset();
    onClose();
  };
  return (
    <AlertDialogContent className="sm:max-w-lg">
      <AlertDialogHeader>
        <div className="flex items-start justify-between">
          <div className="text-left">
            <AlertDialogTitle className="text-dark-green text-lg">
              Invite an {label}
            </AlertDialogTitle>
            <AlertDialogDescription>
              Fill in the details below to invite an {label}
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
                <FormLabel>Name</FormLabel>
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

          <AlertDialogFooter>
            <LoadingBtn
              loading={isPending}
              type="submit"
              className="w-full bg-green-700 py-5 font-semibold text-white hover:bg-green-800"
            >
              Invite {label}
            </LoadingBtn>
          </AlertDialogFooter>
        </form>
      </Form>
    </AlertDialogContent>
  );
};
export default InviteUsersAsAdmin;
