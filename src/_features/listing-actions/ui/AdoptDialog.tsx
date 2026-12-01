import * as React from 'react';
import { useTranslation } from 'react-i18next';
import { PartyPopper } from 'lucide-react';
import {
  Button,
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  FormField,
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
  Textarea,
} from '_shared';
import {
  doneKind,
  Listing,
  useAdopterCandidates,
  useMarkAsAdopted,
  useUpdateStory,
} from '_entities/listing';
import { publicName } from '_entities/user';

const NOBODY = 'none';

// Mark adopted/reunited/placed (or, if already done, edit the story). For
// adoptions the owner may say who adopted, out of the people who messaged
// about the pet: two weeks later they're asked for an update (in-app only).
export const AdoptDialog = ({
  listing,
  open,
  onOpenChange,
}: {
  listing: Listing;
  open: boolean;
  onOpenChange: (o: boolean) => void;
}) => {
  const { t } = useTranslation();
  const [story, setStory] = React.useState(listing.adoption_story ?? '');
  const close = () => onOpenChange(false);
  const { markAsAdopted, isPending: adopting } = useMarkAsAdopted({
    onSuccess: close,
  });
  const { updateStory, isPending: saving } = useUpdateStory({
    onSuccess: close,
  });
  const kind = doneKind(listing.listing_type);
  const editing = listing.is_adopted;
  const pickAdopter = open && !editing && listing.listing_type === 'adoption';
  const { candidates } = useAdopterCandidates(listing.id, pickAdopter);
  const [adopterId, setAdopterId] = React.useState(NOBODY);

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle className='flex items-center gap-2'>
            <PartyPopper className='h-5 w-5 text-terracotta-500' />
            {editing ? t('adopt.editStory') : t(`adopt.title.${kind}`)}
          </DialogTitle>
          <DialogDescription>
            {t(`adopt.description.${kind}`)}
          </DialogDescription>
        </DialogHeader>
        {pickAdopter && candidates.length > 0 && (
          <FormField
            label={t('adopt.adopter')}
            optional={t('common.optional')}
            hint={t('adopt.adopterHint')}
          >
            {(ctl) => (
              <Select value={adopterId} onValueChange={setAdopterId}>
                <SelectTrigger {...ctl}>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value={NOBODY}>
                    {t('adopt.adopterNone')}
                  </SelectItem>
                  {candidates.map((u) => (
                    <SelectItem key={u.id} value={u.id}>
                      {publicName(u)}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            )}
          </FormField>
        )}
        <FormField
          label={t('adopt.story')}
          optional={t('common.optional')}
          hint={t('adopt.storyHint')}
        >
          <Textarea
            value={story}
            onChange={(e) => setStory(e.target.value)}
            rows={5}
            maxLength={2000}
            placeholder={t('adopt.storyPlaceholder')}
          />
        </FormField>
        <DialogFooter>
          <Button variant='outline' onClick={close}>
            {t('common.cancel')}
          </Button>
          <Button
            loading={adopting || saving}
            onClick={() =>
              editing
                ? updateStory({ id: listing.id, adoption_story: story })
                : markAsAdopted({
                    id: listing.id,
                    adoption_story: story,
                    adopter_id: adopterId === NOBODY ? undefined : adopterId,
                  })
            }
          >
            {editing ? t('common.save') : t(`adopt.confirm.${kind}`)}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};
