import { useNavigate, useParams } from "react-router";
import { ArrowLeft, Award } from "lucide-react";
import { Dialog } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import AddCommentModal from "@/components/modals/add-comment.modal";
import LoadingPage from "@/components/utils/loading-page";
import { formatDate, formatNumberWithCommas } from "@/components/utils";
import PreviewFileList from "@/components/utils/preview-file";
import { AlertDialog } from "@/components/ui/alert-dialog";
// import FlagSubmissionModal from "@/components/modals/flag.modal";
// import { useState } from "react";
import { useGetSingleSubmission } from "@/api/hooks/admin.hook";
import { Badge } from "@/components/ui/badge";
import ErrorPage from "@/components/utils/error-page";

const SubmissionDetail = () => {
  // const [openFlagModal, setOpenFlagModal] = useState(false);
  const { id } = useParams();
  const navigate = useNavigate();

  const { data, isLoading, error, refetch } = useGetSingleSubmission(
    id as string,
  );
  // const onSubmit = (data: FlagFormValues) => {
  //   console.log({ data });
  // };
  const details = [
    { label: "Transaction Name", value: data?.transaction?.name },
    // { label: "Transaction Owner", value: data?.transaction?.author?.fullName },
    {
      label: "Transaction Type",
      value: <span className="capitalize">{data?.transaction?.type}</span>,
    },
    {
      label: "Transaction Permission",
      value: (
        <span className="capitalize">{data?.transaction?.permission}</span>
      ),
    },
    { label: "Date Created", value: formatDate(data?.transaction?.createdAt) },
    { label: "Deadline", value: formatDate(data?.transaction?.deadline) },
    {
      label: "Transaction Size",
      value: `${data?.transaction?.currency === "NGN" ? "₦ " : "$"} ${formatNumberWithCommas(data?.transaction?.size)}`,
    },
  ];

  const submissionDetails = [
    {
      label: "Operator Name",
      value: data?.business ? data?.business?.name : data?.author?.fullName,
    },
    {
      label: "Material Cost",
      value: `${data?.transaction?.currency === "NGN" ? "₦ " : "$"} ${formatNumberWithCommas(data?.materialCost)}`,
    },
    {
      label: "Labour Cost",
      value: `${data?.transaction?.currency === "NGN" ? "₦ " : "$"} ${formatNumberWithCommas(data?.laborCost)}`,
    },
    {
      label: "Miscellaneous Expenses",
      value: `${data?.transaction?.currency === "NGN" ? "₦ " : "$"} ${formatNumberWithCommas(data?.miscellaneousExpenses)}`,
    },
    {
      label: "Submission Timeline",
      value: <span className="capitalize">{data?.timeline} weeks</span>,
    },
    { label: "Date Created", value: formatDate(data?.createdAt) },
    { label: "Additional Comments", value: data?.comments || "N/A" },
  ];

  if (isLoading) return <LoadingPage />;

  if (error) return <ErrorPage refetch={refetch} error={error} />;
  return (
    // <AlertDialog open={openFlagModal} onOpenChange={setOpenFlagModal}>
    <AlertDialog>
      <Dialog>
        <div className="px-2 md:px-6">
          <div className="mt-4 flex justify-between">
            <Button variant="ghost" onClick={() => navigate(-1)}>
              <span className="bg-dark-green/10 flex h-8 w-8 items-center justify-center rounded-full">
                <ArrowLeft className="text-dark-green" />
              </span>
              All Submissions
            </Button>
            {/* <Button
              variant="default"
              className="bg-dark-green hover:bg-dark-green/80"
            >
              Approve Submission
            </Button> */}
          </div>
          <div className="my-8 grid grid-cols-1 gap-8 md:grid-cols-12">
            <section className="border-dark-green/10 mb-20 rounded-lg border p-4 md:col-span-3 md:mb-0 md:rounded-2xl">
              <h2 className="text-dark-green text-center text-lg font-medium md:text-left">
                Transaction Information
              </h2>

              <div className="mt-5 space-y-5">
                {details.map((item) => (
                  <div key={item.label}>
                    <p className="text-sm text-gray-500">{item.label}</p>
                    <p className="text-base font-medium text-gray-900">
                      {item.value}
                    </p>
                  </div>
                ))}
              </div>
            </section>

            <section className="border-dark-green/10 order-first rounded-lg border p-4 md:order-last md:col-span-9 md:mb-0 md:rounded-2xl">
              <div className="flex flex-col md:flex-row md:items-center md:justify-between">
                <div>
                  <h1 className="text-dark-green text-xl font-medium">
                    Submission Information
                  </h1>
                  {data?.isShortlisted && (
                    <Badge variant="outline" className="text-dark-green py-1">
                      <Award />
                      Winner
                    </Badge>
                  )}
                  {/* {data?.isShortlisted ? (
                    <Badge variant="outline" className="text-dark-green py-1">
                      <Award />
                      Submission Shortlisted
                    </Badge>
                  ) : (
                    <div
                      className={`mt-2 flex w-fit items-center gap-x-2 rounded-3xl bg-white px-2 py-1 text-xs capitalize text-${statusColor(data?.status)} border border-${cn(statusColor(data?.status))}`}
                    >
                      <span
                        className={`h-2 w-2 rounded-full bg-${cn(statusColor(data?.status))}`}
                      ></span>
                      {data?.status}
                    </div>
                  )} */}
                </div>
                <div className="mt-6 flex items-center justify-center gap-x-6 md:mt-0 md:justify-end">
                  {/* {!data?.isFlagged && (
                    <Button
                      variant="ghost"
                      onClick={() => setOpenFlagModal(true)}
                      className="flex flex-col gap-y-2 text-red-500 hover:text-red-600"
                    >
                      <div className="flex w-8 items-center justify-center rounded-full bg-red-500/10 py-2">
                        <Flag className="fill-red-500 text-red-500" />
                      </div>
                      Flag Submission
                    </Button>
                  )} */}
                  {/* <DialogTrigger asChild>
                    <Button
                      variant="ghost"
                      className="text-dark-green flex flex-col gap-y-2 hover:text-green-700"
                    >
                      <div className="bg-dark-green/10 flex w-8 items-center justify-center rounded-full py-2">
                        <Comment />
                      </div>
                      Add a comment
                    </Button>
                  </DialogTrigger> */}
                </div>
              </div>

              <div className="mt-8 flex flex-wrap gap-12 space-y-4">
                {submissionDetails.map((submission) => (
                  <div key={submission.label}>
                    <p className="font-medium text-gray-600">
                      {submission.label}
                    </p>
                    <p className="text-xs">{submission.value}</p>
                  </div>
                ))}
              </div>
              {/* Attached Documents */}
              <PreviewFileList files={data?.documents} />
            </section>
          </div>
        </div>
        <AddCommentModal />
      </Dialog>
      {/* <FlagSubmissionModal
        action="submission"
        isLoading={false}
        onSubmit={onSubmit}
      /> */}
    </AlertDialog>
  );
};

export default SubmissionDetail;
