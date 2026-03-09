/* eslint-disable @typescript-eslint/no-explicit-any */
import { Control } from "react-hook-form";
import { X, Upload, FileText, Image as ImageIcon } from "lucide-react";
import {
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "../ui/form";
import { Button } from "../ui/button";

interface FileUploadFieldProps {
  control: Control<any>;
  name: string;
  label: string;
  description?: string;
  acceptTypes?: string;
  maxSizeText?: string;
  onReset: (fieldName: string) => void;
  handleFileChange: (file: File, onChange: (...event: any[]) => void) => void;
}

const FileUploadField = ({
  control,
  name,
  label,
  description,
  acceptTypes = ".pdf,.png,.jpg,.jpeg",
  maxSizeText = "PDF, PNG, or JPG",
  onReset,
  handleFileChange,
}: FileUploadFieldProps) => {
  return (
    <FormField
      control={control}
      name={name}
      render={({ field }) => (
        <FormItem>
          <FormLabel>{label}</FormLabel>
          {description && <FormDescription>{description}</FormDescription>}
          <div className="mt-2">
            {field.value ? (
              <div className="bg-muted/50 flex items-center rounded-md border p-3">
                <div className="flex flex-1 items-center gap-2">
                  {typeof field.value === "string" ? (
                    // Handle string value from backend
                    <>
                      {field.value.includes("pdf") ? (
                        <FileText className="text-muted-foreground h-6 w-6" />
                      ) : (
                        <ImageIcon className="text-muted-foreground h-6 w-6" />
                      )}
                      <span className="text-sm truncate max-w-[20ch] md:max-w-[40ch]">{field.value}</span>
                    </>
                  ) : (
                    // Handle file object from user upload
                    <>
                      {field.value.name?.toLowerCase().includes(".pdf") ? (
                        <FileText className="text-muted-foreground h-6 w-6" />
                      ) : (
                        <ImageIcon className="text-muted-foreground h-6 w-6" />
                      )}
                      <span className="text-sm">{field.value.name}</span>
                    </>
                  )}
                </div>
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  onClick={() => onReset(name)}
                >
                  <X className="h-4 w-4" />
                </Button>
              </div>
            ) : (
              <FormControl>
                <div className="flex w-full items-center justify-center">
                  <label className="bg-muted/50 hover:bg-muted flex h-32 w-full cursor-pointer flex-col items-center justify-center rounded-lg border-2 border-dashed">
                    <div className="flex flex-col items-center justify-center pt-5 pb-6">
                      <Upload className="text-muted-foreground mb-2 h-8 w-8" />
                      <p className="text-muted-foreground mb-2 text-sm">
                        <span className="font-semibold">Click to upload</span>{" "}
                        or drag and drop
                      </p>
                      <p className="text-muted-foreground text-xs">
                        {maxSizeText}
                      </p>
                    </div>
                    <input
                      type="file"
                      className="hidden"
                      accept={acceptTypes}
                      onChange={(e) => {
                        if (e.target.files?.[0]) {
                          handleFileChange(e.target.files[0], field.onChange);
                        }
                      }}
                    />
                  </label>
                </div>
              </FormControl>
            )}
          </div>
          <FormMessage />
        </FormItem>
      )}
    />
  );
};
export default FileUploadField;
