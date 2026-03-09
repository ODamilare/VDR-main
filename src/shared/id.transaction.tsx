import { useNavigate, useParams } from "react-router";
import { ArrowLeft, Flag } from "lucide-react";
import {
  formatDate,
  formatNumberWithCommas,
  statusColor,
} from "@/components/utils";
import { cn } from "@/lib/utils";
import LoadingBtn from "@/components/utils/loading-btn";
import LoadingPage from "@/components/utils/loading-page";
import { Button } from "@/components/ui/button";
import { Dialog } from "@/components/ui/dialog";
// import Comment from "@/icons/comment";
import AddCommentModal from "@/components/modals/add-comment.modal";
import PreviewFileList from "@/components/utils/preview-file";
import { AlertDialog } from "@/components/ui/alert-dialog";
import { useState } from "react";
import FlagTransactionModal, {
  FlagFormValues,
} from "@/components/modals/flag.modal";
import {
  useApproveTransaction,
  useFlagTransaction,
  useGetSingleTransaction,
} from "@/api/hooks/admin.hook";
import ErrorPage from "@/components/utils/error-page";

const TransactionDetail = () => {
  const [openFlagModal, setOpenFlagModal] = useState(false);
  const { id } = useParams();
  const transactionId = parseInt(id as string);
  const navigate = useNavigate();
  const {
    data,
    refetch,
    error,
    isPending: isLoading,
  } = useGetSingleTransaction(transactionId);
  const { mutate: approve, isPending: isApproving } = useApproveTransaction();
  const { mutateAsync: flag, isPending: isFlagging } = useFlagTransaction();

  const onSubmit = async (data: FlagFormValues) => {
    await flag({ id: transactionId, data });
    setOpenFlagModal(false);
  };
  const handleApproveTransaction = () => {
    approve(transactionId);
  };

  const details = [
    { label: "Transaction Name", value: data?.name },
    {
      label: "Transaction Owner",
      value: data?.business ? data.business.name : data?.author?.fullName,
    },
    {
      label: "Transaction Category",
      value: <span className="capitalize">{data?.category?.name}</span>,
    },
    {
      label: "Transaction Type",
      value: <span className="capitalize">{data?.type}</span>,
    },
    {
      label: "Transaction Permission",
      value: <span className="capitalize">{data?.permission}</span>,
    },
    { label: "Date Created", value: formatDate(data?.createdAt) },
    { label: "Deadline", value: formatDate(data?.deadline) },
    {
      label: "Transaction Size",
      value: `${data?.currency === "NGN" ? "₦ " : "$ "} ${formatNumberWithCommas(data?.size)}`,
    },
  ];

  if (isLoading) return <LoadingPage />;

  if (error) return <ErrorPage refetch={refetch} error={error} />;

  return (
    <AlertDialog open={openFlagModal} onOpenChange={setOpenFlagModal}>
      <Dialog>
        <div className="px-2 md:px-6">
        <Button variant="ghost" onClick={() => navigate(-1)} className="-ml-3">
              <span className="bg-dark-green/10 flex h-8 w-8 items-center justify-center rounded-full">
                <ArrowLeft className="text-dark-green" />
              </span>
              All Transactions
            </Button>
          <div className="mt-4 flex justify-between">
          <h1 className="text-dark-green text-xl font-semibold">
            {data?.name}
          </h1>

            {data?.status !== "approved" && (
              <LoadingBtn
                loading={isApproving}
                onClick={handleApproveTransaction}
                className="bg-dark-green hover:bg-dark-green/80"
              >
                Approve
              </LoadingBtn>
            )}
          </div>
          <div className="mt-6 flex items-center justify-center md:hidden">
            <Button
              variant="ghost"
              disabled={data?.status === "flagged"}
              onClick={() => setOpenFlagModal(true)}
              className="flex flex-col gap-y-2 text-red-500 hover:text-red-600"
            >
              <div className="flex w-8 items-center justify-center rounded-full bg-red-500/10 py-2">
                <Flag className="fill-red-500 text-red-500" />
              </div>
              Flag Transaction
            </Button>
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
          <div className="my-8 grid grid-cols-1 gap-6 md:grid-cols-12">
            <section className="border-dark-green/10 rounded-lg border p-4 md:col-span-3 md:rounded-2xl">
              <h2 className="text-dark-green mt-4 text-lg font-medium">
                General Information
              </h2>

              <div
                className={`my-5 flex w-fit items-center gap-x-2 rounded-3xl bg-white px-2 py-1 text-xs capitalize text-${data?.isClosed ? "red-600" : cn(statusColor(data?.status))} border border-${data?.isClosed ? "red-600" : cn(statusColor(data?.status))}`}
              >
                <span
                  className={`block h-2 w-2 rounded-full bg-${data?.isClosed ? "red-600" : cn(statusColor(data?.status))}`}
                ></span>
                {data?.isClosed ? "Closed" : data?.status}
              </div>
              <div className="space-y-5">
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
            <section className="border-dark-green/10 mb-20 rounded-lg border p-4 md:col-span-9 md:mb-0 md:rounded-2xl">
              <div className="mt-4 flex flex-col items-center justify-between md:flex-row">
                <h2 className="text-dark-green text-lg font-medium">
                  Description and Requirements
                </h2>
                <div className="hidden items-center justify-end gap-x-6 md:flex">
                  <Button
                    variant="ghost"
                    disabled={data?.status === "flagged"}
                    onClick={() => setOpenFlagModal(true)}
                    className="flex flex-col gap-y-2 text-red-500 hover:text-red-600"
                  >
                    <div className="flex w-8 items-center justify-center rounded-full bg-red-500/10 py-2">
                      <Flag className="fill-red-500 text-red-500" />
                    </div>
                    Flag Transaction
                  </Button>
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

              <div className="mt-8 space-y-8">
                <div>
                  <p className="font-medium text-gray-600">
                    Transaction Description
                  </p>
                  <p className="text-xs">{data?.description}</p>
                </div>
                <div className="flex flex-col gap-5 md:flex-row">
                  <div>
                    <p className="font-medium text-gray-600">Location </p>
                    <p className="text-xs">{data?.location}</p>
                  </div>
                  {/* <div>
                    <p className="font-medium text-gray-600">
                      Transaction Timeline
                    </p>
                    <p className="text-xs">{data?.timeline} </p>
                  </div> */}
                  {data?.notes && (
                    <div>
                      <p className="font-medium text-gray-600">
                        Additional Notes{" "}
                      </p>
                      <p className="text-xs">{data?.notes}</p>
                    </div>
                  )}
                </div>
                <PreviewFileList files={data?.documents} />

                {data?.permission === "private" && (
                  <div className="my-8">
                    <h2 className="text-dark-green mb-3 text-lg font-medium">
                      Invited Operators
                    </h2>
                    <ul className="flex flex-wrap gap-6">
                      {data?.invitedBusinesses?.map((business) => (
                        <li
                          key={business.id}
                          className="text-dark-grey flex min-w-[12rem] rounded-md px-3 py-1 font-medium shadow"
                        >
                          {business.name}
                        </li>
                      ))}
                    </ul>
                    <ul className="mt-3 flex flex-wrap gap-6">
                      {data?.invitedUsers?.map((operator) => (
                        <li
                          key={operator.fullName}
                          className="text-dark-grey flex min-w-[12rem] flex-col rounded-md px-3 py-1 font-medium shadow"
                        >
                          <span className="text-xs font-light text-gray-500">
                            {operator.email}
                          </span>
                          {operator.fullName}
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
                <div className="grid grid-cols-1 gap-8 md:grid-cols-2">
                  <div>
                    <h2 className="text-dark-green mb-3 text-lg font-medium">
                      Required Document (s) to be submitted
                    </h2>
                    {data?.submissionDocuments &&
                    data.submissionDocuments.every(
                      (element) => element.trim() !== "",
                    ) ? (
                      <ul className="list-disc space-y-2 pl-5 text-gray-800">
                        {data?.submissionDocuments?.map((doc, idx) => (
                          <li key={idx}>{doc}</li>
                        ))}
                      </ul>
                    ) : (
                      <p>No documents required to be submitted</p>
                    )}
                  </div>

                  {/* <div>
                    <h2 className="text-dark-green mb-3 text-lg font-medium">
                      Comment (s)
                    </h2>
                    <div className="space-y-4">
                      {comments.map((text, idx) => (
                        <div
                          key={idx}
                          className="flex justify-between rounded-md bg-white p-4 text-xs text-gray-800"
                        >
                          <span>{text}</span>
                        </div>
                      ))}
                    </div>
                  </div> */}
                </div>
              </div>
            </section>
          </div>
        </div>
        <AddCommentModal />
        <FlagTransactionModal
          action="transaction"
          isLoading={isFlagging}
          onSubmit={onSubmit}
        />
      </Dialog>
    </AlertDialog>
  );
};

export default TransactionDetail;
