import { JSX, useState } from "react";
import { useForm, FormProvider, SubmitHandler } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { signUpSchema, signUpUserSchema } from "./sign-up.schema";
import { z } from "zod";
import { Button } from "@/components/ui/button";
// import UserTypeSelectionStep from "./user-type-selection";
import BasicInfoStep from "./basic-info";
import IdVerificationStep from "./id-verification";
import { cn } from "@/lib/utils";
import { ArrowLeftIcon, ArrowRightIcon } from "lucide-react";
import ProfessionalInfoStep from "./professional-info";
import CompanyInfoStep from "./company-info";
import OwnerVerificationStep from "./owner-verification";
import { useBusinessSignUp, useIndividualSignUp } from "@/api/hooks/auth.hook";
import LoadingBtn from "@/components/utils/loading-btn";
import {
  RegisterBusinessCredentials,
  RegisterIndividualCredentials,
} from "@/api/auth.service";
import { useSearchParams } from "react-router";
import { resolveFileArray, resolveFileUrl } from "@/components/utils";
import { toast } from "sonner";

interface Steps {
  title: string;
  component: JSX.Element;
  fields?: string[];
}

const MultiStepForm = () => {
  const [currentStep, setCurrentStep] = useState(0);
  const [isUploading, setIsUploading] = useState(false);
  const [searchParam] = useSearchParams();
  const { mutate: signUpIndividual, isPending: isIndividualPending } =
    useIndividualSignUp();
  const { mutate: signUpBusiness, isPending } = useBusinessSignUp();
  const [searchParams] = useSearchParams();
  const userType = searchParam.get("type");
  const inviteId = searchParams.get("invite");
  const email = searchParams.get("email") as string;
  const code = searchParams.get("code");
  const currentSchema =
    userType === "user" || userType === "organization-member"
      ? signUpUserSchema
      : signUpSchema;
  type currentType = z.infer<typeof currentSchema>;

  const methods = useForm<currentType>({
    resolver: zodResolver(currentSchema),
    defaultValues: {
      address: "",
      category: "",
      companyName: "",
      companyRegNo: "",
      taxNo: "",
    },
    mode: "onChange",
  });

  const steps: Steps[] = [
    {
      title: "Company Information",
      component: <CompanyInfoStep />,
      fields: ["companyName", "companyRegNo", "taxNo", "address", "category"],
    },
    {
      title: "Director/Owner Verification (Optional)",
      component: <OwnerVerificationStep />,
      fields: ["proofOfAuthority", "cac", "memart"],
    },
    {
      title: "Basic Information",
      component: <BasicInfoStep />,
      fields: [
        "info.fullName",
        "info.phone",
        "info.password",
        "info.confirmPassword",
        "info.termsAgreed",
        "info.transactionTermsAgreed",
      ],
    },
    {
      title: "Identity Verification (Optional)",
      component: <IdVerificationStep />,
      fields: ["bvn", "nationalId", "proofOfAddress"],
    },
    {
      title: "Professional Information (Optional)",
      component: <ProfessionalInfoStep />,
      fields: ["experience", "expertise", "certifications", "workHistory"],
    },
  ];

  let filteredSteps: Steps[] = [];
  if (userType === "user") {
    filteredSteps = [...steps.slice(2), steps[steps.length - 1]];
  } else if (userType === "organization") {
    filteredSteps = [...steps.slice(0, 4)];
  } else if (userType === "organization-member") {
    filteredSteps = [...steps.slice(2)];
  } else {
    filteredSteps = [steps[0]];
  }
  const totalSteps = filteredSteps.length;

  const validateCurrentStep = async () => {
    // Get the fields to validate for the current step
    const fieldsToValidate = filteredSteps[currentStep]?.fields || [];
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const isValid = await methods.trigger(fieldsToValidate as any, {
      shouldFocus: true,
    });
    return isValid;
  };

  const onNext = async () => {
    const isValid = await validateCurrentStep();

    if (isValid) {
      setCurrentStep((prev) => Math.min(prev + 1, totalSteps - 1));
    }
  };

  const onPrev = () => {
    setCurrentStep((prev) => Math.max(prev - 1, 0));
  };

  const onSubmit: SubmitHandler<z.infer<typeof currentSchema>> = async (
    data,
  ) => {
    const isValid = await validateCurrentStep();

    if (isValid) {
      if (!userType || !inviteId || !email || !code) {
        toast.error("Kindly request for an invite from the admin");
        return;
      }
      setIsUploading(true);
      const finalData: RegisterIndividualCredentials = {
        fullName: data.info.fullName,
        email,
        phone: data.info.phone,
        password: data.info.password,
        nationalId: data.nationalId,
        bvn: data.bvn,
        expertise: data.expertise,
        experience: Number(data.experience),
        invitationCode: code,
        userType: userType,
        inviteId: inviteId,
        certifications: [],
        workHistory: [],
      };
      if ("proofOfAddress" in data) {
        finalData.proofOfAddress = await resolveFileUrl(data.proofOfAddress);
      }
      if ("certifications" in data) {
        finalData.certifications = await resolveFileArray(data.certifications);
      }
      if ("workHistory" in data) {
        finalData.workHistory = await resolveFileArray(data.workHistory);
      }
      const organisationData: RegisterBusinessCredentials = {
        user: {
          ...finalData,
        },
        business: {
          name: data?.companyName,
          registrationNumber: data?.companyRegNo,
          taxNumber: data?.taxNo,
          categoryId: Number(data?.category),
          address: data.address,
          directorId: "",
        },
      };
      if ("proofOfAuthority" in data) {
        organisationData.business.proofOfAuthority = await resolveFileUrl(
          data.proofOfAuthority,
        );
      }
      if ("cac" in data) {
        organisationData.business.cac = await resolveFileUrl(data.cac);
      }
      if ("memart" in data) {
        organisationData.business.memart = await resolveFileUrl(data.memart);
      }
      setIsUploading(false);
      if (userType === "user" || userType === "organization-member") {
        signUpIndividual(finalData);
      } else if (userType === "organization") {
        signUpBusiness(organisationData);
      }
    }
  };

  return (
    <FormProvider {...methods}>
      <form
        onSubmit={methods.handleSubmit(
          onSubmit as SubmitHandler<z.infer<typeof currentSchema>>,
        )}
        className="mb-8 space-y-8"
      >
        {userType && (
          <h2 className="mt-8 text-center text-xl font-bold md:text-2xl">
            Sign Up as {userType === "user" ? "a " : "an "}{" "}
            {userType.replace("-", " ")}
          </h2>
        )}
        <>
          <StepIndicator
            steps={totalSteps - (userType ? 0 : 1)}
            currentStep={currentStep + 1}
          />
          <h2 className="text-dark-grey mt-4 text-center text-lg font-bold md:text-xl">
            {filteredSteps[currentStep].title}
          </h2>
          {/* Render current step component */}
          {filteredSteps[currentStep].component}
        </>
        {/* {currentStep === 0 && !userType ? (
          <UserTypeSelectionStep />
        ) : (
          <>
            <StepIndicator
              steps={totalSteps - (userType ? 0 : 1)}
              currentStep={currentStep + 1}
            />
            <h2 className="text-dark-grey mt-4 text-center text-lg font-bold md:text-xl">
              {filteredSteps[currentStep].title}
            </h2>
            {filteredSteps[currentStep].component}
          </>
        )} */}

        {/* Navigation Buttons */}
        <div
          className={cn(
            "flex",
            currentStep > 0 ? "justify-between" : "justify-end",
          )}
        >
          {currentStep > 0 && (
            <Button
              variant="outline"
              className="text-dark-green border-dark-green hover:text-dark-green min-w-28 border py-5"
              onClick={onPrev}
              type="button"
            >
              <ArrowLeftIcon className="mr-2" />
              Back
            </Button>
          )}
          {currentStep === 0 && !userType ? null : currentStep <
            totalSteps - 1 ? (
            // Not the last step
            <Button
              variant="outline"
              className="text-dark-green border-dark-green hover:text-dark-green min-w-28 border py-5"
              onClick={onNext}
              type="button"
            >
              Next
              <ArrowRightIcon className="ml-2" />
            </Button>
          ) : (
            // Last step
            <LoadingBtn
              variant="outline"
              className="text-dark-green border-dark-green hover:text-dark-green min-w-28 border py-5"
              type="submit"
              loading={isPending || isIndividualPending || isUploading}
            >
              Submit
            </LoadingBtn>
          )}
        </div>
      </form>
    </FormProvider>
  );
};

export default MultiStepForm;

interface StepIndicatorProps {
  steps: number;
  currentStep: number;
}

const StepIndicator: React.FC<StepIndicatorProps> = ({
  steps,
  currentStep,
}) => {
  return (
    <div className="flex w-full flex-wrap items-center justify-center gap-2 py-4 md:gap-4">
      {Array.from({ length: steps }, (_, index) => {
        const stepNumber = index + 1;
        const isCurrent = stepNumber === currentStep;

        return (
          <div key={index} className="flex items-center">
            {/* Circle */}
            <div
              className={cn(
                "flex h-6 w-6 items-center justify-center rounded-full border text-sm font-medium sm:text-base md:h-8 md:w-8",
                isCurrent
                  ? "border-green-600 font-semibold text-green-600"
                  : "border-gray-300 text-gray-500",
              )}
            >
              {stepNumber}
            </div>

            {/* Line */}
            {index !== steps - 1 && (
              <div className="mx-1 h-px w-6 bg-gray-300 sm:mx-2 sm:w-8 md:w-8" />
            )}
          </div>
        );
      })}
    </div>
  );
};
