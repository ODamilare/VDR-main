import { Button } from "@/components/ui/button";
import { useNavigate } from "react-router";

const Auth = () => {
  const navigate = useNavigate();

  return (
    <>
      <p className="mt-4 text-center text-lg leading-relaxed font-medium text-gray-700">
        You’ve been invited to join our platform, where you can discover, submission,
        and collaborate on high-value electrical projects.
      </p>
      <hr className="border-dark-green my-8 w-full border-t" />
      <p className="text-center text-base font-medium text-gray-600">
        To get started, click on your desired action below
      </p>
      <div className="mt-8 space-y-6">
        <Button
          variant="outline"
          className="border-dark-green text-dark-green w-full py-5 hover:bg-green-50 hover:text-green-800"
          onClick={() => navigate("sign-in")}
        >
          Sign in
        </Button>

        <Button
          className="bg-dark-green border-dark-green w-full py-5 text-white hover:bg-green-800"
          onClick={() => navigate("sign-up?type=individual")}
        >
          Sign up
        </Button>
      </div>
    </>
  );
};
export default Auth;
