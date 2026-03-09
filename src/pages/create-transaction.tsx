/* eslint-disable @typescript-eslint/no-explicit-any */
import { useState, useEffect, useMemo } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { X } from "lucide-react";
import { formatNumberWithCommas, resolveFileArray } from "@/components/utils";
import {
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { cn } from "@/lib/utils";
import { Badge } from "@/components/ui/badge";
import { Textarea } from "@/components/ui/textarea";
import {
  useCreateTransaction,
  useGetCategoriesForUsers,
} from "@/api/hooks/transaction.hook";
import { useGetAllUsers, User } from "@/api/hooks/user.hook";
import { Skeleton } from "@/components/ui/skeleton";
import FileUploadList from "@/components/utils/multi-file-upload";
import LoadingBtn from "@/components/utils/loading-btn";
import { useAuth } from "@/api/auth.context";
import { Navigate } from "react-router";
import { toast } from "sonner";

const FormSchema = z.object({
  name: z.string().min(1, "Transaction name is required"),
  size: z.string().min(1, "Transaction Size is required"),
  currency: z.string().min(1, "Currency is required"),
  type: z.string().min(1, "Transaction type is required"),
  permission: z.string().min(1, "Permission Setting is required"),
  deadline: z.string().min(1, "Submission deadline is required"),
  categoryId: z.string().min(1, "Category is required"),
  invitedInvestors: z.array(z.any()).optional(),
  description: z.string().min(1, "Project description is required"),
  location: z.string().min(1, "Location is required"),
  notes: z.string().optional(),
  submissionDocuments: z.string().optional(),
  documents: z
    .union([z.array(z.instanceof(File)), z.array(z.string())])
    .optional()
    .nullable(),
});

const CreateTransaction = () => {
  const [permission, setPermission] = useState("");
  const [searchQuery, setSearchQuery] = useState("");
  const [isSearching, setIsSearching] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const [searchResults, setSearchResults] = useState<User[]>([]);
  const { mutateAsync, isPending: isCreating } = useCreateTransaction();
  const { data: allUsers, isLoading } = useGetAllUsers();
  const { data: categories } = useGetCategoriesForUsers();
  const { user: currentUser } = useAuth();

  const userIsFlagged = currentUser?.isFlagged;
  const userIsApproved = currentUser?.isApproved;

  const investors = useMemo(() => {
    return allUsers?.results || [];
  }, [allUsers]);

  type formValues = z.infer<typeof FormSchema>;
  const form = useForm<formValues>({
    resolver: zodResolver(FormSchema),
    defaultValues: {
      name: "",
      size: "",
      currency: "",
      type: "",
      permission: "",
      deadline: "",
      categoryId: "",
      invitedInvestors: [],
      description: "",
      location: "",
      notes: "",
      submissionDocuments: "",
      documents: [],
    },
    mode: "onChange",
  });
  const selectedInvestors = form.watch("invitedInvestors");
  // Search effect - only runs when searchQuery changes and contains '@'
  useEffect(() => {
    if (
      permission === "private" &&
      searchQuery.trim() &&
      searchQuery.includes("@")
    ) {
      setIsSearching(true);
      const query = searchQuery.replace("@", "").toLowerCase();

      const results = investors.filter((investor) =>
        investor.business
          ? investor.business.name.toLocaleLowerCase().includes(query)
          : investor?.user?.fullName?.toLocaleLowerCase().includes(query),
      );
      setSearchResults(results);
      setIsSearching(false);
    } else {
      setSearchResults([]);
    }
  }, [searchQuery, investors, permission]);

  const handlePermissionChange = (value: string) => {
    setPermission(value);
    form.setValue("permission", value, { shouldValidate: true });
    if (value !== "private") {
      // setSelectedInvestors([]);
      setSearchQuery("");
      setSearchResults([]);
      form.setValue("invitedInvestors", []);
    }
  };

  const handleSelectInvestor = (investor: User) => {
    const investorId = investor?.business
      ? investor?.business?.id
      : investor.id;
    const alreadySelected = selectedInvestors?.find((i) =>
      i?.business ? i?.business?.id === investorId : i?.id === investorId,
    );
    if (!alreadySelected) {
      const updatedInvestors = [...(selectedInvestors || []), investor];
      form.setValue("invitedInvestors", updatedInvestors);
      setSearchQuery("");
      setSearchResults([]);
      const inputElement = document.querySelector(
        "input[name='invite-investors']",
      ) as HTMLInputElement;
      inputElement?.focus();
    }
  };

  const handleRemoveInvestor = (id: string) => {
    const updatedInvestors = selectedInvestors?.filter((investor) =>
      investor?.business ? investor?.business?.id !== id : investor?.id !== id,
    );
    form.setValue("invitedInvestors", updatedInvestors);
  };

  const handleAddFile = (fieldName: string, file: File) => {
    if (!file) return;

    const currentFiles = form.getValues(fieldName as any) as (File | string)[];

    form.setValue(fieldName as any, [...currentFiles, file]);
  };

  const handleRemoveFile = (fieldName: string, index: number) => {
    const currentFiles = form.getValues(fieldName as any) as (File | string)[];

    const updated = currentFiles.slice();
    updated.splice(index, 1);

    form.setValue(fieldName as any, updated);
  };

  const handleCategory = (value: string) => {
    form.setValue("categoryId", value, { shouldValidate: true });
  };
  const handleTypeChange = (value: string) => {
    form.setValue("type", value, { shouldValidate: true });
  };

  const onSubmit = async (data: z.infer<typeof FormSchema>) => {
    const finalData = {
      name: data.name,
      size: parseInt(data.size.replace(/,/g, "")),
      permission: data.permission,
      description: data.description,
      type: data.type,
      currency: data.currency,
      location: data.location,
      deadline: data.deadline,
      notes: data.notes,
      categoryId: Number(data.categoryId),
      invitedUsers: data?.invitedInvestors?.map((i) => ({
        id: i?.business ? i?.business?.id : i?.id,
        type: i?.business ? "business" : "individual",
      })),
      submissionDocuments: [data.submissionDocuments],
      documents: data.documents,
    };
    try {
      if (data.documents) {
        setIsUploading(true);
        finalData.documents = await resolveFileArray(data.documents);
        setIsUploading(false);
      }
      await mutateAsync(finalData);
    } catch (error) {
      console.error(error);
      setIsUploading(false);
    } finally {
      setIsUploading(false);
    }
  };

  if (!userIsApproved) {
    toast.error(
      "You can't create a transaction until an admin verifies your account",
      {
        duration: 4000,
      },
    );
    return <Navigate to={"/user/dashboard"} replace />;
  }

  if (userIsFlagged) {
    toast.error(
      "Your account is flagged. You can't create a transaction until you are unflagged",
      {
        duration: 4000,
      },
    );
    return <Navigate to={"/user/dashboard"} replace />;
  }

  return (
    <div className="p-2 md:p-6">
      <h1 className="mb-4 text-xl font-semibold text-green-700">
        Create Transaction
      </h1>

      <Form {...form}>
        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-8">
          {/* General Information */}
          <div className="rounded-sm bg-white p-6 shadow-sm">
            <h2 className="mb-3 text-lg font-medium">General Information</h2>

            <div className="mb-4 grid grid-cols-1 gap-6 md:grid-cols-3 md:items-start">
              <FormField
                control={form.control}
                name="name"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Transaction Name</FormLabel>
                    <FormControl>
                      <Input
                        placeholder="Project Name"
                        className="bg-gray-50 py-5"
                        {...field}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="size"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Transaction Size</FormLabel>
                    <div
                      className={cn(
                        "flex overflow-hidden rounded-md border border-gray-300 bg-gray-50",
                        form.formState.errors.size ||
                          form.formState.errors.currency
                          ? "border-red-500"
                          : "border-gray-300",
                      )}
                    >
                      <FormControl className="flex-1">
                        <Input
                          value={field.value}
                          onChange={(e) => {
                            const formattedValue = formatNumberWithCommas(
                              e.target.value,
                            );
                            field.onChange(formattedValue);
                          }}
                          placeholder="Transaction Size"
                          className="rounded-none border-none py-5 focus-visible:ring-0 focus-visible:ring-offset-0"
                        />
                      </FormControl>
                      <FormField
                        control={form.control}
                        name="currency"
                        render={({ field }) => (
                          <FormControl>
                            <Select
                              onValueChange={field.onChange}
                              defaultValue={field.value}
                            >
                              <SelectTrigger className="rounded-none border-none py-5">
                                <SelectValue placeholder="Select currency" />
                              </SelectTrigger>
                              <SelectContent>
                                <SelectItem value="NGN">Naira</SelectItem>
                                <SelectItem value="USD">Dollar</SelectItem>
                              </SelectContent>
                            </Select>
                          </FormControl>
                        )}
                      />
                    </div>
                    {form.formState.errors.size && (
                      <p className="text-sm text-red-600">
                        {form.formState.errors.size.message}
                      </p>
                    )}
                    {form.formState.errors.currency && (
                      <p className="text-sm text-red-600">
                        {form.formState.errors.currency.message}
                      </p>
                    )}
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="type"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Transaction Type</FormLabel>
                    <Select
                      onValueChange={handleTypeChange}
                      defaultValue={field.value}
                    >
                      <FormControl>
                        <SelectTrigger className="bg-gray-50 py-5">
                          <SelectValue placeholder="Select Transaction Type" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        <SelectItem value="execution">Execution</SelectItem>
                        <SelectItem value="funding">Funding</SelectItem>
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="permission"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Permission Setting</FormLabel>
                    <Select
                      onValueChange={handlePermissionChange}
                      defaultValue={field.value}
                    >
                      <FormControl>
                        <SelectTrigger className="bg-gray-50 py-5">
                          <SelectValue placeholder="Permission Setting" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        <SelectItem value="public">Public</SelectItem>
                        <SelectItem value="private">Private</SelectItem>
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="deadline"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Submission Deadline</FormLabel>
                    <FormControl>
                      <Input
                        type="date"
                        placeholder="Submission deadline"
                        className="bg-gray-50 py-5"
                        {...field}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="categoryId"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Transaction category</FormLabel>
                    <Select
                      onValueChange={handleCategory}
                      defaultValue={field.value}
                    >
                      <FormControl>
                        <SelectTrigger className="bg-gray-50 py-5">
                          <SelectValue
                            placeholder="Select a category for the transaction"
                            className="text-xs placeholder:text-xs"
                          />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        {categories?.results.map((category) => (
                          <SelectItem
                            key={category.id}
                            value={String(category.id)}
                          >
                            {category.name}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />

              {/* Invite investors field - shows only when submissionType is "private" */}

              {permission === "private" && (
                <FormField
                  control={form.control}
                  name="invitedInvestors"
                  render={({ fieldState }) => {
                    return (
                      <FormItem className="md:col-span-3">
                        <label
                          htmlFor="invite-investors"
                          className="text-sm font-medium"
                        >
                          Invite
                        </label>

                        <div className="relative mt-0.5">
                          <div
                            className={cn(
                              "mb-2 flex flex-wrap gap-2 rounded-sm border bg-gray-50 px-2 py-1",
                              fieldState.error
                                ? "border-red-500"
                                : "border-gray-300",
                            )}
                          >
                            {selectedInvestors?.map((investor) => (
                              <Badge
                                key={investor?.business?.id || investor?.id}
                                className="flex items-center gap-1 bg-green-100 px-2 py-1 text-green-800"
                              >
                                {investor.business
                                  ? investor.business.name
                                  : investor.user?.fullName}
                                <button
                                  onClick={() =>
                                    handleRemoveInvestor(
                                      investor?.business
                                        ? investor?.business?.id
                                        : investor.id,
                                    )
                                  }
                                  type="button"
                                  title="Remove"
                                  aria-label="Remove from list"
                                >
                                  <X
                                    size={14}
                                    className="cursor-pointer text-green-800 hover:text-green-900"
                                  />
                                </button>
                              </Badge>
                            ))}

                            <div className="flex-1">
                              <Input
                                name="invite-investors"
                                value={searchQuery}
                                onChange={(e) => setSearchQuery(e.target.value)}
                                placeholder="Type @ to invite"
                                className="border-none p-0 focus-visible:ring-0 focus-visible:ring-offset-0"
                              />
                            </div>
                          </div>

                          {/* Error Message */}
                          {fieldState.error && (
                            <p className="text-sm text-red-500">
                              {fieldState.error.message}
                            </p>
                          )}

                          {/* Search Results - Only show when @ is typed and we have results */}
                          {searchQuery.includes("@") &&
                            searchResults.length > 0 && (
                              <div className="absolute z-10 mt-1 max-h-64 w-full overflow-y-auto rounded-md border bg-white p-3 shadow-lg">
                                {isLoading
                                  ? [1, 2, 3, 4].map((i) => (
                                      <Skeleton key={i} className="h-8 w-36" />
                                    ))
                                  : searchResults.map((investor) => (
                                      <div
                                        key={
                                          investor.id || investor?.business?.id
                                        }
                                        className="flex cursor-pointer items-center gap-2 p-2 hover:bg-gray-50"
                                        onClick={() =>
                                          handleSelectInvestor(investor)
                                        }
                                      >
                                        <p className="font-medium">
                                          {investor.business
                                            ? investor.business.name
                                            : investor.user?.fullName}
                                        </p>
                                        {/* <div>
                                          <p className="text-xs text-gray-500">
                                            {investor.email}
                                          </p>
                                        </div> */}
                                      </div>
                                    ))}
                              </div>
                            )}

                          {isSearching && searchQuery.includes("@") && (
                            <div className="absolute z-10 mt-1 w-full rounded-md border bg-white p-2 shadow-lg">
                              <p className="text-sm text-gray-500">
                                Searching...
                              </p>
                            </div>
                          )}
                        </div>
                      </FormItem>
                    );
                  }}
                />
              )}
            </div>
            {/* Description and requirements */}
            <>
              <h2 className="mt-10 mb-2 text-lg font-medium">
                Description and Requirement(s)
              </h2>

              <div className="mb-2 space-y-8">
                <div className="grid grid-cols-1 items-end gap-6 md:grid-cols-2">
                  <FormField
                    control={form.control}
                    name="location"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Transaction Location</FormLabel>
                        <FormControl>
                          <Input
                            placeholder="Location"
                            className="bg-gray-50 py-5"
                            {...field}
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={form.control}
                    name="submissionDocuments"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Documents to be submitted</FormLabel>
                        <FormDescription className="text-xs">
                          Give a list of documents to be submitted for this
                          transaction
                        </FormDescription>
                        <FormControl>
                          <Input
                            placeholder="Documents to be submitted"
                            className="bg-gray-50 py-5"
                            {...field}
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>
                <FormField
                  control={form.control}
                  name="description"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Transaction Description</FormLabel>
                      <FormControl>
                        <Textarea
                          placeholder="Transaction Description"
                          className="bg-gray-50"
                          {...field}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="notes"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Additional Comment</FormLabel>
                      <FormControl>
                        <Textarea
                          placeholder="Additional comment"
                          className="min-h-24 bg-gray-50"
                          {...field}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FileUploadList
                  label="Attached Documents"
                  description="Upload documents providing more information about the transaction"
                  files={form.watch("documents")}
                  fieldName="documents"
                  onAddFile={handleAddFile}
                  onRemoveFile={handleRemoveFile}
                  addLabel="Attach documents"
                />
              </div>
            </>
          </div>
          <LoadingBtn
            type="submit"
            loading={isUploading || isCreating}
            className="bg-green-700 px-8 py-5 text-white hover:bg-green-800"
          >
            Create Transaction
          </LoadingBtn>
        </form>
      </Form>
    </div>
  );
};

export default CreateTransaction;
