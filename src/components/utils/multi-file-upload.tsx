import { Button } from "@/components/ui/button";
import { FileText, Image as ImageIcon, Plus, X } from "lucide-react";
import { FormDescription, FormLabel } from "../ui/form";

interface FileUploadListProps {
  label: string;
  description?: string;
  fieldName: string;
  files: Array<File | string> | null | undefined;
  onAddFile: (fieldName: string, file: File) => void;
  onRemoveFile: (fieldName: string, index: number) => void;
  acceptedFileTypes?: string;
  addLabel?: string;
}

const FileUploadList = ({
  files,
  fieldName,
  onAddFile,
  label,
  description,
  onRemoveFile,
  acceptedFileTypes = ".pdf,.png,.jpg,.jpeg",
  addLabel = "Add a file",
}: FileUploadListProps) => {
  return (
    <div>
      {label && <FormLabel className="mb-1">{label}</FormLabel>}
      {description && <FormDescription className="my-1">{description}</FormDescription>}

      <div className="space-y-2">
        {files?.map((file, index) => (
          <div
            key={index}
            className="bg-muted/50 flex items-center rounded-md border p-3"
          >
            <div className="flex flex-1 items-center gap-2">
              {typeof file === "string" ? (
                // Handle string value from backend
                <>
                  {file?.includes("pdf") ? (
                    <FileText className="text-muted-foreground h-6 w-6" />
                  ) : (
                    <ImageIcon className="text-muted-foreground h-6 w-6" />
                  )}
                  <span className="max-w-[15ch] truncate text-sm md:max-w-[50ch]">
                    {file}
                  </span>
                </>
              ) : (
                // Handle file object from user upload
                <>
                  {file.name?.toLowerCase().includes(".pdf") ? (
                    <FileText className="text-muted-foreground h-6 w-6" />
                  ) : (
                    <ImageIcon className="text-muted-foreground h-6 w-6" />
                  )}
                  <span className="text-sm">{file.name}</span>
                </>
              )}
            </div>
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={() => onRemoveFile(fieldName, index)}
            >
              <X className="h-4 w-4" />
            </Button>
          </div>
        ))}

        <div className="mt-4 flex w-full items-center justify-center">
          <label className="bg-muted/50 hover:bg-muted flex h-24 w-full cursor-pointer flex-col items-center justify-center rounded-lg border-2 border-dashed">
            <div className="flex flex-col items-center justify-center px-4 py-6">
              <Plus className="text-muted-foreground mb-1 h-6 w-6" />
              <p className="text-muted-foreground text-sm">{addLabel}</p>
            </div>
            <input
              type="file"
              className="hidden"
              accept={acceptedFileTypes}
              onChange={(e) => {
                if (e.target.files?.[0]) {
                  onAddFile(fieldName, e.target.files[0]);
                }
              }}
            />
          </label>
        </div>
      </div>
    </div>
  );
};

export default FileUploadList;
