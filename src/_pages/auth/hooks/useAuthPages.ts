import { FormEvent, useState } from 'react';
import { useForm } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
import { useTranslation } from 'react-i18next';
import { useNavigate, useSearchParams } from 'react-router-dom';
import {
  useCheckResetToken,
  useForgotPassword,
  useLogin,
  useLogin2fa,
  useRegister,
  useResetPassword,
  SECOND_FACTOR_RE,
} from '_entities/user';
import {
  forgotSchema,
  loginSchema,
  registerSchema,
  resetSchema,
} from '_features/auth';
import { errorMessage, safePath } from '_shared';

export const useLoginPage = () => {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const next = safePath(searchParams.get('next'));
  const [serverError, setServerError] = useState(
    searchParams.get('error') === 'banned' ? t('errors.ACCOUNT_BANNED') : ''
  );
  const form = useForm({ resolver: yupResolver(loginSchema(t)) });
  // Code step: after the password, or straight away when Google login
  // redirects here with ?mfa=1.
  const [mfa, setMfa] = useState(searchParams.get('mfa') === '1');
  const [code, setCode] = useState('');
  const { login, isPending } = useLogin({
    onSuccess: () => navigate(next, { replace: true }),
    onMfaRequired: () => setMfa(true),
    onError: (e) => setServerError(errorMessage(e, t)),
  });
  const { login2fa, isPending: isVerifying } = useLogin2fa({
    onSuccess: () => navigate(next, { replace: true }),
    onError: (e) => {
      setCode('');
      setServerError(errorMessage(e, t));
    },
  });
  return {
    form,
    serverError,
    isPending,
    next,
    onSubmit: form.handleSubmit((v) => {
      setServerError('');
      login(v);
    }),
    mfa: {
      active: mfa,
      code,
      // Authenticator code or recovery code, so letters and dashes stay.
      setCode,
      valid: SECOND_FACTOR_RE.test(code),
      isPending: isVerifying,
      onSubmit: (e: FormEvent) => {
        e.preventDefault();
        if (!SECOND_FACTOR_RE.test(code)) return;
        setServerError('');
        login2fa({ code: code.trim() });
      },
      // MFA_EXPIRED means the 5-minute pending step ran out: start over.
      restart: () => {
        setMfa(false);
        setCode('');
        setServerError('');
      },
    },
  };
};

export const useRegisterPage = () => {
  const { t, i18n } = useTranslation();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const [serverError, setServerError] = useState('');
  const form = useForm({
    resolver: yupResolver(registerSchema(t)),
    defaultValues: { accept_terms: false },
  });
  const next = safePath(searchParams.get('next'));
  const { register, isPending } = useRegister({
    onSuccess: () => navigate(next, { replace: true }),
    onError: (e) => setServerError(errorMessage(e, t)),
  });
  return {
    form,
    serverError,
    isPending,
    next,
    onSubmit: form.handleSubmit((v) => {
      setServerError('');
      register({
        ...v,
        accept_terms: true,
        language: i18n.language === 'en' ? 'en' : 'hr',
      });
    }),
  };
};

export const useForgotPasswordPage = () => {
  const { t } = useTranslation();
  const [sent, setSent] = useState(false);
  const [serverError, setServerError] = useState('');
  const form = useForm({ resolver: yupResolver(forgotSchema(t)) });
  const { forgotPassword, isPending } = useForgotPassword({
    onSuccess: () => setSent(true),
    onError: (e) => setServerError(errorMessage(e, t)),
  });
  return {
    form,
    sent,
    serverError,
    isPending,
    onSubmit: form.handleSubmit((v) => forgotPassword(v)),
  };
};

export const useResetPasswordPage = () => {
  const { t } = useTranslation();
  const [searchParams] = useSearchParams();
  const token = searchParams.get('token');
  const [done, setDone] = useState(false);
  const [serverError, setServerError] = useState('');
  const { checkResetToken } = useCheckResetToken(token);
  const form = useForm({ resolver: yupResolver(resetSchema(t)) });
  const { resetPassword, isPending } = useResetPassword({
    onSuccess: () => setDone(true),
    onError: (e) => setServerError(errorMessage(e, t)),
  });
  return {
    form,
    token,
    done,
    // Link state: checked before showing the form.
    checking: !!token && checkResetToken.isLoading,
    linkError: !token
      ? t('errors.INVALID_RESET_LINK')
      : checkResetToken.isError
        ? errorMessage(checkResetToken.error, t)
        : '',
    linkExpired:
      (checkResetToken.error as Error | null)?.message === 'RESET_LINK_EXPIRED',
    accountEmail: checkResetToken.data?.email ?? '',
    serverError,
    isPending,
    onSubmit: form.handleSubmit(
      (v) => token && resetPassword({ token, password: v.password })
    ),
  };
};
