import { store, useAppDispatch, useAppSelector } from "./index";
import {
  setUser as setUserAction,
  updateUser as updateUserAction,
  setNotifications as setNotificationsAction,
  logout as logoutAction,
  User,
} from "./slices/authSlice";

export type { User };

export function useAuthStore(): {
  user: User | null;
  notifications: any[] | null;
  isAuthenticated: boolean;
  authChecked: boolean;
  setUser: (user: User) => void;
  updateUser: (data: Partial<User>) => void;
  setNotifications: (notifications: any[]) => void;
  logout: () => void;
};
export function useAuthStore<T>(selector?: (state: any) => T): T;
export function useAuthStore<T>(selector?: (state: any) => T): any {
  const dispatch = useAppDispatch();
  const authState = useAppSelector((state) => state.auth);

  const methods = {
    ...authState,
    setUser: (user: User) => dispatch(setUserAction(user)),
    updateUser: (data: Partial<User>) => dispatch(updateUserAction(data)),
    setNotifications: (notifications: any[]) =>
      dispatch(setNotificationsAction(notifications)),
    logout: () => dispatch(logoutAction()),
  };

  if (selector) {
    return selector(methods);
  }

  return methods;
}

useAuthStore.getState = () => {
  const authState = store.getState().auth;
  return {
    ...authState,
    setUser: (user: User) => store.dispatch(setUserAction(user)),
    updateUser: (data: Partial<User>) => store.dispatch(updateUserAction(data)),
    setNotifications: (notifications: any[]) =>
      store.dispatch(setNotificationsAction(notifications)),
    logout: () => store.dispatch(logoutAction()),
  };
};
