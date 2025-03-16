import { ReactNode } from 'react';
import { motion } from 'framer-motion';
import { AUTH_STYLES } from '@/app/lib/styles/auth';

interface AuthFormContainerProps {
  children: ReactNode;
  title: string;
  subtitle?: string;
  errorMessage?: string;
  successMessage?: string;
  footerContent?: ReactNode;
}

export const AuthFormContainer = ({
  children,
  title,
  subtitle,
  errorMessage,
  successMessage,
  footerContent,
}: AuthFormContainerProps) => {
  return (
    <div className={AUTH_STYLES.MAIN_CONTAINER}>
      <div className={AUTH_STYLES.FORM_CONTAINER}>
        <div className={AUTH_STYLES.CARD}>
          {/* Fond avec effet de blur */}
          <div className={AUTH_STYLES.CARD_BACKGROUND}></div>
          
          {/* Contenu */}
          <div className={AUTH_STYLES.CARD_CONTENT}>
            <motion.div
              initial={{ opacity: 0, y: -20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5 }}
              className="text-center"
            >
              <h2 className={AUTH_STYLES.TITLE}>
                {title}
              </h2>
              
              {subtitle && (
                <p className={AUTH_STYLES.SUBTITLE}>
                  {subtitle}
                </p>
              )}
              
              {errorMessage && (
                <div className={AUTH_STYLES.ERROR_MESSAGE}>
                  {errorMessage}
                </div>
              )}
              
              {successMessage && (
                <div className={AUTH_STYLES.SUCCESS_MESSAGE}>
                  {successMessage}
                </div>
              )}
            </motion.div>

            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.1 }}
              className="mt-8"
            >
              {children}
            </motion.div>

            {footerContent && (
              <div className={AUTH_STYLES.FOOTER_CONTAINER}>
                {footerContent}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default AuthFormContainer; 