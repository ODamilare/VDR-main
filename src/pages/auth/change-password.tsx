import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { z } from "zod";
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
import {
  useAdminChangePassword,
  useResetPassword,
} from "@/api/hooks/auth.hook";
import { Eye, EyeOff } from "lucide-react";
import { useState } from "react";
import { useSearchParams } from "react-router";
import { toast } from "sonner";

const ChangePassword = ({ role }: { role?: string }) => {
  if (role === "admin") {
    return <AdminChangePassword />;
  } else {
    return <UserChangePassword />;
  }
};

const AdminChangePassword = () => {
  const FormSchema = z
    .object({
      oldPassword: z.string().min(1, "Old Password is required"),
      newPassword: z.string().min(1, "New Password is required"),
      confirmNewPassword: z.string().min(1, "Confirm Password is required"),
    })
    .refine((data) => data.newPassword === data.confirmNewPassword, {
      message: "Passwords do not match",
      path: ["confirmNewPassword"],
    });
  const { mutate: changeAdminPassword, isPending: isChangingAdminPassword } =
    useAdminChangePassword();
  const [visible, setVisible] = useState(false);
  const [newPasswordVisible, setNewPasswordVisible] = useState(false);
  const [confirmPasswordVisible, setConfirmPasswordVisible] = useState(false);

  const form = useForm<z.infer<typeof FormSchema>>({
    resolver: zodResolver(FormSchema),
    defaultValues: {
      oldPassword: "",
      newPassword: "",
      confirmNewPassword: "",
    },
  });

  const onSubmit = (data: z.infer<typeof FormSchema>) => {
    const finalData = {
      oldPassword: data.oldPassword,
      newPassword: data.newPassword,
    };
    changeAdminPassword(finalData);
  };

  return (
    <>
      <h2 className="text-center text-xl font-medium">Change password</h2>

      <Form {...form}>
        <form
          onSubmit={form.handleSubmit(onSubmit)}
          className="my-6 w-full space-y-5"
        >
          <FormField
            control={form.control}
            name="oldPassword"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Old Password</FormLabel>
                <FormControl>
                  <div className="relative">
                    <Input
                      type={visible ? "text" : "password"}
                      placeholder="Old password"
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
          <FormField
            control={form.control}
            name="newPassword"
            render={({ field }) => (
              <FormItem>
                <FormLabel>New Password</FormLabel>
                <FormControl>
                  <div className="relative">
                    <Input
                      type={newPasswordVisible ? "text" : "password"}
                      placeholder="New password"
                      className="bg-gray-50 py-5 pr-10"
                      {...field}
                    />
                    <button
                      type="button"
                      onClick={() => setNewPasswordVisible(!newPasswordVisible)}
                      className="absolute top-1/2 right-3 -translate-y-1/2 text-gray-500"
                      tabIndex={-1}
                    >
                      {newPasswordVisible ? (
                        <EyeOff size={18} />
                      ) : (
                        <Eye size={18} />
                      )}
                    </button>
                  </div>
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
          <FormField
            control={form.control}
            name="confirmNewPassword"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Confirm New Password</FormLabel>
                <FormControl>
                  <div className="relative">
                    <Input
                      type={confirmPasswordVisible ? "text" : "password"}
                      placeholder="Confirm new password"
                      className="bg-gray-50 py-5 pr-10"
                      {...field}
                    />
                    <button
                      type="button"
                      onClick={() =>
                        setConfirmPasswordVisible(!confirmPasswordVisible)
                      }
                      className="absolute top-1/2 right-3 -translate-y-1/2 text-gray-500"
                      tabIndex={-1}
                    >
                      {confirmPasswordVisible ? (
                        <EyeOff size={18} />
                      ) : (
                        <Eye size={18} />
                      )}
                    </button>
                  </div>
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          <LoadingBtn
            type="submit"
            loading={isChangingAdminPassword}
            className="bg-dark-green mt-5 w-full py-5 font-semibold tracking-wider text-white hover:bg-green-700"
          >
            Change password
          </LoadingBtn>
        </form>
      </Form>
    </>
  );
};
const UserChangePassword = () => {
  const UserFormSchema = z
    .object({
      password: z.string().min(1, "Password is required"),
      confirmNewPassword: z.string().min(1, "Confirm Password is required"),
    })
    .refine((data) => data.password === data.confirmNewPassword, {
      message: "Passwords do not match",
      path: ["confirmNewPassword"],
    });
  const [searchParams] = useSearchParams();
  const token = searchParams.get("token");
  const { mutate, isPending } = useResetPassword();
  const [newPasswordVisible, setNewPasswordVisible] = useState(false);
  const [confirmPasswordVisible, setConfirmPasswordVisible] = useState(false);

  const form = useForm<z.infer<typeof UserFormSchema>>({
    resolver: zodResolver(UserFormSchema),
    defaultValues: {
      password: "",
      confirmNewPassword: "",
    },
  });

  const onSubmit = (data: z.infer<typeof UserFormSchema>) => {
    if (!token) {
      toast.error("Missing token", {
        description: "Please start again",
      });
      return;
    }
    const finalData = {
      token: token,
      password: data.password,
    };
    mutate(finalData);
  };

  return (
    <>
      <h2 className="text-center text-xl font-medium">Change password</h2>

      <Form {...form}>
        <form
          onSubmit={form.handleSubmit(onSubmit)}
          className="my-6 w-full space-y-5"
        >
          <FormField
            control={form.control}
            name="password"
            render={({ field }) => (
              <FormItem>
                <FormLabel>New Password</FormLabel>
                <FormControl>
                  <div className="relative">
                    <Input
                      type={newPasswordVisible ? "text" : "password"}
                      placeholder="New password"
                      className="bg-gray-50 py-5 pr-10"
                      {...field}
                    />
                    <button
                      type="button"
                      onClick={() => setNewPasswordVisible(!newPasswordVisible)}
                      className="absolute top-1/2 right-3 -translate-y-1/2 text-gray-500"
                      tabIndex={-1}
                    >
                      {newPasswordVisible ? (
                        <EyeOff size={18} />
                      ) : (
                        <Eye size={18} />
                      )}
                    </button>
                  </div>
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
          <FormField
            control={form.control}
            name="confirmNewPassword"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Confirm New Password</FormLabel>
                <FormControl>
                  <div className="relative">
                    <Input
                      type={confirmPasswordVisible ? "text" : "password"}
                      placeholder="Confirm new password"
                      className="bg-gray-50 py-5 pr-10"
                      {...field}
                    />
                    <button
                      type="button"
                      onClick={() =>
                        setConfirmPasswordVisible(!confirmPasswordVisible)
                      }
                      className="absolute top-1/2 right-3 -translate-y-1/2 text-gray-500"
                      tabIndex={-1}
                    >
                      {confirmPasswordVisible ? (
                        <EyeOff size={18} />
                      ) : (
                        <Eye size={18} />
                      )}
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
            Change password
          </LoadingBtn>
        </form>
      </Form>
    </>
  );
};

export default ChangePassword;
