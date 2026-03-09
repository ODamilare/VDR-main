import { cn } from "@/lib/utils";
import { useFormContext } from "react-hook-form";

const UserTypeSelectionStep = () => {
  const { watch, setValue } = useFormContext();
  const userType = watch("userType");
  return (
    <>
      {/* Account Type Selector */}
      <p className="text-dark-grey text-center text-sm font-medium">
        Select account type to continue your sign up process
      </p>
      <div className="my-6 flex justify-center gap-6">
        {["individual", "business"].map((type) => (
          <button
            key={type}
            type="button"
            onClick={() => {
              setValue("userType", type as "individual" | "business");
            }}
            className={cn(
              "rounded-lg border p-4 text-left text-sm shadow-sm transition-all",
              userType === type
                ? "border-green-600 bg-green-50"
                : "border-gray-300 bg-white",
            )}
          >
            <p className="font-semibold text-green-700 capitalize">{type}</p>
            <p className="mt-1 text-xs text-gray-500">
              {type === "individual"
                ? "This is an account for freelancers, engineers, and independent suppliers who want to submission on deals, provide services, or supply materials."
                : "This is an account for registered companies, vendors, and large-scale suppliers that want to manage multiple deals, submission at scale, and build credibility."}
            </p>
          </button>
        ))}
      </div>
    </>
  );
};

export default UserTypeSelectionStep;
