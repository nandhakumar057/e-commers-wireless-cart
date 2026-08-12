import { useSelector, useDispatch } from 'react-redux';
import { loginUser, registerUser, logoutUser, clearAuthError } from '../store/slices/authSlice';

export const useAuth = () => {
  const dispatch = useDispatch();
  const { user, isAuthenticated, role, loading, error } = useSelector((state) => state.auth);

  return {
    user,
    isAuthenticated,
    isAdmin: role === 'admin',
    role,
    loading,
    error,
    login: (credentials) => dispatch(loginUser(credentials)),
    register: (details) => dispatch(registerUser(details)),
    logout: () => dispatch(logoutUser()),
    clearError: () => dispatch(clearAuthError()),
  };
};
