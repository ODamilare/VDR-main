/* eslint-disable @typescript-eslint/no-explicit-any */
import { useAuth } from "@/api/auth.context";
import {
  useAddDocument,
  useGetCompliance,
  useGetDocuments,
  useGetRequiredDocuments,
} from "@/api/hooks/user.hook";
import { Button } from "@/components/ui/button";
import { Form } from "@/components/ui/form";
import { Skeleton } from "@/components/ui/skeleton";
import { resolveFileUrl } from "@/components/utils";
import FileUploadField from "@/components/utils/file-upload";
import LoadingBtn from "@/components/utils/loading-btn";
import PreviewFileList from "@/components/utils/preview-file";
import { zodResolver } from "@hookform/resolvers/zod";
import { CheckCircle, FileQuestion, XCircle } from "lucide-react";
import { useMemo, useState } from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";

const UserCompliance = () => {
  const [isUploading, setIsUploading] = useState(false);
  const [uploadId, setUploadId] = useState(0);
  const { data: compliance, isPending: isLoadingCompliance } =
    useGetCompliance();
  const { user } = useAuth();
  const isBusiness = user?.business;
  const { data: requiredDocuments, isLoading } = useGetRequiredDocuments();
  const { data: docs, isLoading: isLoadingDocs } = useGetDocuments();
  const { mutateAsync, isPending } = useAddDocument();

  const complianceDocs = useMemo(() => {
    if (!requiredDocuments?.results || !docs?.results) {
      return [];
    }

    const requiredDocsArray = requiredDocuments.results;
    const uploadedDocsArray = docs.results;

    return requiredDocsArray.map((requiredDoc) => {
      const matchingUploadedDoc = uploadedDocsArray.find(
        (uploadedDoc) => uploadedDoc.document?.id === requiredDoc.document.id,
      );

      if (matchingUploadedDoc) {
        // Document has been uploaded by the user
        return {
          id: requiredDoc.document.id,
          name: requiredDoc.document.name,
          url: matchingUploadedDoc.url,
          status: matchingUploadedDoc.status,
          isUploaded: true,
          uploadedDocId: matchingUploadedDoc.id,
        };
      } else {
        // Document is required but not yet uploaded by the user
        return {
          id: requiredDoc.document.id,
          name: requiredDoc.document.name,
          url: null,
          status: null,
          isUploaded: false,
        };
      }
    });
  }, [docs, requiredDocuments]);

  const formSchema = z.any();
  type FormValues = z.infer<typeof formSchema>;
  const form = useForm<FormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: {},
  });
  const handleFileChange = (file: File, onChange: (value: any) => void) => {
    if (!file) return;
    onChange(file);
  };

  const onSubmit = async (data: FormValues) => {
    for (const [key, value] of Object.entries(data)) {
      if (value instanceof File) {
        setIsUploading(true);
        try {
          const url = await resolveFileUrl(value);

          await mutateAsync({ data: { documentId: key, url } });
          setIsUploading(false);
          setUploadId(0);
        } catch (error) {
          setIsUploading(false);
          console.error(`Error processing file for key ${key}:`, error);
        }
      }
    }
  };

  return (
    <div className="rounded-none border-none bg-inherit px-2 shadow-none md:px-6">
      <h1 className="text-dark-green my-2 text-xl font-semibold">
        Compliance Alerts
      </h1>
      {isLoadingCompliance || isLoading || isLoadingDocs ? (
        <div className="space-y-2">
          <Skeleton className="h-4 w-full" />
          <Skeleton className="h-4 w-full" />
          <Skeleton className="h-4 w-full" />
          <Skeleton className="h-4 w-full" />
          <Skeleton className="h-4 w-full" />
          <Skeleton className="h-4 w-full" />
          <Skeleton className="h-4 w-full" />
        </div>
      ) : (
        <div className="flex flex-col gap-5">
          <div className="space-y-4 rounded-xl border p-4">
            <div>
              <p className="font-medium text-gray-800">Users Flagged</p>
              {compliance?.flaggedUsers.length === 0 ? (
                <p className="text-xs text-gray-500">No flagged users</p>
              ) : (
                compliance?.flaggedUsers.map((alert, i) => (
                  <div key={i}>
                    <p className="text-xs text-gray-500">
                      <span className="font-medium text-gray-800">
                        User ID:{" "}
                      </span>{" "}
                      {alert.id}
                    </p>
                    <p className="text-xs text-gray-500">
                      <span className="font-medium text-gray-800">
                        Reason:{" "}
                      </span>{" "}
                      {alert.flagReason}
                    </p>
                  </div>
                ))
              )}
            </div>
            <div>
              <p className="font-medium text-gray-800">Submissions Flagged</p>
              {compliance?.flaggedSubmissions.length === 0 ? (
                <p className="text-xs text-gray-500">No flagged submissions</p>
              ) : (
                compliance?.flaggedSubmissions.map((alert, i) => (
                  <div key={i}>
                    <p className="text-xs text-gray-500">
                      <span className="font-medium text-gray-800">
                        Submission ID:{" "}
                      </span>{" "}
                      {alert.id}
                    </p>
                    <p className="text-xs text-gray-500">
                      <span className="font-medium text-gray-800">
                        Reason:{" "}
                      </span>{" "}
                      {alert.flagReason}
                    </p>
                  </div>
                ))
              )}
            </div>
            <div>
              <p className="font-medium text-gray-800">Transactions Flagged</p>
              {compliance?.flaggedTransactions.length === 0 ? (
                <p className="text-xs text-gray-500">No flagged transactions</p>
              ) : (
                compliance?.flaggedTransactions.map((alert, i) => (
                  <div key={i}>
                    <p className="text-xs text-gray-500">
                      <span className="font-medium text-gray-800">
                        Transaction ID:{" "}
                      </span>{" "}
                      {alert.id}
                    </p>
                    <p className="text-xs text-gray-500">
                      <span className="font-medium text-gray-800">
                        Reason:{" "}
                      </span>{" "}
                      {alert.flagReason}
                    </p>
                  </div>
                ))
              )}
            </div>
          </div>
          {isBusiness && (
            <>
              <h2 className="text-dark-green my-2 text-xl font-semibold">
                Compliance Report
              </h2>

              <Form {...form}>
                <form onSubmit={form.handleSubmit(onSubmit)} className="mb-20">
                  <div className="mp-12 overflow-auto rounded-md border">
                    <table className="min-w-full text-sm">
                      <thead className="bg-muted">
                        <tr>
                          <th className="p-4 text-left font-semibold text-gray-700">
                            Required documents
                          </th>
                          <th className="p-4 text-left font-semibold text-gray-700">
                            Upload status
                          </th>
                          <th className="p-4 text-center font-semibold text-gray-700">
                            Compliance status
                          </th>
                        </tr>
                      </thead>
                      <tbody>
                        {complianceDocs?.map((item) => (
                          <tr key={item.name} className="border-t">
                            <td className="max-w-[20ch] p-4 font-medium">
                              {item.name}
                            </td>
                            <td className="min-w-64 p-4 md:max-w-40 md:min-w-auto">
                              {uploadId ? (
                                <FileUploadField
                                  control={form.control}
                                  name={String(item.id)}
                                  label=""
                                  onReset={() =>
                                    form.setValue(String(item.id), undefined)
                                  }
                                  handleFileChange={handleFileChange}
                                />
                              ) : item.url ? (
                                <PreviewFileList title=" " files={item.url} />
                              ) : (
                                <>
                                  <span className="text-gray-500">
                                    No upload yet
                                  </span>
                                  <FileUploadField
                                    control={form.control}
                                    name={String(item.id)}
                                    label=""
                                    onReset={() =>
                                      form.setValue(String(item.id), undefined)
                                    }
                                    handleFileChange={handleFileChange}
                                  />
                                </>
                              )}
                            </td>
                            <td className="min-w-64 p-4 md:min-w-auto">
                              {!item.url ? (
                                <div className="flex items-center justify-center gap-1 font-medium text-gray-600">
                                  No document{" "}
                                  <FileQuestion className="h-4 w-4" />
                                </div>
                              ) : item.status === "approved" ? (
                                <div className="flex items-center justify-center gap-1 font-medium text-green-600">
                                  Approved <CheckCircle className="h-4 w-4" />
                                </div>
                              ) : item.status === "rejected" ? (
                                <div className="flex justify-center gap-4">
                                  <div className="flex items-center justify-center gap-1 font-medium text-red-600">
                                    Rejected <XCircle className="h-4 w-4" />
                                  </div>
                                  <Button
                                    className="bg-dark-green hover:bg-green-800"
                                    onClick={() => setUploadId(item.id)}
                                  >
                                    Re-upload
                                  </Button>
                                </div>
                              ) : (
                                <div className="flex items-center justify-center gap-1 font-medium text-yellow-500">
                                  {item.status
                                    ? item.status.charAt(0).toUpperCase() +
                                      item.status.slice(1)
                                    : "Pending Review"}
                                </div>
                              )}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                  <LoadingBtn
                    loading={isPending || isUploading}
                    type="submit"
                    className="bg-dark-green mt-5 min-w-40 py-5 hover:bg-green-800 md:min-w-64"
                  >
                    Update
                  </LoadingBtn>
                </form>
              </Form>
            </>
          )}
        </div>
      )}
    </div>
  );
};

export default UserCompliance;
