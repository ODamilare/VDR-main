import { useForm } from "react-hook-form";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormMessage,
} from "../ui/form";
import { Input } from "../ui/input";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import LoadingBtn from "../utils/loading-btn";
import { useGetMessages, useSendMessage } from "@/api/hooks/transaction.hook";
import { useParams } from "react-router";
import { SendHorizontal } from "lucide-react";
import { Skeleton } from "../ui/skeleton";
import { timeAgo } from ".";
import { useAuth } from "@/api/auth.context";
import { useEffect } from "react";

const formSchema = z.object({
  message: z.string().min(1, "Message is required"),
});
type formValues = z.infer<typeof formSchema>;

const Chat = ({ recipientId }: { recipientId: string }) => {
  const { user } = useAuth();
  const { submissionId, transactionId } = useParams();
  const id = parseInt(submissionId as string);
  const transactionID = parseInt(transactionId as string);
  const { data, isLoading: isLoadingMessage } = useGetMessages(id);
  const { mutateAsync, isPending } = useSendMessage();

  const messages = data?.messages.results.reverse();
  const chats = messages ? [...messages].reverse() : [];

  const form = useForm<formValues>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      message: "",
    },
  });

  const onSubmit = async (data: formValues) => {
    await mutateAsync({
      id: transactionID,
      data: { message: data.message, recipientId },
    });
    form.reset();
  };

  useEffect(() => {
    const chatContainer = document.getElementById("chat-container");
    if (chatContainer) {
      chatContainer.scrollTop = chatContainer.scrollHeight;
    }
  }, [data]);

  return (
    <div className="border-dark-green/10 flex flex-col gap-y-3 rounded-lg border p-4 md:h-full">
      <div>
        <h2 className="text-dark-green mb-1 text-lg font-medium">Messaging</h2>
        <p className="text-sm text-gray-500">
          All conversations will be made here
        </p>
      </div>
      {isLoadingMessage ? (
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
        <div
          id="chat-container"
          className="scrollbar-hide max-h-[35rem] space-y-2 overflow-y-scroll"
        >
          {chats?.map((message) => (
            <div
              key={message.id}
              className="flex text-sm justify-between rounded-md border-b p-1 px-3"
            >
              <p className="text-wrap max-w-[40ch] md:max-w-[24ch]">{message.content}</p>
              {message.senderId === user?.id ? (
                <p className="text-xs text-gray-400">
                  <span className="font-medium text-gray-700">You </span>(
                  {timeAgo(message.createdAt)})
                </p>
              ) : (
                <p className="text-xs text-gray-400">
                  {timeAgo(message.createdAt)}
                </p>
              )}
            </div>
          ))}
        </div>
      )}

      <Form {...form}>
        <form
          onSubmit={form.handleSubmit(onSubmit)}
          className="mt-auto flex items-center justify-between gap-2"
        >
          <FormField
            control={form.control}
            name="message"
            render={({ field }) => (
              <FormItem className="basis-10/12">
                <FormControl>
                  <Input
                    placeholder="Message"
                    className="bg-gray-50 py-5"
                    {...field}
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          <LoadingBtn
            loading={isPending}
            title="Send"
            aria-label="Send"
            type="submit"
            className="w-12 bg-green-700 py-5 font-semibold text-white hover:bg-green-800"
          >
            <SendHorizontal />
          </LoadingBtn>
        </form>
      </Form>
    </div>
  );
};

export default Chat;
