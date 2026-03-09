/* eslint-disable @typescript-eslint/no-explicit-any */
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { ArrowLeft, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Card, CardContent, CardTitle } from "@/components/ui/card";
import LoadingBtn from "@/components/utils/loading-btn";
import { useGetAllUsers } from "@/api/hooks/user.hook";
import { Navigate, useNavigate, useParams } from "react-router";
import { useEffect, useMemo, useState } from "react";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  convertDate,
  formatNumberWithCommas,
  resolveFileArray,
} from "@/components/utils";
import { cn } from "@/lib/utils";
import {
  useGetCategoriesForUsers,
  useGetSingleTransaction,
  useUpdateTransaction,
} from "@/api/hooks/transaction.hook";
import { Textarea } from "@/components/ui/textarea";
import FileUploadList from "@/components/utils/multi-file-upload";
import { Skeleton } from "@/components/ui/skeleton";
import { useAuth } from "@/api/auth.context";
import { Badge } from "@/components/ui/badge";
import { toast } from "sonner";

const TransactionSchema = z.object({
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
  documents: z.any().optional().nullable(),
  submissionDocuments: z.string().optional(),
});

type TransactionFormValue = z.infer<typeof TransactionSchema>;

type Investor = {
  id: string;
  name: string;
  type: string;
};
const EditTransaction = () => {
  const [isUploading, setIsUploading] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [isSearching, setIsSearching] = useState(false);
  const [searchResults, setSearchResults] = useState<Investor[]>([]);
  const { data: categories } = useGetCategoriesForUsers();
  const { data: allUsers, isLoading } = useGetAllUsers();
  const { mutateAsync, isPending } = useUpdateTransaction();
  const { user: currentUser } = useAuth();
  const navigate = useNavigate();
  const { id } = useParams();
  const { data } = useGetSingleTransaction(Number(id));

  const isCreator = currentUser?.id === data?.author.id;

  function handleAddFile(fieldName: string, file: File) {
    if (!file) return;

    const currentFiles = form.getValues(fieldName as any) as (File | string)[];

    form.setValue(fieldName as any, [...currentFiles, file]);
  }

  function handleRemoveFile(fieldName: string, index: number) {
    const currentFiles = form.getValues(fieldName as any) as (File | string)[];

    const updated = currentFiles.slice();
    updated.splice(index, 1);

    form.setValue(fieldName as any, updated);
  }

  const form = useForm<TransactionFormValue>({
    resolver: zodResolver(TransactionSchema),
    defaultValues: {
      name: data?.name,
      size: formatNumberWithCommas(data?.size),
      currency: data?.currency,
      type: data?.type,
      permission: data?.permission,
      invitedInvestors: data?.invitedUsers,
      deadline: convertDate(data?.deadline),
      categoryId: String(data?.categoryId),
      description: data?.description,
      location: data?.location,
      notes: data?.notes,
      documents: data?.documents,
      submissionDocuments: data?.submissionDocuments[0],
    },
  });
  const selectedInvestors = form.watch("invitedInvestors");
  const permission = form.watch("permission");

  const investors = useMemo(() => {
    return (
      allUsers?.results.map((user) => ({
        id: user.business ? user.business?.id : user.id,
        name: user.business ? user?.business?.name : user.user?.fullName || "",
        type: user.business ? "business" : "individual",
      })) || []
    );
  }, [allUsers]);

  useEffect(() => {
    const oldInvitedBusiness =
      data?.invitedBusinesses?.map((user) => ({
        id: user.id,
        name: user.name,
        type: "business",
      })) || [];
    const oldInvitedUsers =
      data?.invitedUsers?.map((user) => ({
        id: user.id,
        name: user.fullName,
        type: "individual",
      })) || [];
    const oldInvited = [...oldInvitedBusiness, ...oldInvitedUsers];

    if (Number(oldInvited?.length) > 0) {
      form.setValue("permission", "private", { shouldValidate: true });
      form.setValue("invitedInvestors", oldInvited, { shouldValidate: true });
    }
  }, [data, form, investors]);

  useEffect(() => {
    if (
      permission === "private" &&
      searchQuery.trim() &&
      searchQuery.includes("@")
    ) {
      setIsSearching(true);
      const query = searchQuery.replace("@", "").toLowerCase();
      const results = investors.filter((investor) =>
        investor?.name?.toLocaleLowerCase().includes(query),
      );
      setSearchResults(results);
      setIsSearching(false);
    } else {
      setSearchResults([]);
    }
  }, [searchQuery, investors, permission]);

  const handleSelectInvestor = (investor: Investor) => {
    const alreadySelected = selectedInvestors?.find(
      (i) => i?.id === investor.id,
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
    const updatedInvestors = selectedInvestors?.filter(
      (investor) => investor.id !== id,
    );
    // setSelectedInvestors(updatedInvestors);
    form.setValue("invitedInvestors", updatedInvestors);
  };

  const handlePermissionChange = (value: string) => {
    form.setValue("permission", value, { shouldValidate: true });
    if (value !== "private") {
      setSearchQuery("");
      setSearchResults([]);
      form.setValue("invitedInvestors", []);
    }
  };
  const handleCategory = (value: string) => {
    form.setValue("categoryId", value, { shouldValidate: true });
  };
  const onSubmit = async (data: TransactionFormValue) => {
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
        id: String(i.id),
        type: i.type,
      })),
      submissionDocuments: [data.submissionDocuments],
      documents: data.documents,
    };
    if (data.documents) {
      setIsUploading(true);
      finalData.documents = await resolveFileArray(data.documents);
      setIsUploading(false);
    }
    await mutateAsync({ id: String(id), data: finalData });
  };

  if (!isCreator) {
    toast.error(
      "You are not permitted to edit a transaction you did not created",
      { duration: 4000 },
    );
    return <Navigate to="/user/dashboard" replace />;
  }

  return (
    <div className="px-2 py-6 pt-0 md:px-6">
      <Button variant="ghost" className="-ml-2" onClick={() => navigate(-1)}>
        <>
          <ArrowLeft />
          Back
        </>
      </Button>
      <h1 className="text-dark-green mt-3 mb-6 text-lg font-semibold md:text-xl">
        Edit Transaction
      </h1>

      <Form {...form}>
        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-8">
          {/* General Information Section */}
          <Card>
            <CardContent className="space-y-6 pt-0 md:space-y-8">
              <CardTitle className="text-dark-green text-lg font-semibold">
                General Information
              </CardTitle>
              <div className="mb-4 flex flex-wrap items-start gap-6 md:grid md:grid-cols-3">
                <FormField
                  control={form.control}
                  name="name"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Transaction Name</FormLabel>
                      <FormControl>
                        <Input className="bg-gray-50 py-5" {...field} />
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
                        onValueChange={(value) => {
                          form.setValue("type", value, {
                            shouldValidate: true,
                          });
                        }}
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
                                  key={id}
                                  className="flex items-center gap-1 bg-green-100 px-2 py-1 text-green-800"
                                >
                                  {investor.name}
                                  <button
                                    onClick={() =>
                                      handleRemoveInvestor(investor.id)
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
                                  onChange={(e) =>
                                    setSearchQuery(e.target.value)
                                  }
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
                                        <Skeleton
                                          key={i}
                                          className="h-8 w-36"
                                        />
                                      ))
                                    : searchResults.map((investor) => (
                                        <div
                                          key={investor.id}
                                          className="flex cursor-pointer items-center gap-2 p-2 hover:bg-gray-50"
                                          onClick={() =>
                                            handleSelectInvestor(investor)
                                          }
                                        >
                                          <p className="font-medium">
                                            {investor?.name}
                                          </p>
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
            </CardContent>
          </Card>
          {/* Description and requirements */}
          <Card>
            <CardContent className="space-y-6 pt-0 md:space-y-8">
              <CardTitle className="text-dark-green text-lg font-semibold">
                Description and Requirement(s)
              </CardTitle>
              <div className="mb-4 grid items-start gap-6 md:grid-cols-3">
                <FormField
                  control={form.control}
                  name="location"
                  render={({ field }) => (
                    <FormItem className="md:col-span-2">
                      <FormLabel>Transaction Location</FormLabel>
                      <FormControl>
                        <Input className="bg-gray-50 py-5" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="description"
                  render={({ field }) => (
                    <FormItem className="md:col-span-3">
                      <FormLabel>Transaction Description</FormLabel>
                      <FormControl>
                        <Textarea className="min-h-24 bg-gray-50" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="notes"
                  render={({ field }) => (
                    <FormItem className="md:col-span-3">
                      <FormLabel>Additional Comment</FormLabel>
                      <FormControl>
                        <Textarea className="min-h-24 bg-gray-50" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>
            </CardContent>
          </Card>

          {/* Attached Documents */}
          <Card>
            <CardContent className="space-y-6 pt-4 md:space-y-8 md:pt-6">
              <CardTitle className="text-dark-green text-lg font-semibold">
                Attached Document(s)
              </CardTitle>
              <FormField
                control={form.control}
                name="submissionDocuments"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Documents to be submitted</FormLabel>
                    <FormDescription>
                      Provide the list of documents to be submitted for this
                      transaction, separated with a comma
                    </FormDescription>
                    <FormControl>
                      <Input className="bg-gray-50 py-5" {...field} />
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
            </CardContent>
          </Card>

          <div className="flex justify-end gap-4">
            <Button
              type="button"
              className="text-dark-green border-dark-green min-w-28 bg-inherit hover:text-green-800 md:min-w-32"
              variant="outline"
              onClick={() => navigate(-1)}
            >
              Cancel
            </Button>
            <LoadingBtn
              loading={isPending || isUploading}
              // disabled={!form.formState.isDirty}
              type="submit"
              className="bg-dark-green py-5 hover:bg-green-800"
            >
              Save Changes
            </LoadingBtn>
          </div>
        </form>
      </Form>
    </div>
  );
};
export default EditTransaction;
