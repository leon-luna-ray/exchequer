import { ref } from 'vue';
import { defineStore } from 'pinia';
import { fetchCurrentUser, logInUser, logOutUser } from '@/lib/api';
import type { Credentials, User } from '@/types';

export const useAuthStore = defineStore('auth', () => {
  const user = ref<User | null>(null);
  let loading: Promise<void> | undefined;

  // The login token is in an httpOnly cookie that scripts can't read,
  // so the server is asked who is logged in. Only runs once per page load.
  const load = () => {
    loading ??= fetchCurrentUser()
      .then((currentUser) => {
        user.value = currentUser;
      })
      .catch((error) => console.error('Error loading user:', error));
    return loading;
  };

  const logIn = async (credentials: Credentials) => {
    user.value = await logInUser(credentials);
  };

  const logOut = async () => {
    await logOutUser();
    user.value = null;
  };

  return { user, load, logIn, logOut };
});
