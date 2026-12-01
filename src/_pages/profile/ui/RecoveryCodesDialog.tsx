import * as React from 'react';
import { useTranslation } from 'react-i18next';
import { Copy, Download } from 'lucide-react';
import {
  AlertDialog,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  Button,
  Checkbox,
  Label,
  toast,
} from '_shared';

// The server shows recovery codes exactly once, so this stays open until the
// user confirms they've saved them (no Escape or outside click).
export const RecoveryCodesDialog = ({
  codes,
  onClose,
}: {
  codes: string[] | null;
  onClose: () => void;
}) => {
  const { t } = useTranslation();
  const [saved, setSaved] = React.useState(false);

  React.useEffect(() => {
    setSaved(false);
    if (!codes) return;
    // Reloading or closing the tab would lose them too.
    const warn = (e: BeforeUnloadEvent) => {
      e.preventDefault();
      e.returnValue = '';
    };
    window.addEventListener('beforeunload', warn);
    return () => {
      window.removeEventListener('beforeunload', warn);
    };
  }, [codes]);

  const text = (codes ?? []).join('\n');
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(text);
      toast.success(t('settings.recoveryCopied'));
    } catch {
      toast.error(t('settings.recoveryCopyFailed'));
    }
  };
  const download = () => {
    const url = URL.createObjectURL(
      new Blob([`Udomi me - ${t('settings.recoveryCodes')}\n\n${text}\n`], {
        type: 'text/plain',
      })
    );
    const a = document.createElement('a');
    a.href = url;
    a.download = 'udomi-me-recovery-codes.txt';
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <AlertDialog open={!!codes}>
      <AlertDialogContent
        className='max-h-[calc(100dvh-2rem)] overflow-y-auto'
        onEscapeKeyDown={(e) => e.preventDefault()}
      >
        <AlertDialogHeader>
          <AlertDialogTitle>{t('settings.recoveryTitle')}</AlertDialogTitle>
          <AlertDialogDescription>
            {t('settings.recoveryText')}
          </AlertDialogDescription>
        </AlertDialogHeader>
        <ul
          className='grid grid-cols-1 gap-1.5 rounded-lg bg-muted p-3 text-center font-mono text-sm sm:grid-cols-2'
          translate='no'
        >
          {codes?.map((c) => (
            <li key={c}>{c}</li>
          ))}
        </ul>
        <div className='flex flex-wrap gap-2'>
          <Button type='button' variant='outline' size='sm' onClick={copy}>
            <Copy /> {t('settings.recoveryCopy')}
          </Button>
          <Button type='button' variant='outline' size='sm' onClick={download}>
            <Download /> {t('settings.recoveryDownload')}
          </Button>
        </div>
        <div className='flex items-start gap-2.5'>
          <Checkbox
            id='recovery-saved'
            checked={saved}
            onCheckedChange={(v) => setSaved(v === true)}
            className='mt-0.5'
          />
          <Label htmlFor='recovery-saved' className='font-normal'>
            {t('settings.recoverySaved')}
          </Label>
        </div>
        <AlertDialogFooter>
          <Button disabled={!saved} onClick={onClose}>
            {t('common.done')}
          </Button>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
};
