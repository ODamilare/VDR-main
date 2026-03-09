import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { z } from "zod";
import {
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import LoadingBtn from "@/components/utils/loading-btn";
import { useRequestPassword } from "@/api/hooks/auth.hook";
import { Link } from "react-router";

const FormSchema = z.object({
  email: z
    .string()
    .min(1, "Email is required.")
    .email("Please enter a valid email."),
});

const ForgotPassword = () => {
  const { mutate, isPending } = useRequestPassword();
  const form = useForm<z.infer<typeof FormSchema>>({
    resolver: zodResolver(FormSchema),
    defaultValues: {
      email: "",
    },
  });

  const onSubmit = (data: z.infer<typeof FormSchema>) => {
    mutate(data);
  };

  return (
    <>
      <h2 className="text-center text-xl font-medium">Forgot password</h2>
      <Form {...form}>
        <form
          onSubmit={form.handleSubmit(onSubmit)}
          className="my-6 w-full space-y-5"
        >
          {/* Email */}
          <FormField
            control={form.control}
            name="email"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Email Address</FormLabel>
                <FormControl>
                  <Input
                    type="email"
                    placeholder="Email"
                    className="bg-gray-50 py-5"
                    {...field}
                  />
                </FormControl>
                <FormMessage />
                <FormDescription>
                  Please enter the email address associated with your account
                  and we will send you password reset instructions
                </FormDescription>
              </FormItem>
            )}
          />

          <LoadingBtn
            type="submit"
            loading={isPending}
            className="bg-dark-green mt-5 w-full py-5 font-semibold tracking-wider text-white hover:bg-green-700"
          >
            Reset password
          </LoadingBtn>
        </form>
      </Form>
      <div className="flex justify-between">
        <Link
          className="hover:text-dark-green mt-5 underline"
          to="/auth/sign-in"
        >
          Sign in
        </Link>
      </div>
    </>
  );
};

export default ForgotPassword;
