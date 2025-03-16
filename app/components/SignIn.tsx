'use client';

import { signIn } from 'next-auth/react';
import Image from 'next/image';
import { useState } from 'react';
import Button from '@/app/components/ui/Button';
import { useRouter, useSearchParams } from 'next/navigation';
import { motion } from 'framer-motion';
import Link from 'next/link';
import { loginSchema } from '@/app/lib/validation/auth';
import { toast } from 'sonner';
import AuthFormContainer from './ui/AuthFormContainer';
import FormField from './ui/FormField';
import { 
  AUTH_ERRORS, 
  AUTH_ROUTES, 
  AUTH_BUTTON_TEXT, 
  AUTH_TITLES, 
  AUTH_LINKS,
  AUTH_PLACEHOLDERS,
  AUTH_LABELS
} from '@/app/lib/constants/auth';
import { AUTH_STYLES } from '@/app/lib/styles/auth';

export const SignIn = () => {
  const [isLoading, setIsLoading] = useState(false);
  const [appleLoading, setAppleLoading] = useState(false);
  const [formLoading, setFormLoading] = useState(false);
  const searchParams = useSearchParams();
  const router = useRouter();
  const callbackUrl = searchParams.get('callbackUrl') || '/';
  const error = searchParams.get('error');
  const [formData, setFormData] = useState({
    email: '',
    password: '',
  });
  const [formErrors, setFormErrors] = useState<{ email?: string; password?: string }>({});

  const handleGoogleSignIn = async () => {
    setIsLoading(true);
    try {
      await signIn('google', {
        callbackUrl,
        redirect: true,
      });
    } catch (error) {
      console.error('Erreur de connexion Google:', error);
      toast.error(AUTH_ERRORS.GENERAL_ERROR);
    } finally {
      setIsLoading(false);
    }
  };

  const handleAppleSignIn = async () => {
    setAppleLoading(true);
    await signIn('apple', { callbackUrl: callbackUrl });
    setAppleLoading(false);
  };

  const handleSignIn = async (provider: string) => {
    try {
      await signIn(provider, {
        callbackUrl: callbackUrl,
        redirect: true,
      });
    } catch (error) {
      console.error('Erreur de connexion:', error);
    }
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    
    // Réinitialiser l'erreur lorsque l'utilisateur modifie le champ
    if (formErrors[name as keyof typeof formErrors]) {
      setFormErrors((prev) => ({ ...prev, [name]: undefined }));
    }
  };

  const handleEmailSignIn = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormLoading(true);
    
    try {
      // Valider le formulaire
      const validationResult = loginSchema.safeParse(formData);
      
      if (!validationResult.success) {
        const errors = validationResult.error.format();
        setFormErrors({
          email: errors.email?._errors[0],
          password: errors.password?._errors[0],
        });
        setFormLoading(false);
        return;
      }
      
      // Appeler NextAuth pour la connexion
      const result = await signIn('credentials', {
        redirect: false,
        email: formData.email,
        password: formData.password,
      });

      if (result?.error) {
        if (result.error === AUTH_ERRORS.EMAIL_NOT_VERIFIED) {
          toast.error(AUTH_ERRORS.EMAIL_NOT_VERIFIED);
          router.push(AUTH_ROUTES.VERIFY_REQUEST);
        } else {
          toast.error(AUTH_ERRORS.INVALID_CREDENTIALS);
        }
      } else {
        router.push(callbackUrl);
      }
    } catch (err) {
      console.error('Erreur lors de la connexion:', err);
      toast.error(AUTH_ERRORS.GENERAL_ERROR);
    } finally {
      setFormLoading(false);
    }
  };

  const errorMessage = error && error !== 'email_not_verified' 
    ? AUTH_ERRORS.GENERAL_ERROR
    : error === 'email_not_verified'
    ? AUTH_ERRORS.EMAIL_NOT_VERIFIED
    : '';

  const footerContent = (
    <>
      <span className="text-sm text-gray-600">{AUTH_LINKS.DONT_HAVE_ACCOUNT}</span>
      <Link href={AUTH_ROUTES.REGISTER} className={AUTH_STYLES.LINK_TEXT}>
        {AUTH_LINKS.REGISTER}
      </Link>
    </>
  );

  return (
    <AuthFormContainer 
      title={AUTH_TITLES.SIGN_IN}
      errorMessage={errorMessage}
      footerContent={footerContent}
    >
      <form onSubmit={handleEmailSignIn} className="space-y-4">
        <FormField
          id="email"
          name="email"
          type="email"
          value={formData.email}
          onChange={handleInputChange}
          label={AUTH_LABELS.EMAIL}
          placeholder={AUTH_PLACEHOLDERS.EMAIL}
          error={formErrors.email}
          autoComplete="email"
        />
        
        <div>
          <div className="flex justify-between">
            <label htmlFor="password" className={AUTH_STYLES.LABEL}>
              {AUTH_LABELS.PASSWORD}
            </label>
            <Link href={AUTH_ROUTES.FORGOT_PASSWORD} className={AUTH_STYLES.LINK_TEXT}>
              {AUTH_LINKS.FORGOT_PASSWORD}
            </Link>
          </div>
          <input
            id="password"
            name="password"
            type="password"
            value={formData.password}
            onChange={handleInputChange}
            className={formErrors.password ? AUTH_STYLES.INPUT_ERROR : AUTH_STYLES.INPUT}
            autoComplete="current-password"
          />
          {formErrors.password && (
            <p className={AUTH_STYLES.ERROR_TEXT}>{formErrors.password}</p>
          )}
        </div>
        
        <Button
          type="submit"
          isLoading={formLoading}
          className={AUTH_STYLES.BUTTON}
        >
          {AUTH_BUTTON_TEXT.SIGN_IN}
        </Button>
      </form>

      <div className={AUTH_STYLES.DIVIDER_CONTAINER}>
        <div className={AUTH_STYLES.DIVIDER_LINE}>
          <div className="w-full border-t border-gray-300"></div>
        </div>
        <div className={AUTH_STYLES.DIVIDER_TEXT}>
          <span className={AUTH_STYLES.DIVIDER_TEXT_CONTENT}>Ou continuer avec</span>
        </div>
      </div>

      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.2 }}
        className={AUTH_STYLES.SOCIAL_BUTTONS_CONTAINER}
      >
        <Button
          onClick={handleGoogleSignIn}
          isLoading={isLoading}
          variant="black"
          className={AUTH_STYLES.BUTTON}
        >
          {!isLoading && (
            <Image
              src="/logo/google.webp"
              alt="Google"
              width={20}
              height={20}
              className="mr-2"
            />
          )}
          {AUTH_BUTTON_TEXT.CONTINUE_WITH_GOOGLE}
        </Button>

        <div className="relative">
          <Button
            disabled
            variant="secondary"
            className={`${AUTH_STYLES.BUTTON} opacity-50`}
          >
            <Image
              src="/logo/apple.svg"
              alt="Apple"
              width={20}
              height={20}
              className="mr-2"
            />
            {AUTH_BUTTON_TEXT.CONTINUE_WITH_APPLE}
          </Button>
          <span className="absolute inset-0 flex items-center justify-center text-sm text-white font-medium bg-black/60 rounded-md">
            Bientôt disponible
          </span>
        </div>
      </motion.div>
    </AuthFormContainer>
  );
}