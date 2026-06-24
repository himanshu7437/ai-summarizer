import { create } from 'zustand'
import { persist } from 'zustand/middleware'

const useAuthStore = create(
  persist(
    (set) => ({
      user: null,
      loading: true,  // true until App.jsx clears it
      isDemo: false,

      setUser: (user) => set({ user, loading: false }),
      setLoading: (loading) => set({ loading }),
      setDemo: () => set({
        user: {
          uid: 'demo-user',
          email: 'student@demo.com',
          displayName: 'Demo Student',
          photoURL: null,
        },
        loading: false,
        isDemo: true,
      }),
      logout: () => set({ user: null, loading: false, isDemo: false }),
    }),
    {
      name: 'auth-store',
      // Only persist user + isDemo — never persist loading state
      partialize: (state) => ({ user: state.user, isDemo: state.isDemo }),
      // After rehydration from localStorage, clear loading
      onRehydrateStorage: () => (state) => {
        if (state) state.loading = false
      },
    }
  )
)

export default useAuthStore
