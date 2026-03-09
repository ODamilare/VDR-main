import {
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "../ui/dialog";

interface ConfirmModalProps {
  title: string;
  description?: string;
  children?: React.ReactNode;
}

const ConfirmModal = ({ title, description, children }: ConfirmModalProps) => {
  return (
    <DialogContent className="sm:max-w-lg md:max-w-md">
      <DialogHeader>
        <DialogTitle className="text-dark-green">{title}</DialogTitle>
        {description && (
          <DialogDescription className="text-sm">
            {description}
          </DialogDescription>
        )}
      </DialogHeader>
      {children}
    </DialogContent>
  );
};
export default ConfirmModal;
