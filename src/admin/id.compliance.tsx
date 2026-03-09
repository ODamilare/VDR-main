import { Button } from "@/components/ui/button";
import {
  CheckCircle,
  XCircle,
  ArrowLeft,
  SendHorizontal,
  EllipsisVertical,
} from "lucide-react";
import { useNavigate, useParams, useSearchParams } from "react-router";
import PreviewFileList from "@/components/utils/preview-file";
import {
  useApproveUser,
  useFlagUser,
  useGetBvnDetails,
  useGetCategoryDocuments,
  useGetNinDetails,
  useGetOrganisation,
  useGetOrganisationDocuments,
  useGetSingleUOperator,
  useValidateDoc,
} from "@/api/hooks/admin.hook";
import { formatDate, getUserStatus } from "@/components/utils";
import LoadingBtn from "@/components/utils/loading-btn";
import LoadingPage from "@/components/utils/loading-page";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import ErrorPage from "@/components/utils/error-page";
import { z } from "zod";
import { useMemo, useState } from "react";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { AlertDialog } from "@radix-ui/react-alert-dialog";
import FlagModal, { FlagFormValues } from "@/components/modals/flag.modal";

const formSchema = z.object({
  message: z.string().min(1, "Message is required"),
});
type formValues = z.infer<typeof formSchema>;

const ComplianceDetail = () => {
  const navigate = useNavigate();
  const { id } = useParams();
  const [searchParams] = useSearchParams();
  const [openFlagModal, setOpenFlagModal] = useState(false);
  const [showPop, setShowPop] = useState(false);

  const userType = searchParams.get("type");

  const {
    data: organization,
    isLoading: isLoadingOrganization,
    error,
    refetch,
  } = useGetOrganisation(+id!, userType === "organisation");

  const { mutateAsync: flag, isPending: isFlagging } = useFlagUser();
  const { mutate: approve, isPending: isApproving } = useApproveUser();

  const { data: operator, isLoading: isLoadingOperator } =
    useGetSingleUOperator(id as string, userType === "operator");

  const { data, isLoading } = useGetOrganisationDocuments(
    id as string,
    userType === "organisation",
  );
  const { data: categoryData } = useGetCategoryDocuments(
    Number(organization?.category.id) || 0,
  );
  const { mutate, isPending } = useValidateDoc();
  const { data: ninInfo, isLoading: isLoadingBvn } = useGetNinDetails(
    id as string,
    userType === "operator",
  );
  const { data: bvnInfo, isLoading: isLoadingNin } = useGetBvnDetails(
    id as string,
    userType === "operator",
  );
  const pageIsLoading = isLoadingOperator || isLoadingOrganization || isLoading;
  const handleValidate = ({
    documentId,
    action,
  }: {
    documentId: string;
    action: "approve" | "reject";
  }) => {
    mutate({ documentId, action });
  };

  const userDetail = [
    {
      label: "Name",
      value:
        userType === "organisation" ? organization?.name : operator?.fullName,
    },
    {
      label: userType === "organisation" ? "Address" : "Email",
      value:
        userType === "organisation" ? organization?.address : operator?.email,
    },
    {
      label: userType === "organisation" ? "Registration Number" : "Phone no",
      value:
        userType === "organisation"
          ? organization?.registrationNumber
          : operator?.phone,
    },
    {
      label: userType === "organisation" ? "TIN" : "BVN",
      value:
        userType === "organisation"
          ? organization?.taxNumber
          : operator?.profile.bvn,
    },
    {
      label: userType === "organisation" ? "Members" : "NIN",
      value:
        userType === "organisation"
          ? organization?.userCount
          : operator?.profile.nationalId,
    },
    {
      label: "Account Type",
      value: <span className="capitalize">{userType}</span>,
    },

    {
      label: "Date Joined",
      value:
        userType === "organisation"
          ? formatDate(organization?.createdAt)
          : formatDate(operator?.createdAt),
    },
  ];
  const adminDetail = [
    {
      label: "Full Name",
      value:
        userType === "organisation" ? organization?.name : operator?.fullName,
    },
    {
      label: "Email",
      value:
        userType === "organisation" ? organization?.address : operator?.email,
    },
    // {
    //   label: "BVN",
    //   value:
    //     userType === "organisation"
    //       ? organization?.registrationNumber
    //       : operator?.phone,
    // },

    // {
    //   label: "NIN",
    //   value:
    //     userType === "organisation"
    //       ? organization?.userCount
    //       : operator?.profile.nationalId,
    // },
  ];

  const complianceDocs = useMemo(() => {
    if (!categoryData?.results || !data?.results) {
      return [];
    }

    const requiredDocsArray = categoryData.results;
    const uploadedDocsArray = data.results;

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
  }, [data, categoryData]);

  const form = useForm<formValues>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      message: "",
    },
  });

  const onSubmit = async (data: formValues) => {
    // await mutateAsync({
    //   id: transactionID,
    //   data: { message: data.message, recipientId },
    // });
    console.log({ data });
    form.reset();
  };
  const userId = userType === "organisation" ? organization?.id : operator?.id;

  const handleFlag = async (data: FlagFormValues) => {
    await flag({ id: String(userId), data });
    setOpenFlagModal(false);
    setShowPop(false);
  };

  if (pageIsLoading) return <LoadingPage />;
  if (error) return <ErrorPage error={error} refetch={refetch} />;

  return (
    <AlertDialog open={openFlagModal} onOpenChange={setOpenFlagModal}>
      <div className="p-4">
        <div className="flex items-center justify-between">
          <Button
            variant="ghost"
            onClick={() => navigate(-1)}
            className="-ml-5"
          >
            <span className="bg-dark-green/10 flex h-8 w-8 items-center justify-center rounded-full">
              <ArrowLeft className="text-dark-green" />
            </span>
            All Compliance
          </Button>
          <div className="hidden items-center gap-4 md:flex">
            <LoadingBtn
              type="button"
              loading={isApproving}
              variant="outline"
              onClick={() => approve(String(userId))}
              className="text-green-bg border-green-bg min-w-24 border bg-inherit hover:text-green-700"
            >
              Approve
            </LoadingBtn>
            <LoadingBtn
              loading={isFlagging}
              type="button"
              onClick={() => setOpenFlagModal(true)}
              variant="outline"
              className="min-w-24 border border-red-600 bg-inherit text-red-600 hover:text-red-700"
            >
              Flag
            </LoadingBtn>
          </div>
          <Popover open={showPop} onOpenChange={setShowPop}>
            <PopoverTrigger asChild>
              <button
                aria-label="Options"
                className="cursor-pointer md:hidden"
                title="Options"
                onClick={() => setShowPop(!showPop)}
              >
                <EllipsisVertical className="text-dark-grey text-2xl" />
              </button>
            </PopoverTrigger>
            <PopoverContent className="mr-6 w-52 py-2 pr-1 pl-2">
              <ul className="text-sm">
                <li>
                  <LoadingBtn
                    loading={isApproving}
                    onClick={() => approve(String(userId))}
                    variant="ghost"
                    type="button"
                    className="flex w-full cursor-pointer items-center justify-start gap-3 rounded px-2 py-3 text-start font-medium text-green-900 hover:bg-green-50 hover:text-green-700"
                  >
                    Approve
                  </LoadingBtn>
                </li>
                <li>
                  <LoadingBtn
                    loading={isFlagging}
                    onClick={() => setOpenFlagModal(true)}
                    variant="ghost"
                    className="mt-2 flex w-full cursor-pointer items-center justify-start gap-3 rounded px-2 py-3 text-start font-medium text-red-600 hover:bg-red-50 hover:text-red-500"
                  >
                    Flag
                  </LoadingBtn>
                </li>
              </ul>
            </PopoverContent>
          </Popover>
        </div>

        <span
          className={`${getUserStatus(organization).includes("Flagged") ? "text-red-600" : getUserStatus(organization).includes("Approved") ? "text-dark-green" : getUserStatus(organization).includes("Pending") ? "text-yellow" : "text-dark-grey"}`}
        >
          {getUserStatus(organization)}
        </span>
        <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-3">
          {/* LEFT COLUMN */}
          <div className="space-y-6">
            <div className="rounded-md border p-4">
              <h1 className="mb-4 text-lg text-center font-semibold">User information</h1>
              <ul className="space-y-4 text-sm text-gray-700">
                {userDetail.map((detail, index) => (
                  <li key={index}>
                    <strong>{detail.label}: </strong>
                    {detail.value}
                  </li>
                ))}
                {userType === "organisation" && (
                  <li>
                    <strong>Category: </strong>
                    {organization?.category?.name || "N/A"}
                  </li>
                )}
              </ul>
              {userType === "organisation" && (
                <>
                  <p className="my-2 text-center font-semibold">
                    Admin information
                  </p>
                  <ul className="space-y-4 text-sm text-gray-700">
                    {adminDetail.map((detail, index) => (
                      <li key={index}>
                        <strong>{detail.label}: </strong>
                        {detail.value}
                      </li>
                    ))}
                  </ul>
                  <div>
                    <div>
                      <h2 className="my-2 text-center font-semibold">
                        Identification status
                      </h2>
                      <p>
                        <strong>NIN: </strong>
                        {organization?.userCount}
                        <strong className="ml-3">Status: </strong>
                        {ninInfo?.results?.verification?.status || "N/A"}
                      </p>
                      <p>
                        <strong>BVN: </strong>
                        {organization?.userCount}
                        <strong className="ml-3">Status: </strong>
                        {bvnInfo?.results?.verification?.status || "N/A"}
                      </p>
                    </div>
                  </div>
                </>
              )}
            </div>
            <div className="rounded-md border p-4">
              <h2 className="mb-4 text-lg font-semibold">Comments</h2>
              <Form {...form}>
                <form
                  onSubmit={form.handleSubmit(onSubmit)}
                  className="mt-auto flex items-center justify-between gap-2"
                >
                  <FormField
                    control={form.control}
                    name="message"
                    render={({ field }) => (
                      <FormItem className="basis-10/12">
                        <FormControl>
                          <Input
                            placeholder="Comments"
                            className="bg-gray-50 py-5"
                            {...field}
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <LoadingBtn
                    loading={isPending}
                    title="Send"
                    aria-label="Send"
                    type="submit"
                    className="w-12 bg-green-700 py-5 font-semibold text-white hover:bg-green-800"
                  >
                    <SendHorizontal />
                  </LoadingBtn>
                </form>
              </Form>
            </div>
          </div>
          <div className="lg:col-span-2">
            <div className="overflow-auto rounded-md border">
              {userType === "operator" && (
                <div className="p-4">
                  {isLoadingNin || isLoadingBvn ? (
                    <div className="my-4 space-y-3">
                      <Skeleton className="h-8 w-full" />
                      <Skeleton className="h-8 w-full" />
                    </div>
                  ) : (
                    <div className="mb-4">
                      <h2 className="mb-4 text-lg font-semibold">
                        Identification status
                      </h2>
                      <p>
                        <strong>NIN: </strong>
                        {ninInfo?.results?.verification?.status || "N/A"}
                      </p>
                      <p>
                        <strong>BVN: </strong>
                        {bvnInfo?.results?.verification?.status || "N/A"}
                      </p>
                    </div>
                  )}
                </div>
              )}
              {userType === "organisation" && (
                <table className="min-w-full text-sm">
                  <thead className="bg-muted">
                    <tr>
                      <th className="p-4 text-left font-semibold text-gray-700">
                        Required documents
                      </th>
                      <th className="p-4 text-left font-semibold text-gray-700">
                        Upload status
                      </th>
                      <th className="p-4 text-left font-semibold text-gray-700">
                        Compliance status
                      </th>
                    </tr>
                  </thead>

                  <tbody>
                    {complianceDocs?.map((document) => (
                      <tr key={document.name} className="border-t">
                        <td className="p-4">{document.name}</td>
                        <td className="p-4 whitespace-nowrap">
                          {document.url ? (
                            <PreviewFileList files={document.url} title=" " />
                          ) : (
                            <span className="min-w-full text-gray-500">
                              No upload yet
                            </span>
                          )}
                        </td>
                        <td className="p-4">
                          {document.status === "approved" ? (
                            <div className="flex items-center gap-1 font-medium text-green-700">
                              Approved <CheckCircle className="h-4 w-4" />
                            </div>
                          ) : document.status === "rejected" ? (
                            <>
                              <div className="flex items-center gap-1 font-medium text-red-700">
                                Rejected <XCircle className="h-4 w-4" />
                              </div>
                              <div className="mt-2 flex gap-2">
                                <LoadingBtn
                                  size="sm"
                                  loading={isPending}
                                  onClick={() =>
                                    handleValidate({
                                      documentId: String(document.id),
                                      action: "approve",
                                    })
                                  }
                                  className="bg-dark-green min-w-28 py-5 hover:bg-green-800"
                                >
                                  Approve
                                </LoadingBtn>
                                <LoadingBtn
                                  size="sm"
                                  disabled
                                  variant="destructive"
                                  className="min-w-24 py-5"
                                >
                                  Reject
                                </LoadingBtn>
                              </div>
                            </>
                          ) : document.status === "pending" && document.url ? (
                            <div className="flex gap-2">
                              <LoadingBtn
                                size="sm"
                                loading={isPending}
                                onClick={() =>
                                  handleValidate({
                                    documentId: String(document.id),
                                    action: "approve",
                                  })
                                }
                                className="bg-dark-green min-w-28 py-5 hover:bg-green-800"
                              >
                                Approve
                              </LoadingBtn>
                              <LoadingBtn
                                size="sm"
                                loading={isPending}
                                onClick={() =>
                                  handleValidate({
                                    documentId: String(document.id),
                                    action: "reject",
                                  })
                                }
                                variant="destructive"
                                className="min-w-24 py-5"
                              >
                                Reject
                              </LoadingBtn>
                            </div>
                          ) : document.status === "pending" ? (
                            <div className="flex gap-2">
                              <LoadingBtn
                                size="sm"
                                className="bg-gray-200 text-gray-600"
                                disabled
                              >
                                Approve
                              </LoadingBtn>
                              <LoadingBtn
                                size="sm"
                                className="bg-gray-200 text-gray-600"
                                disabled
                              >
                                Reject
                              </LoadingBtn>
                            </div>
                          ) : (
                            <span className="text-gray-500">
                              No status available
                            </span>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}
            </div>
          </div>
        </div>
      </div>
      <FlagModal
        action={userType === "organisation" ? "Organisation" : "Operator"}
        isLoading={isFlagging}
        onSubmit={handleFlag}
      />
    </AlertDialog>
  );
};
export default ComplianceDetail;
