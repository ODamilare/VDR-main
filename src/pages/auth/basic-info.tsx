import { Checkbox } from "@/components/ui/checkbox";
import {
  FormField,
  FormItem,
  FormLabel,
  FormControl,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Eye, EyeOff } from "lucide-react";
import { useState } from "react";
import { useFormContext } from "react-hook-form";

const BasicInfoStep = () => {
  const { control } = useFormContext();
  const [visible, setVisible] = useState(false);
  const [confirmVisible, setConfirmVisible] = useState(false);

  return (
    <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
      <FormField
        control={control}
        name="info.fullName"
        render={({ field }) => (
          <FormItem className="col-span-1 md:col-span-2">
            <FormLabel>Full Name</FormLabel>
            <FormControl>
              <Input
                placeholder="Enter Full name"
                className="bg-gray-50 py-5"
                {...field}
              />
            </FormControl>
            <FormMessage />
          </FormItem>
        )}
      />
      {/* <FormField
        control={control}
        name="info.email"
        render={({ field }) => (
          <FormItem>
            <FormLabel>Email</FormLabel>
            <FormControl>
              <Input
                type="email" disabled
                className="bg-gray-50 py-5"
                placeholder="Enter email"
                {...field}
              />
            </FormControl>
            <FormMessage />
          </FormItem>
        )}
      /> */}
      <FormField
        control={control}
        name="info.phone"
        render={({ field }) => (
          <FormItem className="md:col-span-2">
            <FormLabel>Phone No</FormLabel>
            <FormControl>
              <Input
                type="tel"
                className="bg-gray-50 py-5"
                placeholder="Enter phone no"
                {...field}
              />
            </FormControl>
            <FormMessage />
          </FormItem>
        )}
      />

      <FormField
        control={control}
        name="info.password"
        render={({ field }) => (
          <FormItem>
            <FormLabel>Password</FormLabel>
            <FormControl>
              <div className="relative">
                <Input
                  type={visible ? "text" : "password"}
                  placeholder="Password"
                  className="bg-gray-50 py-5"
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
        control={control}
        name="info.confirmPassword"
        render={({ field }) => (
          <FormItem>
            <FormLabel>Confirm Password</FormLabel>
            <FormControl>
              <div className="relative">
                <Input
                  type={confirmVisible ? "text" : "password"}
                  placeholder="Confirm Password"
                  className="bg-gray-50 py-5"
                  {...field}
                />
                <button
                  type="button"
                  onClick={() => setConfirmVisible(!confirmVisible)}
                  className="absolute top-1/2 right-3 -translate-y-1/2 text-gray-500"
                  tabIndex={-1}
                >
                  {confirmVisible ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </div>
            </FormControl>
            <FormMessage />
          </FormItem>
        )}
      />
      <FormField
        control={control}
        name="info.termsAgreed"
        render={({ field }) => (
          <FormItem className="col-span-1 md:col-span-2">
            <div className="flex gap-2">
              <FormControl>
                <Checkbox
                  checked={field.value}
                  onCheckedChange={field.onChange}
                />
              </FormControl>

              <FormLabel>
                I agree to the{" "}
                <a
                  href="/terms"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-dark-green underline"
                >
                  Terms & Conditions
                </a>{" "}
                and{" "}
                <a
                  href="/privacy"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-dark-green underline"
                >
                  Privacy Policy
                </a>
              </FormLabel>
            </div>
            <FormMessage />
          </FormItem>
        )}
      />
    </div>
  );
};

export default BasicInfoStep;
