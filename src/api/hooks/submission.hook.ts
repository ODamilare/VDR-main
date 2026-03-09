import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { apiRequest, queryClient } from "../client";
import { Transaction } from "./transaction.hook";
import { toast } from "sonner";
import { User } from "./user.hook";
type Business = {
  name: string;
};
export type SubmissionData = {
  authorId: string;
  business: Business | null;
  author: User;
  comments: string;
  createdAt: string;
  documents: string[];
  id: number;
  isShortlisted: boolean;
  isFlagged: boolean;
  laborCost: string;
  materialCost: string;
  miscellaneousExpenses: string;
  timeline: number;
  transaction: Transaction;
  transactionId: number;
  status: string;
};
export type AllSubmissions = {
  limit: number;
  page: number;
  total: number;
  results: SubmissionData[];
};
type MakeSubmission = {
  materialCost: number;
  laborCost: number;
  miscellaneousExpenses: number;
  timeline: number;
  documents: File[] | string[] | null | undefined;
  comments?: string;
};
const useGetSubmissions = (params: { page: number; limit: number }) => {
  return useQuery<AllSubmissions>({
    queryKey: ["submission"],
    queryFn: () => {
      return apiRequest<AllSubmissions>({
        url: "submissions",
        method: "GET",
        params,
      });
    },
  });
};

const useGetSingleSubmission = (id: string) => {
  return useQuery<SubmissionData>({
    queryKey: ["submission", id],
    queryFn: () => {
      return apiRequest<SubmissionData>({
        url: `/submissions/${id}`,
        method: "GET",
      });
    },
  });
};
const useGetTransactionSubmission = (
  transactionId: string,
  params: { page: number; limit: number },
  enabled = true,
) => {
  return useQuery<AllSubmissions>({
    queryKey: ["submission", "transactions", transactionId, params],
    queryFn: () => {
      return apiRequest<AllSubmissions>({
        url: `/transactions/${transactionId}/submissions`,
        method: "GET",
        params,
      });
    },
    enabled,
  });
};
const useMakeSubmission = () => {
  return useMutation({
    mutationFn: ({
      transactionId,
      data,
    }: {
      transactionId: number;
      data: MakeSubmission;
    }): Promise<MakeSubmission> => {
      return apiRequest<MakeSubmission>({
        url: `submissions/${transactionId}`,
        method: "POST",
        data,
      });
    },
    onSuccess: () => {
      toast.success("Submission made successfully");
      queryClient.invalidateQueries({
        queryKey: ["submission"],
      });
      queryClient.invalidateQueries({
        queryKey: ["transactions"],
      });
    },
  });
};
const useEditSubmission = () => {
  return useMutation({
    mutationFn: ({
      transactionId,
      data,
    }: {
      transactionId: number;
      data: MakeSubmission;
    }): Promise<MakeSubmission> => {
      return apiRequest<MakeSubmission>({
        url: `submissions/${transactionId}`,
        method: "PATCH",
        data,
      });
    },
    onSuccess: () => {
      toast.success("Submission edited successfully");
      queryClient.invalidateQueries({
        queryKey: ["submission"],
      });
      queryClient.invalidateQueries({
        queryKey: ["transactions"],
      });
    },
  });
};
const useSelectSubmissionAsWinner = () => {
  const client = useQueryClient();
  return useMutation({
    mutationFn: ({
      transactionId,
      submissionId,
    }: {
      transactionId: number;
      submissionId: number;
    }): Promise<SubmissionData> => {
      return apiRequest<SubmissionData>({
        url: `transactions/${transactionId}/shortlist/${submissionId}`,
        method: "PATCH",
      });
    },
    onSuccess: () => {
      toast.success("Submission selected as winner");
      client.invalidateQueries({
        queryKey: ["submission"],
      });
      client.invalidateQueries({
        queryKey: ["transactions"],
      });
    },
  });
};

export {
  useGetSubmissions,
  useGetSingleSubmission,
  useEditSubmission,
  useGetTransactionSubmission,
  useSelectSubmissionAsWinner,
  useMakeSubmission,
};
