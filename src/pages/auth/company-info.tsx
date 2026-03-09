import { useGetCategories } from "@/api/hooks/organisation.hook";
import {
  FormControl,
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
import { Textarea } from "@/components/ui/textarea";
import { useFormContext } from "react-hook-form";

const CompanyInfoStep = () => {
  const { control, setValue } = useFormContext();
  const { data } = useGetCategories();

  const handleCategory = (value: string) => {
    setValue("category", value, { shouldValidate: true });
  };
  return (
    <div className="grid grid-cols-1 gap-4 md:grid-cols-2 md:gap-8">
      <FormField
        control={control}
        name="companyName"
        render={({ field }) => (
          <FormItem className="md:col-span-2">
            <FormLabel>Company Name</FormLabel>
            <FormControl>
              <Input
                placeholder="Company Name"
                className="bg-gray-50 py-5"
                {...field}
              />
            </FormControl>
            <FormMessage />
          </FormItem>
        )}
      />
      <FormField
        control={control}
        name="companyRegNo"
        render={({ field }) => (
          <FormItem>
            <FormLabel>Company Registration Number</FormLabel>
            <FormControl>
              <Input
                placeholder="Company Reg No"
                className="bg-gray-50 py-5"
                {...field}
              />
            </FormControl>
            <FormMessage />
          </FormItem>
        )}
      />
      <FormField
        control={control}
        name="taxNo"
        render={({ field }) => (
          <FormItem>
            <FormLabel>Tax Identification Number</FormLabel>
            <FormControl>
              <Input
                placeholder="Tax Identification No"
                className="bg-gray-50 py-5"
                {...field}
              />
            </FormControl>
            <FormMessage />
          </FormItem>
        )}
      />

      <FormField
        control={control}
        name="category"
        render={({ field }) => {
          return (
            <FormItem className="md:col-span-2">
              <FormLabel>Company's category</FormLabel>
              <Select onValueChange={handleCategory} defaultValue={field.value}>
                <FormControl>
                  <SelectTrigger className="w-full bg-gray-50 py-5">
                    <SelectValue placeholder="Select a representative category" />
                  </SelectTrigger>
                </FormControl>
                <SelectContent>
                  {data?.results.map((category) => (
                    <SelectItem key={category.id} value={String(category.id)}>
                      {category.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <FormMessage />
            </FormItem>
          );
        }}
      />
      <FormField
        control={control}
        name="address"
        render={({ field }) => (
          <FormItem className="md:col-span-2">
            <FormLabel>Company Address</FormLabel>
            <FormControl>
              <Textarea
                placeholder="Company Address"
                className="h-24 bg-gray-50"
                {...field}
              />
            </FormControl>
            <FormMessage />
          </FormItem>
        )}
      />
    </div>
  );
};

export default CompanyInfoStep;
