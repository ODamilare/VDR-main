import { HardDriveUpload, File, Trash2 } from "lucide-react";
import { useRef, useState } from "react";
import { Control, FieldValues, useController } from "react-hook-form";
import { Label } from "@/components/ui/label";

interface UploadFieldProps {
  name: string;
  label: string;
  control: Control<FieldValues, unknown, FieldValues>;
  accept?: string;
}

const UploadField = ({ name, label, control, accept }: UploadFieldProps) => {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [fileName, setFileName] = useState<string | null>(null);

  const {
    field: { onChange, ref },
    fieldState: { error },
  } = useController({
    name,
    control,
  });

  const handleClick = () => {
    fileInputRef.current?.click();
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      onChange(file);
      setFileName(file.name);
    }
  };

  const removeFile = (e: React.MouseEvent) => {
    e.stopPropagation();
    onChange(null);
    setFileName(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  return (
    <div className="w-full space-y-2">
      <Label>{label}</Label>
      <div
        className={`bg-muted text-muted-foreground hover:bg-muted/80 flex h-24 w-full cursor-pointer flex-col items-center justify-center rounded-md border border-dashed transition-colors ${
          fileName ? "border-green-500 bg-green-50" : "border-gray-300"
        }`}
        onClick={handleClick}
      >
        {fileName ? (
          <div className="flex w-full flex-col items-center px-4">
            <div className="flex w-full items-center justify-between">
              <div className="flex items-center space-x-2 overflow-hidden">
                <File className="h-5 w-5 text-green-600" />
                <p className="truncate text-sm text-green-700">{fileName}</p>
              </div>
              <button
                type="button"
                onClick={removeFile}
                className="rounded-full p-1 hover:bg-red-100"
              >
                <Trash2 className="h-4 w-4 text-red-500" />
              </button>
            </div>
            <p className="mt-1 text-xs text-green-600">
              File selected - click to change
            </p>
          </div>
        ) : (
          <>
            <HardDriveUpload className="mb-1 h-5 w-5" />
            <p className="text-sm">Upload file</p>
            <p className="text-xs text-gray-500">Click to browse</p>
          </>
        )}
      </div>
      <input
        type="file"
        accept={accept}
        ref={(e) => {
          ref(e);
          fileInputRef.current = e;
        }}
        onChange={handleFileChange}
        className="hidden"
      />
      {error && <p className="text-sm text-red-500">{error.message}</p>}
    </div>
  );
};

export default UploadField;
