import { Link, useNavigate } from "react-router";
import { Bell, ChevronDown, MapPin, Search, User } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "../ui/dropdown-menu";
import { Input } from "../ui/input";
import { Button } from "../ui/button";
import { useAuth } from "@/api/auth.context";
import { ScrollArea } from "../ui/scroll-area";
import {
  CategoryData,
  Transaction,
  useGetCategoriesForUsers,
  useGetTransactions,
} from "@/api/hooks/transaction.hook";
import { toast } from "sonner";
import { formatNumberWithCommas } from ".";

const HeroSearch = () => {
  const navigate = useNavigate();
  const [query, setQuery] = useState("");
  const [searchResults, setSearchResults] = useState<Transaction[]>();
  const [showResults, setShowResults] = useState(false);
  const [selectedCategory, setSelectedCategory] = useState<CategoryData>();
  const { data, isLoading } = useGetCategoriesForUsers();
  const { data: transactions, isLoading: isLoadingTransaction } =
    useGetTransactions({
      categoryId: selectedCategory?.id,
    });
  const resultsRef = useRef<HTMLDivElement>(null);
  const { user } = useAuth();
  const categories = data?.results;

  const handleSearch = () => {
    if (!selectedCategory) {
      toast("Please select a category");
      return;
    }
    if (query.trim()) {
      const filtered = transactions?.results.filter((r) =>
        r.name.toLowerCase().includes(query.toLowerCase()),
      );
      setSearchResults(filtered || []);
      // console.log({ filtered, isLoadingTransaction });
      setShowResults(true);
    }
  };

  const handleResultClick = (resultId: number) => {
    if (user) {
      navigate(`user/transaction/${resultId}`);
    } else {
      toast.error("Please sign in to view transaction details");
      navigate("/auth/sign-in");
    }
  };

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        resultsRef.current &&
        !resultsRef.current.contains(event.target as Node)
      ) {
        setShowResults(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter") handleSearch();
  };

  return (
    <section className="bg-dark-green relative flex h-[500px] w-full flex-col items-center justify-center bg-[url(/images/hero-bg.png)] bg-cover bg-no-repeat px-4 text-white">
      <div className="bg-dark-green absolute top-0 z-10 flex w-full justify-between px-5 py-4 md:px-20 md:pt-5 md:pb-3">
        <Link to="/" aria-label="Logo">
          <img
            src="/images/logo-text.png"
            alt="Logo"
            className="w-28 md:w-36"
          />
        </Link>
        {user ? (
          <DropdownMenu>
            <div className="flex items-center gap-4">
              <DropdownMenuTrigger asChild>
                <Button
                  variant="outline"
                  className="relative h-9 w-9 rounded-full border-white bg-inherit"
                >
                  <Bell className="fill-white text-white" />
                  <div className="absolute top-2 right-2 h-2 w-2 rounded-full bg-red-600"></div>
                </Button>
              </DropdownMenuTrigger>
              <Link
                to="/user/dashboard"
                aria-label="user profile"
                title="Profile"
                className="flex h-9 w-9 items-center justify-center rounded-full border border-white"
              >
                <User className="stroke-1 text-white" />
              </Link>
            </div>
            <Notification />
          </DropdownMenu>
        ) : (
          <div className="flex justify-end gap-4 md:gap-8">
            <Button
              variant="outline"
              className="border border-white bg-inherit text-white hover:bg-green-700 hover:text-white"
              asChild
            >
              <Link to="/auth/sign-in">Sign In</Link>
            </Button>
            <Button
              asChild
              className="text-dark-green bg-white hover:bg-gray-50 hover:text-green-800"
            >
              <Link to="/auth/sign-up?type=user">Sign Up</Link>
            </Button>
          </div>
        )}
      </div>
      <div className="z-10 text-center">
        <h1 className="mb-3 text-3xl font-bold md:text-4xl">
          Welcome to the Virtual Deal Room
        </h1>
        <p className="mb-8 text-lg font-medium">
          Collaborate, negotiate, and close electrical project deals with
          confidence.
        </p>

        <div className="relative flex w-full max-w-2xl rounded-lg bg-white shadow-md">
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <button className="flex items-center gap-2 rounded-tl-lg rounded-bl-lg border-r border-gray-300 bg-white px-4 text-sm whitespace-nowrap text-gray-700">
                {selectedCategory?.name || "Select Category"}
                <ChevronDown size={16} />
              </button>
            </DropdownMenuTrigger>
            {isLoading ? (
              <div>Loading...</div>
            ) : (
              <DropdownMenuContent className="z-20 max-h-[300px] overflow-auto">
                {categories?.map((cat) => (
                  <DropdownMenuItem
                    key={cat.slug}
                    onClick={() => setSelectedCategory(cat)}
                  >
                    {cat.name}
                  </DropdownMenuItem>
                ))}
              </DropdownMenuContent>
            )}
          </DropdownMenu>

          <Input
            placeholder="Search..."
            className="text-dark-grey flex-1 rounded-none border-none py-6 text-lg focus-visible:ring-0"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={handleKeyDown}
          />

          <Button
            className="bg-dark-green rounded-none rounded-tr-lg rounded-br-lg p-6 text-white hover:bg-green-800"
            onClick={handleSearch}
          >
            Search
          </Button>

          {/* Search Results Panel */}
          {showResults && (
            <div
              ref={resultsRef}
              className="absolute top-12 right-0 left-0 z-20 mt-1 max-h-96 overflow-y-auto rounded-md bg-white shadow-lg"
            >
              {isLoadingTransaction ? (
                <div>Loading Transactions...</div>
              ) : searchResults?.length === 0 ? (
                <div className="flex flex-col items-center justify-center p-8 text-gray-500">
                  <Search className="mb-2 h-8 w-8" />
                  <p>No results found</p>
                  <p className="text-sm">
                    Try different keywords or categories
                  </p>
                </div>
              ) : (
                <div className="divide-y divide-gray-100">
                  {searchResults?.map((transaction) => (
                    <div
                      key={transaction.id}
                      className="cursor-pointer p-4 hover:bg-gray-50"
                      onClick={() => handleResultClick(transaction.id)}
                    >
                      <div className="flex justify-between">
                        <h3 className="font-medium text-gray-900">
                          {transaction.name}
                        </h3>
                        <span className="font-semibold text-green-600">
                          {`${transaction?.currency === "NGN" ? "₦ " : "$"} ${formatNumberWithCommas(transaction?.size)}`}
                        </span>
                      </div>
                      <div className="mt-1 flex items-center text-sm text-gray-500">
                        <MapPin className="mr-1 ml-3 h-4 w-4" />
                        <span>{transaction.location}</span>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </section>
  );
};
export default HeroSearch;
const notifications = Array.from({ length: 50 }).map((_, i) => ({
  title: `User ${i} started a transaction`,
  id: i,
}));

const Notification = () => {
  return (
    <DropdownMenuContent className="mt-3 mr-12 w-80">
      <ScrollArea className="h-72 rounded-md">
        {notifications.map((notification) => (
          <>
            <DropdownMenuItem key={notification.id}>
              <DropdownMenuLabel>{notification.title}</DropdownMenuLabel>
            </DropdownMenuItem>
            <DropdownMenuSeparator />
          </>
        ))}
      </ScrollArea>
    </DropdownMenuContent>
  );
};
