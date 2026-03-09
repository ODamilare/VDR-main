import { useNavigate, useParams, useSearchParams } from "react-router";
import { Button } from "../components/ui/button";
import { ArrowLeft, BookUser, EllipsisVertical } from "lucide-react";
import {
  useGetSingleTransaction,
  useReopenTransaction,
} from "@/api/hooks/transaction.hook";
import {
  formatDate,
  formatNumberWithCommas,
  statusColor,
} from "@/components/utils";
import { cn } from "@/lib/utils";
import PreviewFileList from "@/components/utils/preview-file";
import LoadingPage from "@/components/utils/loading-page";
import { useMemo, useState } from "react";
import { AlertDialog } from "@/components/ui/alert-dialog";
import MakeSubmissionModal from "@/components/modals/make-submission.modal";
import { useAuth } from "@/api/auth.context";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import DataTable, { ViewButton } from "@/components/utils/table";
import {
  SubmissionData,
  useGetTransactionSubmission,
} from "@/api/hooks/submission.hook";
import EditTransaction from "./edit-transaction";
import { ColumnDef } from "@tanstack/react-table";
import { toast } from "sonner";
import LoadingBtn from "@/components/utils/loading-btn";
import ErrorPage from "@/components/utils/error-page";
import MakeAnnouncement from "@/components/utils/make-announcement";

const TransactionDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { data, isLoading, error, refetch } = useGetSingleTransaction(
    Number(id),
  );
  const { mutate: reOpenTransaction, isPending: isReOpeningTransaction } =
    useReopenTransaction();
  const [openModal, setOpenModal] = useState(false);
  const [currentPage, setCurrentPage] = useState(0);
  const { user, isFlagged, isApproved } = useAuth();
  const isCreator = data?.author.id === user?.id;
  const ITEMS_PER_PAGE = 10;
  const {
    data: submissions,
    isLoading: isGettingSubmissions,
    isError: isSubmissionError,
  } = useGetTransactionSubmission(
    id as string,
    {
      page: currentPage + 1,
      limit: ITEMS_PER_PAGE,
    },
    isCreator,
  );
  const [searchParam, setSearchParam] = useSearchParams();
  const isEditing = searchParam.get("is-editing") === "true";
  const hasSubmitted = data?.submissions?.some(
    (submission) => submission.authorId === user?.id,
  );
  const transactionIsPending = data?.status === "pending";
  const transactionIsClosed = data?.isClosed;
  const handlePageChange = (page: number) => {
    setCurrentPage(page);
  };

  const pageCount = submissions?.total
    ? Math.ceil(submissions.total / ITEMS_PER_PAGE)
    : 5;
  const handleOpenTransaction = () => {
    reOpenTransaction(Number(id));
  };

  const handleMakeSubmission = () => {
    if (hasSubmitted) {
      const submission = data?.submissions?.find(
        (submission) => submission.authorId === user?.id,
      );
      navigate(`/user/transaction/${data?.id}/submission/${submission?.id}`);
    } else if (isCreator) {
      toast.error("You can't make submission to your transaction");
      return;
    } else if (isFlagged) {
      toast.error(
        "Your account is flagged. You can't make a submission until you are unflagged",
        {
          duration: 4000,
        },
      );
      return;
    } else if (!isApproved) {
      toast.error(
        "You can't make a submission until an admin verifies your account",
        {
          duration: 4000,
        },
      );
      return;
    } else if (transactionIsPending) {
      toast.error(
        "You can't make a submission until admin approves transaction",
        {
          duration: 4000,
        },
      );
      return;
    } else if (transactionIsClosed) {
      toast.error(
        "You can't make submission as the transaction is currently closed. Try again later",
      );
      return;
    } else setOpenModal(true);
  };

  const details = [
    { label: "Transaction Name", value: data?.name },
    {
      label: "Transaction Owner",
      value: data?.business ? data.business.name : data?.author?.fullName,
    },
    { label: "Transaction Category", value: data?.category?.name },
    {
      label: "Permission Type",
      value: <span className="capitalize">{data?.permission}</span>,
    },
    { label: "Date Created", value: formatDate(data?.createdAt) },
    { label: "Deadline", value: formatDate(data?.deadline) },
    {
      label: "Transaction Type",
      value: <span className="capitalize">{data?.type}</span>,
    },
    {
      label: "Transaction Size",
      value: `${data?.currency === "NGN" ? "₦ " : "$"} ${formatNumberWithCommas(data?.size)}`,
    },
  ];
  const columns = useMemo<ColumnDef<SubmissionData>[]>(
    () => [
      {
        accessorKey: "name",
        header: "Name",
        cell: ({ row }) =>
          row.original.business
            ? row.original.business.name
            : row.original.author.fullName,
      },
      {
        accessorKey: "materialCost",
        header: `Material Cost (${data?.currency === "NGN" ? "₦" : "$"})`,
        cell: ({ row }) =>
          `${formatNumberWithCommas(row.original?.materialCost)}`,
      },
      {
        accessorKey: "submissionDate",
        header: "Submission Date",
        cell: ({ row }) => formatDate(row.original.createdAt),
      },
      {
        accessorKey: "timeline",
        header: "Timeline",
        cell: ({ row }) => `${row.original.timeline} weeks`,
      },
      {
        id: "action",
        header: "Action",
        cell: ({ row }) => (
          <ViewButton
            href={`/user/transaction/${row.original.transactionId}/submission/${row.original.id}`}
          />
        ),
      },
    ],
    [data?.currency],
  );

  if (isLoading) return <LoadingPage />;

  if (error) return <ErrorPage error={error} refetch={refetch} />;

  if (isEditing) return <EditTransaction />;

  return (
    <AlertDialog open={openModal} onOpenChange={setOpenModal}>
      <div className="px-2 pb-20 md:px-6">
        <Button variant="ghost" onClick={() => navigate(-1)}>
          <span className="bg-dark-green/10 flex h-8 w-8 items-center justify-center rounded-full">
            <ArrowLeft className="text-dark-green" />
          </span>
          Back
        </Button>
        <div className="mt-4 flex justify-between">
          <h1 className="text-dark-green text-xl font-semibold">
            {data?.name}
          </h1>
          {data?.isCompleted ? null : isCreator ? (
            <>
              <Popover>
                <div className="flex items-center justify-between md:hidden">
                  <PopoverTrigger asChild>
                    <button aria-label="Options" title="Options">
                      <EllipsisVertical className="text-dark-grey text-2xl" />
                    </button>
                  </PopoverTrigger>
                  <PopoverContent className="mr-12 w-64 px-2 py-0 pb-1">
                    <ul className="text-sm">
                      {transactionIsClosed && (
                        <li>
                          <LoadingBtn
                            type="button"
                            loading={isReOpeningTransaction}
                            onClick={handleOpenTransaction}
                            variant="ghost"
                            className="mt-1 w-full cursor-pointer justify-start gap-3 rounded px-2 py-5 text-left font-medium text-green-900 hover:bg-green-100"
                          >
                            Re Open Transaction
                          </LoadingBtn>
                        </li>
                      )}
                      <li>
                        <button
                          type="button"
                          onClick={() => {
                            setSearchParam({ "is-editing": "true" });
                          }}
                          className="mt-2 flex w-full cursor-pointer items-center gap-3 rounded px-2 py-3 text-start font-medium text-green-900 hover:bg-green-100"
                        >
                          Edit Transaction
                        </button>
                      </li>
                      {/* {data?.isApproved && (
                        <li>
                          <button
                            type="button"
                            className="mt-2 flex w-full cursor-pointer items-center gap-3 rounded px-2 py-3 text-start font-medium text-green-900 hover:bg-green-100"
                          >
                            Complete Transaction
                          </button>
                        </li>
                      )} */}
                    </ul>
                  </PopoverContent>
                </div>
              </Popover>

              <div className="hidden items-center justify-end gap-6 md:flex">
                {transactionIsClosed && (
                  <LoadingBtn
                    loading={isReOpeningTransaction}
                    variant="outline"
                    onClick={handleOpenTransaction}
                    className="text-dark-green border-dark-green hover:text-dark-green/80 border bg-inherit"
                  >
                    Re Open Transaction
                  </LoadingBtn>
                )}
                <Button
                  variant="outline"
                  onClick={() => {
                    setSearchParam({ "is-editing": "true" });
                  }}
                  className="text-dark-green border-dark-green hover:text-dark-green/80 border bg-inherit"
                >
                  Edit Transaction
                </Button>
                {/* {data?.isApproved && (
                  <Button className="bg-dark-green hover:bg-dark-green/80">
                    Complete Transaction
                  </Button>
                )} */}
              </div>
            </>
          ) : (
            <Button
              onClick={handleMakeSubmission}
              variant="default"
              type="button"
              className="bg-dark-green hover:bg-dark-green/80"
            >
              {hasSubmitted ? "View" : "Make"} Submission
            </Button>
          )}
        </div>
        <div className="my-8 grid grid-cols-1 gap-6 md:grid-cols-12">
          <section className="border-dark-green/10 rounded-lg border p-4 md:col-span-3 md:rounded-2xl">
            <h2 className="text-dark-green mt-4 text-lg font-medium">
              General Information
            </h2>
            <div
              className={`my-5 flex w-fit items-center gap-x-2 rounded-3xl bg-white px-2 py-1 text-xs capitalize text-${data?.isCompleted ? "dark-green" : transactionIsClosed ? "red-600" : cn(statusColor(data?.status))} border border-${data?.isCompleted ? "dark-green" : transactionIsClosed ? "red-600" : cn(statusColor(data?.status))}`}
            >
              <span
                className={`h-2 w-2 rounded-full bg-${data?.isCompleted ? "dark-green" : transactionIsClosed ? "red-600" : cn(statusColor(data?.status))}`}
              ></span>
              {data?.isCompleted
                ? "Completed"
                : transactionIsClosed
                  ? "Closed"
                  : data?.status}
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
          <section className="border-dark-green/10 grid grid-cols-1 rounded-lg border px-6 py-4 md:col-span-9 md:grid-cols-2 md:items-start md:rounded-2xl">
            <div>
              <h2 className="text-dark-green mt-5 text-lg font-medium">
                Description and Requirements
              </h2>

              <div className="mb-6">
                <p className="font-medium text-gray-600">
                  Transaction Description
                </p>
                <p className="text-xs">{data?.description}</p>
              </div>
              <div className="flex flex-col gap-5">
                <div>
                  <p className="font-medium text-gray-600">Location </p>
                  <p className="text-xs">{data?.location}</p>
                </div>
                {data?.notes && (
                  <div>
                    <p className="font-medium text-gray-600">
                      Additional Notes{" "}
                    </p>
                    <p className="text-xs">{data?.notes}</p>
                  </div>
                )}
              </div>

              {/* Attached Documents */}
              <PreviewFileList files={data?.documents} />

              {isCreator && data?.permission === "private" && (
                <div className="my-12">
                  <h2 className="text-dark-green mb-3 text-lg font-medium">
                    Invited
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
                        key={operator.email}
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
              <div className="mt-12">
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
            </div>
            <MakeAnnouncement isCreator={isCreator} />
            <div className="col-span-1 mt-8 space-y-8 md:col-span-2">
              {/* Only transaction creator can see submissions  */}
              {isCreator && (
                <Popover>
                  <div>
                    <div className="flex items-center justify-between">
                      <h2 className="text-dark-green mb-4 text-lg font-medium">
                        Submissions Received ({submissions?.results.length})
                      </h2>
                      {submissions?.results.length &&
                      submissions.results.length > 0 ? (
                        <PopoverTrigger asChild>
                          <button aria-label="Options" title="Options">
                            <EllipsisVertical className="text-dark-grey text-2xl" />
                          </button>
                        </PopoverTrigger>
                      ) : null}
                      <PopoverContent className="mr-12 w-64 px-2">
                        <ul className="text-sm">
                          <li>
                            <button
                              type="button"
                              className="mt-2 flex w-full cursor-pointer items-center gap-3 rounded px-2 py-3 text-start font-medium text-green-900 hover:bg-green-100"
                            >
                              <BookUser strokeWidth={1} />
                              Create Meeting
                            </button>
                          </li>
                        </ul>
                      </PopoverContent>
                    </div>
                    {submissions && submissions?.total > 0 ? (
                      <div>
                        <DataTable
                          columns={columns}
                          data={submissions?.results || []}
                          isLoading={isGettingSubmissions}
                          isError={isSubmissionError}
                          refetch={refetch}
                          showSearch={false}
                          currentPage={currentPage}
                          pageCount={pageCount}
                          onPaginationChange={handlePageChange}
                        />
                      </div>
                    ) : (
                      <div className="h-20 text-center font-medium">
                        No Submissions received yet
                      </div>
                    )}
                  </div>
                </Popover>
              )}
            </div>
          </section>
        </div>
      </div>
      <MakeSubmissionModal onClose={() => setOpenModal(false)} />
    </AlertDialog>
  );
};

export default TransactionDetail;
