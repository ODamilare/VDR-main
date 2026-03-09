import { useFormContext } from "react-hook-form";
import FileUploadField from "@/components/utils/file-upload";

const OwnerVerificationStep = () => {
  const { control, setValue } = useFormContext();
  const handleFileChange = (file: File, onChange: (value: File) => void) => {
    if (!file) return;
    onChange(file);
  };

  return (
    <div className="col-span-1 grid grid-cols-1 items-center gap-6 md:col-span-2 md:grid-cols-2">
      <FileUploadField
        control={control}
        name="proofOfAuthority"
        label="Proof of Authority (Letter of authorisation etc)"
        onReset={() => setValue("proofOfAuthority", null)}
        handleFileChange={handleFileChange}
      />
      <FileUploadField
        control={control}
        name="cac"
        label="CAC (Corporate Affairs Commission) Certificate"
        onReset={() => setValue("cac", null)}
        handleFileChange={handleFileChange}
      />
      <FileUploadField
        control={control}
        name="memart"
        label="MEMART (Memorandum and Articles of Association) Certificate"
        onReset={() => setValue("memart", null)}
        handleFileChange={handleFileChange}
      />
    </div>
  );
};

export default OwnerVerificationStep;
