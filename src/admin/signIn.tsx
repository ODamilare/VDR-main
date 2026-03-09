import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { Eye, EyeOff } from "lucide-react";
import { useState } from "react";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";
import { useAdminLogin } from "@/api/hooks/auth.hook";
import LoadingBtn from "@/components/utils/loading-btn";

const FormSchema = z.object({
  email: z
    .string()
    .min(1, "Email address is required.")
    .email("Please enter a valid email."),
  password: z.string().min(1, "Password is required"),
});

const SignIn = () => {
  const [visible, setVisible] = useState(false);
  const { mutate: login, isPending } = useAdminLogin();
  const form = useForm<z.infer<typeof FormSchema>>({
    resolver: zodResolver(FormSchema),
    defaultValues: {
      email: "",
      password: "",
    },
  });

  const onSubmit = (data: z.infer<typeof FormSchema>) => {
    login(data);
  };

  return (
    <>
      <p className="text-dark-grey mt-3 mb-6 text-center text-sm font-medium">
        Dear <span className="text-dark-green font-medium">Admin</span>, enter
        your details to sign in
      </p>
      <Form {...form}>
        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-5">
          <p className="text-dark-grey text-base font-medium">
            Enter these information to sign in
          </p>

          {/* Email Field */}
          <FormField
            control={form.control}
            name="email"
            render={({ field }) => (
              <FormItem>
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
          <FormField
            control={form.control}
            name="password"
            render={({ field, formState }) => (
              <FormItem>
                <FormControl>
                  <div className="relative">
                    <Input
                      type={visible ? "text" : "password"}
                      placeholder="Password"
                      className={cn(
                        "bg-gray-50 py-5",
                        formState.errors.password
                          ? "border-red-500"
                          : "border-gray-300",
                      )}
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
            className="bg-dark-green mt-5 w-full py-5 font-semibold tracking-wider text-white hover:bg-green-700"
            loading={isPending}
          >
            Sign in
          </LoadingBtn>
          {/* <Button>Sign in</Button> */}
        </form>
      </Form>
    </>
  );
};
export default SignIn;
