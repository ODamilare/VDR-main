import { Button } from "@/components/ui/button";
import { CheckCircle2 } from "lucide-react";
import { useNavigate } from "react-router";

const SignUpCompleted = () => {
  const navigate = useNavigate();
  return (
    <div className="flex mt-12 flex-col items-center justify-center gap-12">
      <div className="border-dark-green flex h-24 w-24 items-center justify-center rounded-full border-2">
        <CheckCircle2 size={80} className="fill-dark-green text-white" />
      </div>
      <p className="text-lg text-center font-medium">
        Your account has been successfully created
      </p>
      <Button
        size="lg"
        onClick={() => navigate("/auth/sign-in")}
        className="bg-dark-green max-w-full w-lg py-5 text-white hover:bg-green-800 hover:text-white"
      >
        Proceed to sign in
      </Button>
    </div>
  );
};

export default SignUpCompleted;
