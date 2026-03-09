import { useMemo, useState } from "react";
import DataTable, { StatusBadge, ViewButton } from "../components/utils/table";
import { ColumnDef } from "@tanstack/react-table";
import type { Transaction as TransactionData } from "@/api/hooks/transaction.hook";
import { formatDate, formatNumberWithCommas } from "@/components/utils";
import { useGetTransactions } from "@/api/hooks/admin.hook";

const Transaction = ({ role }: { role: "admin" | "regulator" }) => {
  const [currentPage, setCurrentPage] = useState(0);
  const ITEMS_PER_PAGE = 20;
  const { data, isLoading, isError, refetch } = useGetTransactions({
    page: currentPage + 1,
    limit: ITEMS_PER_PAGE,
  });
  const handlePageChange = (page: number) => {
    setCurrentPage(page);
  };
  const pageCount = data?.total ? Math.ceil(data.total / ITEMS_PER_PAGE) : 5;
  const columns = useMemo<ColumnDef<TransactionData>[]>(
    () => [
      {
        accessorKey: "id",
        header: "Transaction ID",
      },
      {
        accessorKey: "name",
        header: "Transaction Name",
      },
      {
        accessorKey: "size",
        header: "Transaction Size",
        cell: ({ row }) =>
          `${row.original.currency === "NGN" ? "₦ " : "$ "} ${formatNumberWithCommas(row.original.size)}`,
      },
      {
        accessorKey: "createdAt",
        header: "Date Created",
        cell: ({ row }) => formatDate(row.original.createdAt),
      },
      {
        accessorKey: "type",
        header: "Transaction Type",
        cell: ({ row }) => (
          <span className="capitalize">{row.original.type}</span>
        ),
      },
      {
        accessorKey: "status",
        header: "Status",
        cell: ({ row }) =>
          row.original.isClosed ? (
            <span className="text-xs font-medium text-red-600 capitalize md:text-sm">
              Closed
            </span>
          ) : (
            <StatusBadge status={row.original.status} />
          ),
      },
      {
        id: "actions",
        header: "Action",
        cell: ({ row }) => (
          <ViewButton href={`/${role}/transaction/${row.original.id}`} />
        ),
      },
    ],
    [role],
  );

  return (
    <section className="px-2 md:px-6">
      <h1 className="text-dark-green text-xl font-semibold">
        All Transactions
      </h1>
      <DataTable
        columns={columns}
        data={data?.results || []}
        isLoading={isLoading}
        isError={isError}
        refetch={refetch}
        searchPlaceholder="Search transactions..."
        searchKey="name"
        currentPage={currentPage}
        pageCount={pageCount}
        onPaginationChange={handlePageChange}
      />
    </section>
  );
};

export default Transaction;
