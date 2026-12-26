import { Plus } from "lucide-react";
import { useState } from "react";
import {
  useCreateWishlist,
  useSetStayInList,
  useStayMembership,
} from "@/features/favorites/api";
import { Button } from "@/shared/ui/Button";
import { Modal } from "@/shared/ui/Modal";

type Props = {
  accommodationId: string;
  onClose: () => void;
};

// "Save to a wishlist": tick the lists a stay belongs to, or create a new list.
export function SaveToListDialog({ accommodationId, onClose }: Props) {
  const { data: lists, isPending } = useStayMembership(accommodationId, true);
  const createList = useCreateWishlist();
  const setStayInList = useSetStayInList();
  const [name, setName] = useState("");
  // Ticks changed in this dialog. Nothing reaches the server until "Done".
  const [draft, setDraft] = useState<Record<string, boolean>>({});

  const hasLists = (lists?.length ?? 0) > 0;
  const failed = createList.isError || setStayInList.isError;

  const isChecked = (listId: string, contains: boolean) => draft[listId] ?? contains;

  async function handleCreate() {
    const trimmed = name.trim();
    if (!trimmed) return;

    // The list is created now; the stay is added to it only on "Done".
    const created = await createList.mutateAsync(trimmed);
    setDraft((d) => ({ ...d, [created.id]: true }));
    setName("");
  }

  async function handleDone() {
    const contains = (listId: string) => lists?.find((l) => l.id === listId)?.contains ?? false;
    try {
      for (const [listId, wanted] of Object.entries(draft)) {
        const inList = contains(listId);
        if (wanted !== inList) {
          await setStayInList.mutateAsync({ listId, accommodationId, inList });
        }
      }
      onClose();
    } catch {
      // setStayInList.isError shows the message; the dialog stays open
    }
  }

  return (
    <Modal title="Save to a wishlist" onClose={onClose}>
      <div className="space-y-5 p-6">
        {!isPending && (
          <p className="text-sm text-ink-muted">
            {hasLists
              ? "Tick the wishlists this stay belongs to, or create a new one."
              : "Name your first wishlist. You can make as many as you like, for example one per trip."}
          </p>
        )}

        {hasLists && (
          <ul className="divide-y divide-line rounded-control border border-line">
            {lists!.map((list) => (
              <li key={list.id}>
                <label className="flex cursor-pointer items-center justify-between gap-3 px-4 py-3 text-sm">
                  <span className="truncate">{list.name}</span>
                  <input
                    type="checkbox"
                    className="size-4 cursor-pointer accent-accent"
                    checked={isChecked(list.id, list.contains)}
                    onChange={(e) => setDraft((d) => ({ ...d, [list.id]: e.target.checked }))}
                  />
                </label>
              </li>
            ))}
          </ul>
        )}

        <form
          className="flex gap-2"
          onSubmit={(e) => {
            e.preventDefault();
            void handleCreate();
          }}
        >
          <input
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="e.g. Weekend ideas"
            maxLength={60}
            className="min-w-0 flex-1 rounded-control border border-line bg-page px-3.5 py-2.5 text-ink placeholder:text-ink-muted focus:border-hover focus:outline-none"
          />
          <Button
            type="submit"
            size="md"
            disabled={!name.trim() || createList.isPending || setStayInList.isPending}
          >
            <Plus className="size-4" />
            Create
          </Button>
        </form>

        {failed && <p className="text-sm text-red-500">Something went wrong. Try again.</p>}
      </div>

      <div className="flex justify-end border-t border-line px-6 py-4">
        <Button variant="cream" onClick={handleDone} disabled={setStayInList.isPending}>
          Done
        </Button>
      </div>
    </Modal>
  );
}
