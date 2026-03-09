import { useState } from "react";
import {
  ColumnDef,
  ColumnFiltersState,
  SortingState,
  flexRender,
  getCoreRowModel,
  getFilteredRowModel,
  getPaginationRowModel,
  getSortedRowModel,
  useReactTable,
} from "@tanstack/react-table";
import { Search, ChevronLeft, ChevronRight } from "lucide-react";
import { Input } from "../ui/input";
import { Button } from "../ui/button";
import { cn } from "../../lib/utils";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "../ui/table";
import { Link } from "react-router";
import { Skeleton } from "../ui/skeleton";

interface DataTableProps<TData> {
  columns: ColumnDef<TData, unknown>[];
  data: TData[];
  isLoading?: boolean;
  isError?: boolean;
  searchPlaceholder?: string;
  searchKey?: string;
  showSearch?: boolean;
  pageCount?: number;
  onPaginationChange?: (page: number) => void;
  currentPage?: number;
  refetch?: () => void;
  paginate?: boolean;
}

export default function DataTable<TData>({
  columns,
  data,
  isLoading = false,
  refetch,
  isError = false,
  searchPlaceholder = "Search...",
  searchKey = "name",
  showSearch = true,
  paginate = data.length > 0,
  pageCount,
  onPaginationChange,
  currentPage = 0,
}: DataTableProps<TData>) {
  const [columnFilters, setColumnFilters] = useState<ColumnFiltersState>([]);
  const [sorting, setSorting] = useState<SortingState>([]);
  const [internalCurrentPage, setInternalCurrentPage] = useState(currentPage);

  const isPaginationControlled = !!onPaginationChange;
  const actualCurrentPage = isPaginationControlled
    ? currentPage
    : internalCurrentPage;

  const table = useReactTable({
    data,
    columns,
    getCoreRowModel: getCoreRowModel(),
    onColumnFiltersChange: setColumnFilters,
    getFilteredRowModel: getFilteredRowModel(),
    getPaginationRowModel: getPaginationRowModel(),
    onSortingChange: setSorting,
    getSortedRowModel: getSortedRowModel(),
    state: {
      columnFilters,
      sorting,
      pagination: {
        pageIndex: actualCurrentPage,
        pageSize: 10,
      },
    },
    manualPagination: isPaginationControlled,
    pageCount: pageCount,
  });

  // Handle pagination change
  const handlePageChange = (page: number) => {
    if (isPaginationControlled) {
      onPaginationChange(page);
    } else {
      setInternalCurrentPage(page);
      table.setPageIndex(page);
    }
  };

  // Compute the range of pages to display
  const pageNumbers = [];
  const maxVisiblePages = 5;
  const totalPages = table.getPageCount();

  let startPage = Math.max(0, actualCurrentPage - 2);
  const endPage = Math.min(totalPages - 1, startPage + maxVisiblePages - 1);

  if (endPage - startPage < maxVisiblePages - 1) {
    startPage = Math.max(0, endPage - maxVisiblePages + 1);
  }

  for (let i = startPage; i <= endPage; i++) {
    pageNumbers.push(i);
  }

  if (isLoading) {
    return (
      <div className="flex flex-col space-y-3">
        <Skeleton className="h-[60px] w-80 rounded-xl" />
        <div className="space-y-2">
          <Skeleton className="h-4 w-full" />
          <Skeleton className="h-4 w-full" />
          <Skeleton className="h-4 w-full" />
          <Skeleton className="h-4 w-full" />
          <Skeleton className="h-4 w-full" />
          <Skeleton className="h-4 w-full" />
          <Skeleton className="h-4 w-full" />
        </div>
      </div>
    );
  }

  if (isError) {
    return (
      <div className="mt-2 rounded-md border">
        <div className="flex h-80 flex-col items-center justify-center gap-6">
          <p className="font-medium text-red-700">
            Error loading data. Please try again.
          </p>
          <Button
            onClick={refetch}
            variant="destructive"
            className="bg-red-700"
          >
            Retry
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {showSearch && (
        <div className="flex items-center gap-2 rounded-t-md px-2 py-3 sm:px-4 sm:py-4">
          <div className="relative w-full sm:w-72">
            <Search className="absolute top-1/2 left-2 h-4 w-4 -translate-y-1/2 text-gray-500" />
            <Input
              placeholder={searchPlaceholder}
              value={
                (table.getColumn(searchKey)?.getFilterValue() as string) ?? ""
              }
              onChange={(event) =>
                table.getColumn(searchKey)?.setFilterValue(event.target.value)
              }
              className="h-10 w-full bg-inherit pl-8"
            />
          </div>
        </div>
      )}
      <div className="overflow-x-auto rounded-md border">
        <Table>
          <TableHeader className="bg-dark-green/10">
            {table.getHeaderGroups().map((headerGroup) => (
              <TableRow key={headerGroup.id}>
                {headerGroup.headers.map((header) => (
                  <TableHead
                    key={header.id}
                    className="py-3 text-xs font-medium whitespace-nowrap text-green-700 sm:py-4 sm:text-sm"
                  >
                    {header.isPlaceholder
                      ? null
                      : flexRender(
                          header.column.columnDef.header,
                          header.getContext(),
                        )}
                  </TableHead>
                ))}
              </TableRow>
            ))}
          </TableHeader>
          <TableBody>
            {table.getRowModel().rows?.length ? (
              table.getRowModel().rows.map((row) => (
                <TableRow
                  key={row.id}
                  data-state={row.getIsSelected() && "selected"}
                >
                  {row.getVisibleCells().map((cell) => (
                    <TableCell
                      key={cell.id}
                      className="px-2 py-2 text-xs sm:px-4 sm:text-sm"
                    >
                      {flexRender(
                        cell.column.columnDef.cell,
                        cell.getContext(),
                      )}
                    </TableCell>
                  ))}
                </TableRow>
              ))
            ) : (
              <TableRow>
                <TableCell
                  colSpan={columns.length}
                  className="h-24 text-center"
                >
                  No results.
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </div>
      {paginate && (
        <div className="flex flex-col items-center justify-between space-y-3 space-x-0 py-4 sm:flex-row sm:space-y-0 sm:space-x-2">
          <div className="flex items-center space-x-2">
            <p className="text-xs font-medium sm:text-sm">
              Page {actualCurrentPage + 1} of {table.getPageCount()}
            </p>
          </div>
          <div className="flex flex-wrap items-center justify-center gap-1 sm:gap-2">
            <Button
              variant="outline"
              size="icon"
              onClick={() => handlePageChange(0)}
              disabled={!table.getCanPreviousPage()}
              className="h-6 w-6 rounded-md p-0 sm:h-8 sm:w-8"
              title="Go to first page"
            >
              <span className="sr-only">Go to first page</span>
              <ChevronLeft className="h-3 w-3 sm:h-4 sm:w-4" />
              <ChevronLeft className="-ml-3 h-3 w-3 sm:-ml-4 sm:h-4 sm:w-4" />
            </Button>
            <Button
              variant="outline"
              size="icon"
              onClick={() => handlePageChange(actualCurrentPage - 1)}
              disabled={!table.getCanPreviousPage()}
              className="h-6 w-6 rounded-md p-0 sm:h-8 sm:w-8"
              title="Go to previous page"
            >
              <span className="sr-only">Go to previous page</span>
              <ChevronLeft className="h-3 w-3 sm:h-4 sm:w-4" />
            </Button>

            {/* Show fewer page numbers on mobile */}
            {pageNumbers.map((page) => {
              // On small screens, only show current page and immediate neighbors
              const isMobileVisible =
                page === actualCurrentPage ||
                page === actualCurrentPage - 1 ||
                page === actualCurrentPage + 1;

              return (
                <Button
                  key={page}
                  variant={page === actualCurrentPage ? "default" : "outline"}
                  onClick={() => handlePageChange(page)}
                  className={cn(
                    "h-6 w-6 rounded-md p-0 text-xs sm:h-8 sm:w-8 sm:text-sm",
                    page === actualCurrentPage
                      ? "bg-green-700 text-white hover:bg-green-800"
                      : "",
                    !isMobileVisible ? "hidden sm:inline-flex" : "",
                  )}
                >
                  {page + 1}
                </Button>
              );
            })}

            <Button
              variant="outline"
              size="icon"
              onClick={() => handlePageChange(actualCurrentPage + 1)}
              disabled={!table.getCanNextPage()}
              className="h-6 w-6 rounded-md p-0 sm:h-8 sm:w-8"
              title="Go to next page"
            >
              <span className="sr-only">Go to next page</span>
              <ChevronRight className="h-3 w-3 sm:h-4 sm:w-4" />
            </Button>
            <Button
              variant="outline"
              size="icon"
              onClick={() => handlePageChange(table.getPageCount() - 1)}
              disabled={!table.getCanNextPage()}
              className="h-6 w-6 rounded-md p-0 sm:h-8 sm:w-8"
              title="Go to last page"
            >
              <span className="sr-only">Go to last page</span>
              <ChevronRight className="h-3 w-3 sm:h-4 sm:w-4" />
              <ChevronRight className="-ml-3 h-3 w-3 sm:-ml-4 sm:h-4 sm:w-4" />
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}

export const ViewButton = ({
  onClick,
  text,
  href,
}: {
  text?: string;
  onClick?: () => void;
  href?: string;
}) => {
  return (
    <Button
      variant="outline"
      className="h-7 w-fit border-green-700 bg-inherit text-center text-sm tracking-wider text-green-700 capitalize shadow-none sm:text-sm md:h-auto"
      onClick={onClick}
      asChild={href ? true : false}
    >
      {href ? <Link to={href}> {text || "View"} </Link> : text || "View"}
    </Button>
  );
};

export const StatusBadge = ({ status }: { status: string }) => {
  const getStatusColor = (status: string) => {
    switch (status) {
      case "approved":
        return "text-green-700";
      case "flagged":
        return "text-red-600";
      case "pending":
        return "text-amber-500";
      default:
        return "text-gray-700";
    }
  };

  return (
    <span
      className={`text-xs font-medium capitalize md:text-sm ${getStatusColor(status)}`}
    >
      {status}
    </span>
  );
};
