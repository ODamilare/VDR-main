import { useMutation, useQuery } from "@tanstack/react-query";
import { toast } from "sonner";
import { useLocation, useNavigate } from "react-router";
import { apiRequest, queryClient } from "../client";
import { User } from "./user.hook";
import { SubmissionData } from "./submission.hook";

export type TransactionParam = {
  page?: number;
  limit?: number;
  source?: string;
  categoryId?: number;
  authorId?: string;
  status?: string;
  isPublished?: boolean;
  isApproved?: boolean;
};
type Category = {
  name: string;
  slug: string;
  id: number;
};
type Business = {
  name: string;
  id: string;
};
export type Transaction = {
  id: number;
  name: string;
  business: Business;
  description: string;
  deadline: string;
  location: string;
  status: string;
  currency: string;
  permission: string;
  size: string;
  type: string;
  documents: string[];
  submissionDocuments: string[];
  submissionCount: number;
  invitedUsers?: User[];
  invitedBusinesses?: User[];
  isApproved: boolean;
  isClosed: boolean;
  isCompleted?: boolean;
  isPublished: boolean;
  notes: string;
  category: Category;
  categoryId: number;
  createdAt: string;
  shortlistedSubmission: File[] | null;
  authorId?: string;
  author: User;
  submissions?: SubmissionData[];
};
export type CreateTransaction = {
  name: string;
  size: number;
  type: string;
  currency: string;
  categoryId: number;
  description: string;
  location: string;
  notes?: string;
  submissionDocuments?: (string | undefined)[];
  documents?: string[] | File[] | null;
  invitedUsers?: { id: string; type: string }[];
};
export type ApproveTransaction = {
  id: number;
  transaction: CreateTransaction;
};
export type TransactionResponse = {
  limit: number;
  page: number;
  total: number;
  results: Transaction[];
};
export type CategoryResponse = {
  limit: number;
  page: number;
  total: number;
  results: CategoryData[];
};

export type CategoryData = {
  createdAt: string;
  id: number;
  image: null | string;
  name: string;
  slug: string;
  updatedAt: null | string;
};
type Message = {
  id: number;
  message: string;
  senderId: string;
  recipientId: string;
  createdAt: string;
  updatedAt: string;
};
type MessageResponse = {
  results: Message[];
};
type Chat = {
  id: number;
  content: string;
  senderId: string;
  recipientId: string;
  createdAt: string;
  updatedAt: string;
};
type ChatResponse = {
  messages: {
    results: Chat[];
  };
};
const TRANSACTION_QUERY_KEY = "transactions";

const useGetCategoriesForUsers = (params: TransactionParam = {}) => {
  return useQuery<CategoryResponse>({
    queryKey: ["category", params],
    queryFn: () => {
      return apiRequest<CategoryResponse>({
        url: "/categories",
        method: "GET",
        params,
      });
    },
  });
};

const useCreateTransaction = () => {
  const navigate = useNavigate();

  return useMutation({
    mutationFn: (
      credentials: CreateTransaction,
    ): Promise<TransactionResponse> => {
      return apiRequest<TransactionResponse>({
        url: "/transactions",
        method: "POST",
        data: credentials,
      });
    },
    onSuccess: () => {
      toast.success("Transaction created successfully");
      queryClient.invalidateQueries({ queryKey: [TRANSACTION_QUERY_KEY] });
      navigate("/user/transaction");
    },
  });
};

const useUpdateTransaction = () => {
  const navigate = useNavigate();
  const location = useLocation();
  return useMutation({
    mutationFn: ({
      id,
      data,
    }: {
      id: string;
      data: CreateTransaction;
    }): Promise<TransactionResponse> => {
      return apiRequest<TransactionResponse>({
        url: `transactions/${id}`,
        method: "PATCH",
        data,
      });
    },
    onSuccess: () => {
      toast.success("Transaction updated successfully");
      queryClient.invalidateQueries({ queryKey: [TRANSACTION_QUERY_KEY] });
      navigate(location.pathname, { replace: true });
    },
  });
};

const useReopenTransaction = () => {
  return useMutation({
    mutationFn: (id: number): Promise<TransactionResponse> => {
      return apiRequest<TransactionResponse>({
        url: `/transactions/${id}/reopen`,
        method: "PATCH",
      });
    },
    onSuccess: () => {
      toast.success("Transaction reopened successfully");
      queryClient.invalidateQueries({ queryKey: [TRANSACTION_QUERY_KEY] });
    },
  });
};
const useCompleteTransaction = () => {
  const navigate = useNavigate();
  return useMutation({
    mutationFn: ({ id }: { id: string }): Promise<TransactionResponse> => {
      return apiRequest<TransactionResponse>({
        url: `transactions/${id}/complete`,
        method: "PATCH",
      });
    },
    onSuccess: () => {
      toast.success("Transaction closed successfully");
      queryClient.invalidateQueries({ queryKey: [TRANSACTION_QUERY_KEY] });
      navigate(-1);
    },
  });
};

const useGetAllTransactions = () => {
  return useQuery<TransactionResponse>({
    queryKey: [TRANSACTION_QUERY_KEY],
    queryFn: () => {
      return apiRequest<TransactionResponse>({
        url: "/transactions/all",
        method: "GET",
      });
    },
  });
};
const useGetTransactions = (params: TransactionParam = {}) => {
  return useQuery<TransactionResponse>({
    queryKey: [TRANSACTION_QUERY_KEY, params],
    queryFn: () => {
      return apiRequest<TransactionResponse>({
        url: "/transactions",
        method: "GET",
        params,
      });
    },
  });
};

const useGetSingleTransaction = (id: number) => {
  return useQuery<Transaction>({
    queryKey: [TRANSACTION_QUERY_KEY, "adminTransaction", id],
    queryFn: () => {
      return apiRequest<Transaction>({
        url: `/transactions/${id}`,
        method: "GET",
      });
    },
  });
};
const useGetMyTransactions = (params: TransactionParam = {}) => {
  return useQuery<TransactionResponse>({
    queryKey: [TRANSACTION_QUERY_KEY, params],
    queryFn: () => {
      return apiRequest<TransactionResponse>({
        url: "transactions/me",
        method: "GET",
        params,
      });
    },
  });
};
// Messaging
const useMakeAnnouncement = () => {
  return useMutation({
    mutationFn: ({
      id,
      data,
    }: {
      id: number;
      data: { message: string };
    }): Promise<MessageResponse> => {
      return apiRequest<MessageResponse>({
        url: `announcements/${id}`,
        method: "POST",
        data,
      });
    },
    onSuccess: () => {
      // toast.success("Transaction reopened successfully");
      queryClient.invalidateQueries({
        queryKey: ["message"],
      });
    },
  });
};
const useGetAnnouncement = (id: number) => {
  return useQuery<MessageResponse>({
    queryKey: ["message"],
    queryFn: () => {
      return apiRequest<MessageResponse>({
        url: `announcements/${id}`,
        method: "GET",
      });
    },
  });
};

const useSendMessage = () => {
  return useMutation({
    mutationFn: ({
      id,
      data,
    }: {
      id: number;
      data: { message: string; recipientId: string };
    }): Promise<MessageResponse> => {
      return apiRequest<MessageResponse>({
        url: `conversations/${id}/messages`,
        method: "POST",
        data,
      });
    },
    onSuccess: () => {
      // toast.success("Transaction reopened successfully");
      queryClient.invalidateQueries({
        queryKey: ["conversation"],
      });
    },
  });
};

const useGetMessages = (id: number) => {
  return useQuery<ChatResponse>({
    queryKey: ["conversation"],
    queryFn: () => {
      return apiRequest<ChatResponse>({
        url: `conversations/submissions/${id}`,
        method: "GET",
      });
    },
  });
};

export {
  useGetAllTransactions,
  useUpdateTransaction,
  useReopenTransaction,
  useCompleteTransaction,
  useGetCategoriesForUsers,
  useGetSingleTransaction,
  useCreateTransaction,
  useGetMyTransactions,
  useGetTransactions,
  useMakeAnnouncement,
  useGetAnnouncement,
  useSendMessage,
  useGetMessages,
};
