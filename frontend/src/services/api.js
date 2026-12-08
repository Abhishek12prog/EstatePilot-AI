import axios from 'axios'
import { supabase } from './supabaseClient'

const api = axios.create({
  baseURL:
    import.meta.env.VITE_API_URL ||
    'http://127.0.0.1:8000',

  timeout: 30000,

  headers: {
    'Content-Type': 'application/json',
  },
})

api.interceptors.request.use(
  async (config) => {
    if (supabase) {
      const { data, error } =
        await supabase.auth.getSession()

      if (error) throw error

      const token = data.session?.access_token

      if (token) {
        config.headers.Authorization =
          `Bearer ${token}`
      }
    }

    return config
  },

  (error) => Promise.reject(error)
)

export default api