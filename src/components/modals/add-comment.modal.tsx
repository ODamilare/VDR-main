import { Button } from "../ui/button";
import {
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "../ui/dialog";
import { Textarea } from "../ui/textarea";

const AddCommentModal = () => {
  return (
    <DialogContent className="sm:max-w-[425px]">
      <DialogHeader>
        <DialogTitle className="text-dark-green">Add a comment</DialogTitle>
      </DialogHeader>
      <Textarea />
      <DialogFooter>
        <Button type="submit" className="bg-dark-green w-full">
          Add
        </Button>
      </DialogFooter>
    </DialogContent>
  );
};
export default AddCommentModal;
