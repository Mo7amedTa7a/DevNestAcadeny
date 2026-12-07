import { HelmetProvider } from 'react-helmet-async';
import { BrowserRouter } from 'react-router-dom';
import { ThemeProvider } from '@/app/ThemeContext';
import { ToastProvider } from '@/components/ui/Toast';
import { AuthProvider } from '@/features/auth/hooks/useAuth';

/**
 * Root providers wrapper.
 * Wraps the app with all required context providers in correct nesting order.
 */
export default function Providers({ children }) {
  return (
    <HelmetProvider>
      <ThemeProvider>
        <BrowserRouter>
          <ToastProvider>
            <AuthProvider>
              {children}
            </AuthProvider>
          </ToastProvider>
        </BrowserRouter>
      </ThemeProvider>
    </HelmetProvider>
  );
}
