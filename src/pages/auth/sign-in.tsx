import { useState } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { Eye, EyeOff } from "lucide-react";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import LoadingBtn from "@/components/utils/loading-btn";
import { useLogin } from "@/api/hooks/auth.hook";
import { Link } from "react-router";

const FormSchema = z.object({
  email: z
    .string()
    .min(1, "Email is required.")
    .email("Please enter a valid email."),
  password: z.string().min(1, "Password is required"),
});

const SignIn = () => {
  const [visible, setVisible] = useState(false);
  const { mutate, isPending } = useLogin();
  const form = useForm<z.infer<typeof FormSchema>>({
    resolver: zodResolver(FormSchema),
    defaultValues: {
      email: "",
      password: "",
    },
  });

  const onSubmit = (data: z.infer<typeof FormSchema>) => {
    mutate(data);
  };

  return (
    <>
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

          {/* Password */}
          <FormField
            control={form.control}
            name="password"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Password</FormLabel>
                <FormControl>
                  <div className="relative">
                    <Input
                      type={visible ? "text" : "password"}
                      placeholder="Password"
                      className="bg-gray-50 py-5 pr-10"
                      {...field}
                    />
                    <button
                      type="button"
                      onClick={() => setVisible(!visible)}
                      className="absolute top-1/2 right-3 -translate-y-1/2 text-gray-500"
                      tabIndex={-1}
                    >
                      {visible ? <EyeOff size={18} /> : <Eye size={18} />}
                    </button>
                  </div>
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          <LoadingBtn
            type="submit"
            loading={isPending}
            className="bg-dark-green mt-5 w-full py-5 font-semibold tracking-wider text-white hover:bg-green-700"
          >
            Sign in
          </LoadingBtn>
        </form>
      </Form>
      <Link
        className="hover:text-dark-green mt-5 underline"
        to="/auth/forgot-password"
      >
        Forgot password?
      </Link>
    </>
  );
};

export default SignIn;
