import { useEffect, useMemo, useState } from "react";
import DataTable, { StatusBadge, ViewButton } from "../components/utils/table";
import { ColumnDef } from "@tanstack/react-table";
import { useNavigate, useSearchParams } from "react-router";
import clsx from "clsx";
import {
  Transaction as TransactionData,
  useGetMyTransactions,
} from "@/api/hooks/transaction.hook";
import { formatDate, formatNumberWithCommas } from "@/components/utils";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";
import { useAuth } from "@/api/auth.context";

const Transaction = () => {
  const navigate = useNavigate();
  const [searchParam, setSearchParam] = useSearchParams();
  const [currentPage, setCurrentPage] = useState(0);
  const [selectedTab, setSelectedTab] = useState<
    "created" | "invited" | "submitted"
  >("created");
  const { isFlagged, isApproved } = useAuth();

  useEffect(() => {
    const tab = searchParam.get("tab") as
      | "created"
      | "invited"
      | "submitted"
      | null;
    if (tab) {
      setSelectedTab(tab);
    } else {
      setSelectedTab("created");
      setSearchParam("tab=created");
    }
  }, [searchParam, setSearchParam]);

  const handleCreateTransaction = () => {
    if (isApproved && !isFlagged) {
      navigate("/user/create-transaction");
    } else if (!isApproved) {
      toast.error(
        "You can't create a transaction until an admin verifies your account",
        {
          duration: 4000,
        },
      );
    } else if (isFlagged) {
      toast.error(
        "Your account is flagged. You can't create a transaction until you are unflagged",
        {
          duration: 4000,
        },
      );
    } else {
      navigate("/user/create-transaction");
    }
  };
  const ITEMS_PER_PAGE = 10;
  const { data, isLoading, isError, refetch } = useGetMyTransactions({
    page: currentPage + 1,
    limit: ITEMS_PER_PAGE,
    source: selectedTab,
  });

  const handlePageChange = (page: number) => {
    setCurrentPage(page);
  };
  const pageCount = data?.total ? Math.ceil(data.total / ITEMS_PER_PAGE) : 5;

  const columns = useMemo<ColumnDef<TransactionData>[]>(
    () => [
      {
        accessorKey: "id",
        header: "ID",
      },
      {
        accessorKey: "name",
        header: "Name",
      },
      {
        accessorKey: "size",
        header: "Size",
        cell: ({ row }) =>
          `${row.original.currency === "NGN" ? "₦" : "$"} ${formatNumberWithCommas(row.original.size)}`,
      },
      {
        accessorKey: "createdAt",
        header: "Date Created",
        cell: ({ row }) => formatDate(row.original.createdAt),
      },
      {
        accessorKey: "type",
        header: "Type",
        cell: ({ row }) => (
          <span className="capitalize">{row.original.type}</span>
        ),
      },
      {
        accessorKey: "status",
        header: "Status",
        cell: ({ row }) =>
          row.original.isCompleted ? (
            <span className="text-dark-green text-xs font-medium capitalize md:text-sm">
              Completed
            </span>
          ) : row.original.isClosed ? (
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
          <ViewButton href={"/user/transaction/" + row.original.id} />
        ),
      },
    ],
    [],
  );

  return (
    <div className="px-2 md:px-6">
      <div className="flex mb-6 items-center justify-between">
        <h1 className="text-xl font-semibold text-green-700">
          Transactions
        </h1>
        <Button
          onClick={handleCreateTransaction}
          className="bg-dark-green px-2.5 hover:bg-green-800 md:px-4 md:py-5 md:text-sm"
        >
          Create Transaction
        </Button>
      </div>
      <div className="mb-4 flex gap-2">
        {["created", "invited", "submitted"].map((tab) => (
          <button
            key={tab}
            onClick={() => {
              navigate(`?tab=${tab}`);
              setSelectedTab(tab as "created" | "invited");
            }}
            className={clsx(
              "rounded-full border px-4 py-1 text-sm font-medium capitalize transition",
              selectedTab === tab
                ? "bg-dark-green border-dark-green text-white"
                : "border-dark-green text-dark-green",
            )}
          >
            {tab}
          </button>
        ))}
      </div>

      <h2 className="mt-12 mb-4 text-lg font-medium capitalize">
        {searchParam.get("tab")} Transactions
      </h2>

      <DataTable
        columns={columns}
        data={data?.results || []}
        isLoading={isLoading}
        isError={isError}
        refetch={refetch}
        searchPlaceholder={`Search ${searchParam.get("tab")} transactions`}
        searchKey="name"
        currentPage={currentPage}
        pageCount={pageCount}
        onPaginationChange={handlePageChange}
      />
    </div>
  );
};

export default Transaction;
