import { useState } from "react";
import { Eye, EyeOff } from "lucide-react";
import { Input } from "../ui/input";
import { cn } from "../../lib/utils";
import { ControllerRenderProps } from "react-hook-form";

interface PasswordInputProps {
  field: ControllerRenderProps;
  placeholder?: string;
  className?: string;
}

const PasswordInput = ({
  field,
  placeholder,
  className,
}: PasswordInputProps) => {
  const [visible, setVisible] = useState(false);

  return (
    <div className="relative">
      <Input
        type={visible ? "text" : "password"}
        placeholder={placeholder || "Password"}
        className={cn("bg-gray-50 pr-10", className)}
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
  );
};
export default PasswordInput;
