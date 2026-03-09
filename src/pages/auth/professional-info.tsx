import {
  FormField,
  FormItem,
  FormLabel,
  FormControl,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import FileUploadList from "@/components/utils/multi-file-upload";
import { useFormContext } from "react-hook-form";

const ProfessionalInfoStep = () => {
  const { control, watch, getValues, setValue } = useFormContext();

  const handleAddFile = (fieldName: string, file: File) => {
    if (!file) return;
    console.log({ fieldName, file });
    const currentFiles = getValues(fieldName as string) as (File | string)[];
    console.log({ currentFiles });
    if (currentFiles) setValue(fieldName as string, [...currentFiles, file]);
    else setValue(fieldName as string, [file]);
  };

  const handleRemoveFile = (fieldName: string, index: number) => {
    const currentFiles = getValues(fieldName as string) as (File | string)[];

    const updated = currentFiles.slice();
    updated.splice(index, 1);

    setValue(fieldName as string, updated);
  };

  return (
    <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
      <FormField
        control={control}
        name="expertise"
        render={({ field }) => (
          <FormItem>
            <FormLabel>Areas of expertise</FormLabel>
            <FormControl>
              <Input
                placeholder="Enter areas of expertise"
                className="bg-gray-50 py-5"
                {...field}
              />
            </FormControl>
            <FormMessage />
          </FormItem>
        )}
      />
      <FormField
        control={control}
        name="experience"
        render={({ field }) => (
          <FormItem>
            <FormLabel>Years of experience</FormLabel>
            <FormControl>
              <Input
                placeholder="Enter years of experience"
                className="bg-gray-50 py-5"
                type="number"
                {...field}
              />
            </FormControl>
            <FormMessage />
          </FormItem>
        )}
      />
      <FileUploadList
        label="Certifications"
        description="Upload digital copies of your professional certifications"
        files={watch("certifications")}
        fieldName="certifications"
        onAddFile={handleAddFile}
        onRemoveFile={handleRemoveFile}
        addLabel="Add a certification"
      />
      <FileUploadList
        label="Work History"
        description=" Upload your resume, CV, or other work history documents"
        files={watch("workHistory")}
        fieldName="workHistory"
        onAddFile={handleAddFile}
        onRemoveFile={handleRemoveFile}
        addLabel="Add work history"
      />
    </div>
  );
};

export default ProfessionalInfoStep;
