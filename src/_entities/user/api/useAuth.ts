import { useAxios } from '_app';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useTranslation } from 'react-i18next';
import { errorMessage, toast } from '_shared';
import { Me } from '../model';
import { isMfaRequired, LoginResult } from './useTwoFactor';

// Auth mutations. Errors are surfaced by the calling form (inline), so no
// toast here.

// With 2FA on, /login answers { mfa_required } and onMfaRequired runs instead
// of onSuccess (the code step follows).
export const useLogin = ({
  onSuccess,
  onMfaRequired,
  onError,
}: {
  onSuccess?: () => void;
  onMfaRequired?: () => void;
  onError?: (e: unknown) => void;
} = {}) => {
  const { axios } = useAxios();
  const queryClient = useQueryClient();
  const mutation = useMutation({
    mutationFn: (dto: {
      email: string;
      password: string;
    }): Promise<LoginResult> => axios.post('/login', dto),
    onSuccess: async (result) => {
      if (isMfaRequired(result)) return onMfaRequired?.();
      await queryClient.invalidateQueries({ queryKey: ['me'] });
      onSuccess?.();
    },
    onError,
  });
  return { login: mutation.mutate, isPending: mutation.isPending };
};

export interface RegisterInput {
  first_name: string;
  last_name: string;
  email: string;
  password: string;
  accept_terms: boolean;
  language: 'hr' | 'en';
}

export const useRegister = ({
  onSuccess,
  onError,
}: { onSuccess?: () => void; onError?: (e: unknown) => void } = {}) => {
  const { axios } = useAxios();
  const queryClient = useQueryClient();
  const mutation = useMutation({
    mutationFn: (dto: RegisterInput): Promise<Me> => axios.post('/signup', dto),
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ['me'] });
      onSuccess?.();
    },
    onError,
  });
  return { register: mutation.mutate, isPending: mutation.isPending };
};

export const useForgotPassword = ({
  onSuccess,
  onError,
}: { onSuccess?: () => void; onError?: (e: unknown) => void } = {}) => {
  const { axios } = useAxios();
  const mutation = useMutation({
    mutationFn: (dto: { email: string }) => axios.post('/forgot-password', dto),
    onSuccess,
    onError,
  });
  return { forgotPassword: mutation.mutate, isPending: mutation.isPending };
};

// Validates a reset link on page load (before the user types a password).
// Errors: INVALID_RESET_LINK (unknown/used) or RESET_LINK_EXPIRED.
export const useCheckResetToken = (token: string | null) => {
  const { axios } = useAxios();
  const checkResetToken = useQuery({
    queryKey: ['reset-token', token],
    queryFn: async (): Promise<{ valid: true; email: string }> =>
      axios.get(
        `/reset-password/check?token=${encodeURIComponent(token ?? '')}`
      ),
    enabled: !!token,
    retry: false,
    staleTime: Infinity,
  });
  return { checkResetToken };
};

export const useResetPassword = ({
  onSuccess,
  onError,
}: { onSuccess?: () => void; onError?: (e: unknown) => void } = {}) => {
  const { axios } = useAxios();
  const queryClient = useQueryClient();
  const mutation = useMutation({
    mutationFn: (dto: { token: string; password: string }) =>
      axios.post('/reset-password', dto),
    onSuccess: () => {
      // The reset ends every session, possibly the one in this browser.
      queryClient.invalidateQueries({ queryKey: ['me'] });
      onSuccess?.();
    },
    onError,
  });
  return { resetPassword: mutation.mutate, isPending: mutation.isPending };
};

export const useChangePassword = ({
  onSuccess,
  onError,
}: { onSuccess?: () => void; onError?: (e: unknown) => void } = {}) => {
  const { axios } = useAxios();
  const mutation = useMutation({
    mutationFn: (dto: { currentPassword: string; newPassword: string }) =>
      axios.post('/change-password', dto),
    onSuccess,
    onError,
  });
  return { changePassword: mutation.mutate, isPending: mutation.isPending };
};

export const useLogout = () => {
  const { axios } = useAxios();
  const { t } = useTranslation();
  const queryClient = useQueryClient();
  const mutation = useMutation({
    mutationFn: () => axios.post('/logout'),
    // Only on success: after a failed request the session cookie is still
    // there, and showing a logged-out page would be a lie.
    onError: (e) => toast.error(errorMessage(e, t)),
    onSuccess: () => {
      queryClient.setQueryData(['me'], null);
      queryClient.removeQueries({ predicate: (q) => q.queryKey[0] !== 'me' });
      window.location.href = '/';
    },
  });
  return { logout: mutation.mutate, isPending: mutation.isPending };
};
