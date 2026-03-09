import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { Eye, EyeOff } from "lucide-react";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormMessage,
} from "../components/ui/form";
import { Button } from "../components/ui/button";
import { Input } from "../components/ui/input";
import { useState } from "react";

const FormSchema = z.object({
  email: z.string().email("Please enter a valid email."),
  password: z.string().min(6, "Password must be at least 6 characters."),
});

const RegulatorSignIn = () => {
  const [visible, setVisible] = useState(false);
  const form = useForm<z.infer<typeof FormSchema>>({
    resolver: zodResolver(FormSchema),
    defaultValues: {
      email: "",
      password: "",
    },
  });

  const onSubmit = (data: z.infer<typeof FormSchema>) => {
    console.log({ data });
  };

  return (
    <main className="grid grid-cols-1 md:grid-cols-2">
      <img
        src="/images/banner.png"
        alt="Banner"
        className="h-full min-h-[20rem] w-full object-cover md:min-h-auto"
      />

      <div className="mt-8 flex flex-col items-center px-6 md:px-12">
        <div className="w-full max-w-md">
          <img
            src="/images/logo.jpg"
            alt="Logo"
            className="mx-auto mb-8 h-36 md:h-44"
          />

          <h1 className="text-dark-green mb-2 text-center text-xl font-semibold md:text-2xl">
            Welcome to Lagos Commodities and Futures Exchange Virtual Deal Room
          </h1>

          <p className="font-montserrat text-dark-grey mt-3 mb-6 text-center text-sm font-medium">
            Dear <span className="text-dark-green font-medium">Regulator</span>,
            enter your details to sign in
          </p>

          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-5">
              <p className="text-dark-grey font-montserrat text-base font-medium">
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
                render={({ field }) => (
                  <FormItem>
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

              <Button
                type="submit"
                className="bg-dark-green mt-5 w-full py-5 font-semibold tracking-wider text-white hover:bg-green-700"
              >
                Sign in
              </Button>
            </form>
          </Form>
        </div>
      </div>
    </main>
  );
};
export default RegulatorSignIn;
