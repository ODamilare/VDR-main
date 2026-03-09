import { z } from "zod";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "../ui/alert-dialog";
import { X } from "lucide-react";
import { Form, FormControl, FormField, FormItem, FormLabel } from "../ui/form";
import {
  useAssignPermissions,
  useGetAdminPermissions,
  useGetAllPermissions,
} from "@/api/hooks/admin.hook";
import { Checkbox } from "../ui/checkbox";
import { useEffect } from "react";
import { Skeleton } from "../ui/skeleton";
import LoadingBtn from "../utils/loading-btn";

const PermissionSchema = z.object({
  permissionIds: z
    .array(z.string())
    .refine((value) => value.some((item) => item), {
      message: "You have to select at least one item.",
    }),
});

type PermissionFormValues = z.infer<typeof PermissionSchema>;

const ManageAccessModal = ({
  id,
  onClose,
}: {
  id: string;
  onClose: () => void;
}) => {
  const { data, isLoading } = useGetAllPermissions();
  const { data: adminPermissions, isLoading: adminPermissionsLoading } =
    useGetAdminPermissions(id);
  const { mutateAsync, isPending } = useAssignPermissions();

  const form = useForm<PermissionFormValues>({
    resolver: zodResolver(PermissionSchema),
    defaultValues: {
      permissionIds: [],
    },
  });
  useEffect(() => {
    if (adminPermissions) {
      const permissionIds =
        adminPermissions.map((p) => p.permissionId.toString()) || [];
      form.setValue("permissionIds", permissionIds);
    }
  }, [adminPermissions, form]);

  const permissions = data?.map((permission) => ({
    id: permission.id.toString(),
    actionName: permission.action.name,
    resourceName: permission.resource.name,
  }));

  const submitPermissions = async (data: PermissionFormValues) => {
    await mutateAsync({
      id,
      data: {
        permissionIds: data.permissionIds.map((p) => Number(p)),
      },
    });
    onClose();
  };

  return (
    <AlertDialogContent className="max-h-svh overflow-y-scroll">
      <AlertDialogHeader>
        <div className="flex items-start justify-between">
          <div>
            <AlertDialogTitle className="text-dark-green text-lg">
              How much control do you want to assign?
            </AlertDialogTitle>
            <AlertDialogDescription>
              You can turn on/off the access control buttons below
            </AlertDialogDescription>
          </div>
          <AlertDialogCancel>
            <X />
          </AlertDialogCancel>
        </div>
      </AlertDialogHeader>
      <Form {...form}>
        <form onSubmit={form.handleSubmit(submitPermissions)}>
          {isLoading || adminPermissionsLoading ? (
            <div className="space-y-2">
              <Skeleton className="h-4 w-full" />
              <Skeleton className="h-4 w-full" />
              <Skeleton className="h-4 w-full" />
              <Skeleton className="h-4 w-full" />
              <Skeleton className="h-4 w-full" />
              <Skeleton className="h-4 w-full" />
              <Skeleton className="h-4 w-full" />
              <Skeleton className="h-4 w-full" />
              <Skeleton className="h-4 w-full" />
            </div>
          ) : (
            <FormField
              control={form.control}
              name="permissionIds"
              render={() => (
                <FormItem>
                  <div className="flex flex-wrap gap-4">
                    {permissions?.map((permission) => (
                      <FormField
                        key={permission.id}
                        control={form.control}
                        name="permissionIds"
                        render={({ field }) => (
                          <FormItem
                            key={permission.id}
                            className="flex flex-row items-start space-y-0 space-x-3 capitalize"
                          >
                            <FormControl>
                              <Checkbox
                                checked={field.value?.includes(permission.id)}
                                onCheckedChange={(checked) => {
                                  if (checked) {
                                    field.onChange([
                                      ...(field.value || []),
                                      permission.id,
                                    ]);
                                  } else {
                                    field.onChange(
                                      field.value?.filter(
                                        (value) => value !== permission.id,
                                      ) || [],
                                    );
                                  }
                                }}
                              />
                            </FormControl>
                            <FormLabel className="font-normal">
                              {permission.actionName +
                                " " +
                                permission.resourceName}
                            </FormLabel>
                          </FormItem>
                        )}
                      />
                    ))}
                  </div>
                </FormItem>
              )}
            />
          )}
          <AlertDialogFooter>
            <LoadingBtn
              loading={isPending}
              type="submit"
              className="mt-6 w-full bg-green-700 py-5 hover:bg-green-800"
            >
              Assign control
            </LoadingBtn>
          </AlertDialogFooter>
        </form>
      </Form>
    </AlertDialogContent>
  );
};

export default ManageAccessModal;
