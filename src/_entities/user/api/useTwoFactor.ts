import { useAxios } from '_app';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { Me } from '../model';

// Two-factor login (authenticator app). Errors are shown inline by the
// calling form.

export type LoginResult = Me | { mfa_required: true };

export const isMfaRequired = (r: LoginResult): r is { mfa_required: true } =>
  'mfa_required' in r;

// Second login step: exchanges the pending `mfa` cookie + code for a session.
export const useLogin2fa = ({
  onSuccess,
  onError,
}: { onSuccess?: () => void; onError?: (e: unknown) => void } = {}) => {
  const { axios } = useAxios();
  const queryClient = useQueryClient();
  const mutation = useMutation({
    mutationFn: (dto: { code: string }): Promise<Me> =>
      axios.post('/login/2fa', dto),
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ['me'] });
      onSuccess?.();
    },
    onError,
  });
  return { login2fa: mutation.mutate, isPending: mutation.isPending };
};

export const useSetup2fa = ({
  onError,
}: { onError?: (e: unknown) => void } = {}) => {
  const { axios } = useAxios();
  const mutation = useMutation({
    mutationFn: (): Promise<{ secret: string; otpauth_url: string }> =>
      axios.post('/me/2fa/setup'),
    onError,
  });
  return {
    setup2fa: mutation.mutate,
    setup: mutation.data,
    reset: mutation.reset,
    isPending: mutation.isPending,
  };
};

export const useToggle2fa = (
  action: 'enable' | 'disable',
  {
    onSuccess,
    onError,
  }: {
    // `recovery_codes` come with enabling, and are never shown again.
    onSuccess?: (recoveryCodes?: string[]) => void;
    onError?: (e: unknown) => void;
  } = {}
) => {
  const { axios } = useAxios();
  const queryClient = useQueryClient();
  const mutation = useMutation({
    mutationFn: (dto: {
      code: string;
    }): Promise<{ totp_enabled: boolean; recovery_codes?: string[] }> =>
      axios.post(`/me/2fa/${action}`, dto),
    onSuccess: ({ totp_enabled, recovery_codes }) => {
      queryClient.setQueryData<Me>(['me'], (old) =>
        old ? { ...old, totp_enabled } : old
      );
      onSuccess?.(recovery_codes);
    },
    onError,
  });
  return { toggle2fa: mutation.mutate, isPending: mutation.isPending };
};

// A fresh set of recovery codes; the previous ones stop working.
export const useRegenerateRecoveryCodes = ({
  onSuccess,
  onError,
}: {
  onSuccess?: (recoveryCodes: string[]) => void;
  onError?: (e: unknown) => void;
} = {}) => {
  const { axios } = useAxios();
  const mutation = useMutation({
    mutationFn: (dto: {
      code: string;
    }): Promise<{ recovery_codes: string[] }> =>
      axios.post('/me/2fa/recovery-codes', dto),
    onSuccess: ({ recovery_codes }) => onSuccess?.(recovery_codes),
    onError,
  });
  return { regenerate: mutation.mutate, isPending: mutation.isPending };
};
