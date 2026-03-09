import { useNavigate, useParams } from "react-router";
import { ArrowLeft, Award } from "lucide-react";
import { Button } from "@/components/ui/button";
import AddCommentModal from "@/components/modals/add-comment.modal";
import { Dialog } from "@/components/ui/dialog";
import {
  useGetSingleSubmission,
  useSelectSubmissionAsWinner,
} from "@/api/hooks/submission.hook";
import LoadingPage from "@/components/utils/loading-page";
import { formatDate, formatNumberWithCommas } from "@/components/utils";
import PreviewFileList from "@/components/utils/preview-file";
import LoadingBtn from "@/components/utils/loading-btn";
// import { cn } from "@/lib/utils";
import { Badge } from "@/components/ui/badge";
import { useAuth } from "@/api/auth.context";
import { AlertDialog } from "@/components/ui/alert-dialog";
import MakeSubmissionModal from "@/components/modals/make-submission.modal";
import { useState } from "react";
import ErrorPage from "@/components/utils/error-page";
import Chat from "@/components/utils/chat";
import { useCompleteTransaction } from "@/api/hooks/transaction.hook";

const UserSubmissionDetail = () => {
  const { submissionId, transactionId } = useParams();
  const [openSubmissionModal, setOpenSubmissionModal] = useState(false);
  const navigate = useNavigate();
  const { data, isLoading, error, refetch } = useGetSingleSubmission(
    submissionId as string,
  );
  const { mutate, isPending } = useSelectSubmissionAsWinner();
  const { mutate: completeTransaction, isPending: isCompletingTransaction } =
    useCompleteTransaction();
  const { user } = useAuth();
  const isTransactionOwner = data?.transaction?.authorId === user?.id;
  const details = [
    { label: "Transaction Name", value: data?.transaction?.name },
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

  // const operatorInfo = [
  //   // {
  //   //   title: "Company Name",
  //   //   value: data?.author.fullName,
  //   // },
  //   {
  //     title: "Email",
  //     value: data?.author?.email,
  //   },
  //   {
  //     title: "Phone Number",
  //     value: data?.author?.phone,
  //   },
  //   // {
  //   //   title: "Experience Level",
  //   //   value: data?.author?.profile?.experience,
  //   // },
  // ];
  const breakdownInfo = [
    {
      title: "Material Cost",
      value: formatNumberWithCommas(data?.materialCost),
    },
    {
      title: "Labour Cost",
      value: formatNumberWithCommas(data?.laborCost),
    },
    {
      title: "Miscellaneous Expenses",
      value: formatNumberWithCommas(data?.miscellaneousExpenses),
    },
  ];
  const handleSelectAsWinner = () => {
    mutate({
      transactionId: Number(transactionId),
      submissionId: Number(submissionId),
    });
  };
  const handleCompleteTransaction = () => {
    completeTransaction({ id: String(transactionId) });
  };

  if (isLoading) return <LoadingPage />;
  if (error) return <ErrorPage error={error} refetch={refetch} />;

  return (
    <AlertDialog
      open={openSubmissionModal}
      onOpenChange={setOpenSubmissionModal}
    >
      <Dialog>
        <div className="mb-20 px-2 md:px-6">
          <div className="mt-4 flex justify-between">
            <Button variant="ghost" onClick={() => navigate(-1)}>
              <span className="bg-dark-green/10 flex h-8 w-8 items-center justify-center rounded-full">
                <ArrowLeft className="text-dark-green" />
              </span>
              Back
            </Button>
            {data?.transaction.isCompleted ? null : (
              <div className="flex items-center justify-end gap-4">
                {isTransactionOwner ? (
                  data?.transaction?.isClosed ? (
                    <LoadingBtn
                      loading={isCompletingTransaction}
                      onClick={handleCompleteTransaction}
                      className="bg-dark-green hover:bg-dark-green/80"
                    >
                      Complete Transaction
                    </LoadingBtn>
                  ) : (
                    <LoadingBtn
                      onClick={handleSelectAsWinner}
                      loading={isPending}
                      className="bg-dark-green hover:bg-green-800"
                    >
                      Select as Winner
                    </LoadingBtn>
                  )
                ) : (
                  <Button
                    onClick={() => setOpenSubmissionModal(true)}
                    className="bg-dark-green hover:bg-dark-green/80"
                  >
                    Edit Submission
                  </Button>
                )}
              </div>
            )}
          </div>
          <div className="mt-8 grid gap-6 md:grid-cols-12">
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
                  <h1 className="text-dark-green text-center text-xl font-medium md:text-left">
                    Submission Information
                  </h1>
                  {/* <div
                    className={`mt-2 flex w-fit items-center gap-x-2 rounded-3xl bg-white px-2 py-1 text-xs capitalize text-${statusColor(data?.status)} border border-${cn(statusColor(data?.status))}`}
                  >
                    <span
                      className={`h-2 w-2 rounded-full bg-${cn(statusColor(data?.status))}`}
                    ></span>
                    {data?.status}
                  </div> */}
                </div>
                {data?.isShortlisted && (
                  <Badge
                    variant="outline"
                    className="text-dark-green mt-1 py-1"
                  >
                    <Award />
                    Winner
                  </Badge>
                )}
              </div>

              <div className="grid gap-3 md:grid-cols-2">
                <div className="">
                  <div className="mt-4 flex items-center justify-between">
                    {isTransactionOwner ? (
                      <h2 className="text-dark-green text-lg font-medium">
                        Submission from{" "}
                        {data?.business
                          ? data.business.name
                          : data?.author.fullName}
                      </h2>
                    ) : (
                      <h2 className="text-dark-green text-lg font-medium">
                        Your Submission
                      </h2>
                    )}
                  </div>
                  {/* {isTransactionOwner && (
                    <>
                      <h3 className="text-dark-grey mb-3 text-lg font-medium">
                        Operator Information
                      </h3>
                      <div className="my-6 flex flex-wrap gap-6">
                        {operatorInfo.map((info, idx) => (
                          <div key={idx}>
                            <p className="text-sm font-medium text-gray-600">
                              {info.title}
                            </p>
                            <p className="text-xs">{info.value} </p>
                          </div>
                        ))}
                      </div>
                    </>
                  )} */}
                  <h3 className="text-dark-grey mt-3 text-lg font-medium">
                    Transaction Breakdown
                  </h3>
                  <div className="mb-6 grid grid-cols-1 gap-6 md:grid-cols-3">
                    {breakdownInfo.map((info, idx) => (
                      <div key={idx}>
                        <p className="text-sm font-medium text-gray-600">
                          {info.title}
                        </p>
                        <p className="text-xs">{info.value} </p>
                      </div>
                    ))}
                  </div>
                  <h3 className="text-dark-grey text-lg font-medium">
                    Transaction Timeline
                  </h3>
                  <div className="mb-5 flex gap-x-5">
                    <div>
                      <p className="text-sm font-medium text-gray-600">
                        Proposed Timeline
                      </p>
                      <p className="text-xs">{data?.timeline} Weeks </p>
                    </div>
                  </div>

                  <p className="text-sm font-medium text-gray-600">
                    Additional Comments
                  </p>
                  <p className="text-xs">{data?.comments || "No comment"} </p>
                  <PreviewFileList files={data?.documents} />
                </div>
                <div className="mt-4">
                  <Chat
                    recipientId={
                      isTransactionOwner
                        ? data?.authorId || ""
                        : data?.transaction.authorId || ""
                    }
                  />
                </div>
              </div>
            </section>
          </div>
        </div>
        <AddCommentModal />
      </Dialog>
      <MakeSubmissionModal
        isEditing={true}
        submission={data}
        onClose={() => setOpenSubmissionModal(false)}
      />
    </AlertDialog>
  );
};

export default UserSubmissionDetail;
