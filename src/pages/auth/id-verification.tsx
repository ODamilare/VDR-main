import {
  FormField,
  FormItem,
  FormLabel,
  FormControl,
  FormMessage,
  FormDescription,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { useFormContext } from "react-hook-form";
import FileUploadField from "@/components/utils/file-upload";

const IdVerificationStep = () => {
  const { control, setValue } = useFormContext();
  const handleFileChange = (file: File, onChange: (value: File) => void) => {
    if (!file) return;
    onChange(file);
  };

  return (
    <div className="grid grid-cols-1 gap-4 md:grid-cols-2 md:gap-8">
      <FormField
        control={control}
        name="nationalId"
        render={({ field }) => (
          <FormItem>
            <FormLabel>National Identification Number (NIN)</FormLabel>
            <FormControl>
              <Input
                placeholder="NIN"
                type="number"
                className="bg-gray-50 py-5"
                {...field}
              />
            </FormControl>
            <FormDescription>
              Your 11-digit National Identification Number
            </FormDescription>
            <FormMessage />
          </FormItem>
        )}
      />

      <FormField
        control={control}
        name="bvn"
        render={({ field }) => (
          <FormItem>
            <FormLabel>Bank Verification Number (BVN)</FormLabel>
            <FormControl>
              <Input
                type="number"
                placeholder="BVN"
                className="bg-gray-50 py-5"
                {...field}
              />
            </FormControl>
            <FormDescription>
              Your 11-digit Bank Verification Number
            </FormDescription>
            <FormMessage />
          </FormItem>
        )}
      />
      <FileUploadField
        control={control}
        name="proofOfAddress"
        label="Proof of Address"
        description="Upload a utility bill or bank statement as proof of address (PDF or image)"
        onReset={() => setValue("proofOfAddress", null)}
        handleFileChange={handleFileChange}
      />
    </div>
  );
};

export default IdVerificationStep;
