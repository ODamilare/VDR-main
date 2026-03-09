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
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "../ui/dialog";
import { useInviteTeamMember } from "@/api/hooks/organisation.hook";

const formSchema = z.object({
  name: z.string().min(1, "Name is required"),
  email: z.string().email("Invalid email"),
});
type formValues = z.infer<typeof formSchema>;

const InviteUser = ({ onClose }: { onClose: () => void }) => {
  const { mutateAsync, isPending } = useInviteTeamMember();
  const form = useForm<formValues>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      name: "",
      email: "",
    },
  });

  const onSubmit = async (data: formValues) => {
    await mutateAsync(data);
    form.reset();
    onClose();
  };
  return (
    <DialogContent className="max-sm: sm:max-w-lg">
      <DialogHeader>
        <div className="flex items-start justify-between">
          <div>
            <DialogTitle>Send an Invite</DialogTitle>
            <DialogDescription className="mt-1 text-sm">
              Fill in the details below to invite a team member
            </DialogDescription>
          </div>
        </div>
      </DialogHeader>
      <Form {...form}>
        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
          <FormField
            control={form.control}
            name="name"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Full Name</FormLabel>
                <FormControl>
                  <Input
                    placeholder="Full Name"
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

          <DialogFooter>
            <LoadingBtn
              loading={isPending}
              type="submit"
              className="w-full bg-green-700 py-5 font-semibold text-white hover:bg-green-800"
            >
              Send Invite
            </LoadingBtn>
          </DialogFooter>
        </form>
      </Form>
    </DialogContent>
  );
};
export default InviteUser;
