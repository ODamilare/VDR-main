import React from "react";
import { Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";

interface LoadingBtnProps extends React.ComponentProps<typeof Button> {
  loading?: boolean;
  variant?:
    | "default"
    | "destructive"
    | "outline"
    | "secondary"
    | "ghost"
    | "link";
  size?: "sm" | "lg" | "default" | "icon";
}

const LoadingBtn: React.FC<LoadingBtnProps> = ({
  loading,
  children,
  ...props
}) => {
  if (loading) {
    return (
      <Button disabled {...props}>
        <Loader2 className="mr-2 h-4 w-4 animate-spin" />
        Please wait
      </Button>
    );
  }

  return <Button {...props}>{children}</Button>;
};

export default LoadingBtn;
