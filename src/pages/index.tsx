import { ChevronLeft, ChevronRight } from "lucide-react";
import HeroSearch from "../components/utils/hero-section";
import { useRef, useState } from "react";
import clsx from "clsx";
import {
  Card,
  CardContent,
  CardFooter,
  CardHeader,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/api/auth.context";
import { toast } from "sonner";
import { Link, useNavigate } from "react-router";
import {
  CategoryData,
  Transaction,
  useGetAllTransactions,
  useGetCategoriesForUsers,
  useGetTransactions,
} from "@/api/hooks/transaction.hook";
import { formatDate, formatNumberWithCommas } from "@/components/utils";
import { Skeleton } from "@/components/ui/skeleton";

const Home = () => {
  const scrollRef = useRef<HTMLDivElement>(null);
  const [selectedCategory, setSelectedCategory] = useState<CategoryData>();
  const { data, isLoading } = useGetCategoriesForUsers();
  const { data: allTransactions, isLoading: isLoadingAllTransactions } =
    useGetAllTransactions();
  const {
    data: transactions,
    isLoading: isLoadingTransaction,
    isError,
    refetch,
  } = useGetTransactions({
    categoryId: selectedCategory?.id,
  });
  const scrollLeft = () => {
    scrollRef.current?.scrollBy({ left: -300, behavior: "smooth" });
  };

  const scrollRight = () => {
    scrollRef.current?.scrollBy({ left: 300, behavior: "smooth" });
  };
  const categories = data?.results;
  const transactionsData = transactions?.results;

  return (
    <>
      <main>
        <HeroSearch />
        <div className="my-12 px-6 md:px-16">
          <div className="my-6 flex items-center justify-between">
            <h1 className="text-dark-grey text-xl font-bold md:text-2xl">
              Transactions by categories
            </h1>
            <div className="flex items-center gap-3">
              <button
                onClick={scrollLeft}
                className="rounded-full bg-white p-2 shadow-md hover:bg-gray-100"
              >
                <ChevronLeft className="text-dark-green" />
              </button>
              <button
                onClick={scrollRight}
                className="rounded-full bg-white p-2 shadow-md hover:bg-gray-100"
              >
                <ChevronRight className="text-dark-green" />
              </button>
            </div>
          </div>
          {isLoading ? (
            <div className="text-center text-base">
              Loading Transaction Categories...
            </div>
          ) : categories && categories?.length > 0 ? (
            <div className="relative">
              <div
                ref={scrollRef}
                className="scrollbar-hide flex gap-4 overflow-x-auto scroll-smooth"
              >
                {categories?.map((cat) => (
                  <div
                    key={cat.id}
                    onClick={() => {
                      setSelectedCategory(cat);
                    }}
                    className={clsx(
                      "bg-dark-green/5 min-w-[200px] cursor-pointer rounded-md border p-3 transition",
                      selectedCategory?.id === cat.id
                        ? "border-dark-green shadow"
                        : "border-gray-200",
                    )}
                  >
                    <img
                      src={cat.image || "/images/fallback.png"}
                      alt={cat.slug}
                      className="mb-2 h-40 w-full rounded object-cover"
                    />
                    <p className="text-center text-sm font-medium text-gray-800">
                      {cat.name}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          ) : (
            <div className="text-center text-base">
              No Transaction Categories
            </div>
          )}
          {selectedCategory && (
            <>
              <h2 className="mt-12 mb-4 text-lg font-medium">
                {selectedCategory.name} Transactions
              </h2>
              {isLoadingTransaction ? (
                <div className="py-6 text-center">Loading Transactions...</div>
              ) : isError ? (
                <div className="flex flex-col items-center justify-center py-6">
                  Error loading transactions.
                  <button
                    onClick={() => refetch()}
                    className="mt-2 w-fit rounded-md bg-red-700 px-4 py-2 text-sm font-medium text-white hover:bg-red-800"
                  >
                    Refetch
                  </button>
                </div>
              ) : transactionsData && transactionsData.length > 0 ? (
                <div className="grid gap-6 p-4 md:grid-cols-3">
                  {transactionsData?.map((transaction) => (
                    <TransactionCard
                      key={transaction.id}
                      transaction={transaction}
                    />
                  ))}
                </div>
              ) : (
                <div className="py-6 text-center">
                  No transactions available for this category.
                </div>
              )}
            </>
          )}
        </div>
        {isLoadingAllTransactions ? (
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
          <section className="px-6 md:px-16">
            <h2 className="mt-12 mb-4 text-2xl font-bold">All Transactions</h2>
            <div className="grid mb-12 gap-8 md:grid-cols-3">
              {allTransactions?.results.map((transaction) => (
                <TransactionCard
                  key={transaction.id}
                  transaction={transaction}
                />
              ))}
            </div>
          </section>
        )}
      </main>

      <footer className="bg-dark-green relative min-h-[20rem] overflow-y-clip px-20 py-10 text-xs text-white md:min-h-[22rem]">
        <div className="mb-5 flex flex-col items-center justify-center gap-12 md:flex-row">
          <Link to="/" aria-label="Logo" className="w-fit">
            <img
              src="/images/logo-text.png"
              alt="Logo"
              className="w-28 md:w-36"
            />
          </Link>
          <div>&copy; {new Date().getFullYear()} All rights reserved</div>
        </div>
        <div>
          <p className="mb-4 text-center">Virtual Deal Room</p>
          <p className="text-center">
            Property of the Lagos Commodities and Futures Exchange
          </p>
        </div>
        <p className="absolute -bottom-6 left-1/2 -translate-x-1/2 text-center text-9xl text-white opacity-10 md:-bottom-20 md:text-[15rem]">
          LCFE
        </p>
      </footer>
    </>
  );
};

export default Home;

const TransactionCard = ({ transaction }: { transaction: Transaction }) => {
  const { isAuthenticated } = useAuth();
  const navigate = useNavigate();

  const handleViewTransaction = () => {
    if (!isAuthenticated) {
      toast.error("You need to be signed in to view a transaction");
      navigate("/auth/sign-in");
    } else {
      navigate(`/user/transaction/${transaction.id}`);
    }
  };
  return (
    <Card key={transaction.id} className="min-w-[15rem] md:min-w-[20rem]">
      <CardHeader className="p-4 py-0">
        <Badge
          variant="outline"
          className="mb-2 w-fit border-green-100 bg-green-50 text-green-500 capitalize"
        >
          {transaction.status}
        </Badge>
        <h3 className="max-w-[25ch] truncate text-base font-semibold md:max-w-[30ch]">
          {transaction.name}
        </h3>
      </CardHeader>

      <CardContent className="p-4 py-0">
        <div className="max-w-[40ch] truncate text-sm font-medium text-emerald-700">
          <span className="text-dark-grey">Created by: </span>{" "}
          {transaction?.business
            ? transaction?.business?.name
            : transaction.author?.fullName}
        </div>
        <div className="my-3 max-w-[40ch] truncate text-sm font-medium text-emerald-700">
          <span className="text-dark-grey">Location: </span>{" "}
          {transaction.location}
        </div>

        <div className="my-3 text-sm font-medium text-emerald-700">
          <span className="text-dark-grey">Deadline: </span>{" "}
          {formatDate(transaction.deadline)}
        </div>
        <div className="mt-2 text-lg font-bold text-green-700">
          {transaction.currency === "NGN" ? "₦ " : "$ "}{" "}
          {formatNumberWithCommas(transaction.size)}
        </div>
      </CardContent>

      <CardFooter className="p-4 py-0">
        <Button
          variant="outline"
          onClick={handleViewTransaction}
          className="hover:text-dark-green w-full border-green-600 py-5 text-green-700 hover:bg-green-50"
        >
          View Transaction
        </Button>
      </CardFooter>
    </Card>
  );
};
