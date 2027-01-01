import { useNavigate } from 'react-router-dom';
import AuthForm from '../features/auth/AuthForm';
import { registerUser } from '../features/auth/authService';

const FIELDS = [
  { name: 'name', label: 'Name', autoComplete: 'name' },
  { name: 'email', label: 'Email', type: 'email', autoComplete: 'email' },
  {
    name: 'password',
    label: 'Password (min 8 characters, a letter and a number)',
    type: 'password',
    autoComplete: 'new-password',
  },
];

function RegisterPage() {
  const navigate = useNavigate();
  return (
    <AuthForm
      title="Create an account"
      fields={FIELDS}
      submit={registerUser}
      submitLabel="Register"
      onSuccess={() => navigate('/', { replace: true })}
      footer={{ text: 'Already have an account?', to: '/login', linkLabel: 'Login' }}
    />
  );
}

export default RegisterPage;
