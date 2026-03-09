import { useState } from "react";
import { UseFormReturn } from "react-hook-form";
import { Dialog, DialogFooter } from "../ui/dialog";
import { Button } from "../ui/button";
import ConfirmModal from "../modals/confirm.modal";
import LoadingBtn from "./loading-btn";

interface ValidatedSubmitButtonProps {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  form: UseFormReturn<any>;
  triggerText: string;
  modalTitle: string;
  modalDescription: string;
  onCancel?: () => void;
  onConfirm: () => void;
  className?: string;
}

const ValidatedSubmitButton = ({
  form,
  triggerText,
  modalTitle,
  modalDescription,
  onCancel,
  onConfirm,
  className,
}: ValidatedSubmitButtonProps) => {
  const [openConfirmModal, setOpenConfirmModal] = useState(false);

  const handleButtonClick = async () => {
    // Trigger validation for all fields
    const isValid = await form.trigger();

    // Only open the confirmation modal if the form is valid
    if (isValid) {
      setOpenConfirmModal(true);
    }
  };

  const handleCancel = () => {
    setOpenConfirmModal(false);
    if (onCancel) onCancel();
  };

  const handleConfirm = () => {
    setOpenConfirmModal(false);
    onConfirm();
  };

  return (
    <Dialog open={openConfirmModal} onOpenChange={setOpenConfirmModal}>
      <Button type="button" className={className} onClick={handleButtonClick}>
        {triggerText}
      </Button>

      <ConfirmModal title={modalTitle} description={modalDescription}>
        <DialogFooter className="mt-12 grid grid-cols-2 items-center gap-4">
          <Button
            onClick={handleCancel}
            variant="outline"
            className="text-dark-green py-5 border-dark-green font-semibold"
          >
            No
          </Button>
          <LoadingBtn
            onClick={handleConfirm}
            loading={form.formState.isSubmitting}
            className="bg-green-700 py-5 font-semibold text-white hover:bg-green-800"
          >
            Yes, Submit
          </LoadingBtn>
          {/* <Button>Yes, Submit</Button> */}
        </DialogFooter>
      </ConfirmModal>
    </Dialog>
  );
};

export default ValidatedSubmitButton;
