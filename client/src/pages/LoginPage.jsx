import { useLocation, useNavigate } from 'react-router-dom';
import AuthForm from '../features/auth/AuthForm';
import { loginUser } from '../features/auth/authService';

const FIELDS = [
  { name: 'email', label: 'Email', type: 'email', autoComplete: 'email' },
  { name: 'password', label: 'Password', type: 'password', autoComplete: 'current-password' },
];

function LoginPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const redirectTo = location.state?.from?.pathname ?? '/';

  return (
    <AuthForm
      title="Login"
      fields={FIELDS}
      submit={loginUser}
      submitLabel="Login"
      onSuccess={() => navigate(redirectTo, { replace: true })}
      footer={{ text: "Don't have an account?", to: '/register', linkLabel: 'Register' }}
    />
  );
}

export default LoginPage;
