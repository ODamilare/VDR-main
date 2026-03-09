import { Loader2 } from "lucide-react";

const LoadingPage = () => {
  return (
    <div className="flex h-screen w-full items-center justify-center">
      Loading...
      <Loader2 className="ml-3 h-4 w-4 animate-spin md:h-8 md:w-8" />
    </div>
  );
};

export default LoadingPage;
