import { useForm } from "react-hook-form";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormMessage,
} from "../ui/form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import LoadingBtn from "../utils/loading-btn";
import {
  useGetAnnouncement,
  useMakeAnnouncement,
} from "@/api/hooks/transaction.hook";
import { useParams } from "react-router";
import { SendHorizontal } from "lucide-react";
import { Button } from "../ui/button";
import { useEffect, useState } from "react";
import { timeAgo } from ".";
import { Skeleton } from "../ui/skeleton";
import { Textarea } from "../ui/textarea";

const formSchema = z.object({
  message: z.string().min(1, "Message is required"),
});
type formValues = z.infer<typeof formSchema>;

const MakeAnnouncement = ({ isCreator }: { isCreator: boolean }) => {
  const { id } = useParams();
  const transactionId = parseInt(id as string);

  const [makeAnnouncement, setMakeAnnouncement] = useState(false);
  const { mutateAsync, isPending } = useMakeAnnouncement();
  const { data, isLoading: isLoadingAnnouncement } =
    useGetAnnouncement(transactionId);

  useEffect(() => {
    const chatContainer = document.getElementById("chat-container");
    if (chatContainer) {
      chatContainer.scrollTop = chatContainer.scrollHeight;
    }
  }, [data]);

  const form = useForm<formValues>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      message: "",
    },
  });

  const onSubmit = async (data: formValues) => {
    await mutateAsync({ id: transactionId, data });
    form.reset();
  };
  return (
    <div className="border-dark-green/10 order-first flex flex-col gap-y-3 rounded-lg border p-4 md:order-none md:mt-6">
      <div>
        <h2 className="text-dark-green text-lg font-medium">Announcements</h2>
        {isCreator ? (
          <p className="text-sm text-gray-500">
            All announcements will be made here
          </p>
        ) : (
          <p className="text-sm text-gray-500">
            You can view all announcements here
          </p>
        )}
      </div>
      {isLoadingAnnouncement ? (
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
          {data?.results.map((message) => (
            <div
              key={message.id}
              className="flex justify-between rounded-md border-b p-1 px-3"
            >
              <p>{message.message}</p>
              <p className="text-xs text-gray-400">
                {timeAgo(message.createdAt)}
              </p>
            </div>
          ))}
        </div>
      )}
      {isCreator ? (
        makeAnnouncement ? (
          <Form {...form}>
            <form
              onSubmit={form.handleSubmit(onSubmit)}
              className="mt-auto flex items-end justify-between gap-2"
            >
              <FormField
                control={form.control}
                name="message"
                render={({ field }) => (
                  <FormItem className="basis-11/12">
                    <FormControl>
                      <Textarea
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
        ) : (
          <Button
            onClick={() => setMakeAnnouncement(true)}
            className="bg-dark-green mx-auto mt-auto w-fit hover:bg-green-800"
          >
            Make Announcement
          </Button>
        )
      ) : null}
    </div>
  );
};

export default MakeAnnouncement;
