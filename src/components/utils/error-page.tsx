import { Button } from "../ui/button";

const ErrorPage = ({
  error,
  refetch,
}: {
  error: Error;
  refetch: () => void;
}) => {
  console.error("Error: ", error);
  return (
    <div className="mt-2 rounded-md border">
      <div className="flex h-80 flex-col items-center justify-center gap-6">
        <p className="font-medium text-red-700">
          {error.message === "Network Error"
            ? "Network Error. Please check your connection."
            : error.message || "Something went wrong. Try again."}
        </p>
        <Button onClick={refetch} variant="destructive" className="bg-red-700">
          Retry
        </Button>
      </div>
    </div>
  );
};

export default ErrorPage;
