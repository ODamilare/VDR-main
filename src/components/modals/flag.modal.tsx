import { z } from "zod";
import {
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "../ui/alert-dialog";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "../ui/form";
import { Textarea } from "../ui/textarea";
import LoadingBtn from "../utils/loading-btn";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { X } from "lucide-react";

const formSchema = z.object({
  reason: z.string().min(1, "Reason for flagging is required"),
});
export type FlagFormValues = z.infer<typeof formSchema>;

const FlagModal = ({
  action,
  onSubmit,
  isLoading,
}: {
  action: string;
  onSubmit: (data: FlagFormValues) => void;
  isLoading: boolean;
}) => {
  const form = useForm<FlagFormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      reason: "",
    },
  });
  return (
    <AlertDialogContent className="sm:max-w-sm md:max-w-lg">
      <AlertDialogHeader>
        <div className="flex items-start justify-between">
          <div className="text-left">
            <AlertDialogTitle className="text-lg text-red-600">
              Flag {action}
            </AlertDialogTitle>
            <AlertDialogDescription>
              Give reasons for flagging {action}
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
            name="reason"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Reason</FormLabel>
                <FormControl>
                  <Textarea
                    placeholder={`Give reason for flagging ${action}`}
                    className="min-h-24 bg-gray-50"
                    {...field}
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
          <AlertDialogFooter>
            <LoadingBtn
              loading={isLoading}
              type="submit"
              className="w-full bg-red-600 py-5 font-semibold text-white hover:bg-red-800"
            >
              Flag {action}
            </LoadingBtn>
          </AlertDialogFooter>
        </form>
      </Form>
    </AlertDialogContent>
  );
};

export default FlagModal;
