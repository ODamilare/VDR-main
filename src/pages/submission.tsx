import { useMemo, useState } from "react";
import { ColumnDef } from "@tanstack/react-table";
import DataTable, { ViewButton } from "../components/utils/table";
import { SubmissionData, useGetSubmissions } from "@/api/hooks/submission.hook";
import { formatDate } from "@/components/utils";

const UserSubmission = () => {
  const [currentPage, setCurrentPage] = useState(0);
  const ITEMS_PER_PAGE = 10;
  const { data, isLoading, isError, refetch } = useGetSubmissions({
    page: currentPage + 1,
    limit: ITEMS_PER_PAGE,
  });
  const handlePageChange = (page: number) => {
    setCurrentPage(page);
  };
  const pageCount = data?.total ? Math.ceil(data.total / ITEMS_PER_PAGE) : 5;

  const columns = useMemo<ColumnDef<SubmissionData>[]>(
    () => [
      {
        accessorKey: "id",
        header: "Submission ID",
      },
      {
        accessorKey: "transactionName",
        accessorFn: (row) => row.transaction.name,
        header: "Transaction Name",
      },
      {
        accessorKey: "createdAt",
        header: "Submission Date",
        cell: ({ row }) => <span>{formatDate(row.original.createdAt)}</span>,
      },
      {
        accessorKey: "deadline",
        header: "Deadline",
        cell: ({ row }) => (
          <span>{formatDate(row.original.transaction.deadline)}</span>
        ),
      },
      // {
      //   accessorKey: "status",
      //   header: "Status",
      //   cell: ({ row }) => <StatusBadge status={row.original?.status} />,
      // },
      {
        id: "actions",
        header: "Action",
        cell: ({ row }) => (
          <ViewButton
            href={`/user/transaction/${row.original.transaction.id}/submission/${row.original.id}`}
          />
        ),
      },
    ],
    [],
  );

  return (
    <section className="px-2 md:px-6">
      <h1 className="text-dark-green text-xl font-semibold">Submissions</h1>
      <DataTable
        columns={columns}
        data={data?.results || []}
        isLoading={isLoading}
        isError={isError}
        refetch={refetch}
        searchPlaceholder="Search submissions..."
        searchKey="transactionName"
        currentPage={currentPage}
        pageCount={pageCount}
        onPaginationChange={handlePageChange}
      />
    </section>
  );
};

export default UserSubmission;
