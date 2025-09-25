// services/userService.ts
import axios from 'axios'

export const userService = {
  // Fetch all users
  getUsers: async () => {
    try {
      const response = await axios.get('/api/users')
      return response.data
    } catch (error) {
      console.error('Error fetching users:', error)
      throw error
    }
  },

  // Create a new user
  createUser: async (userData) => {
    try {      
      const response = await axios.post('/api/users', userData)
      return response.data
    } catch (error) {
      console.error('Error creating user:', error)
      throw error
    }
  },

  // Update an existing user
  updateUser: async (userData) => {
    try {
      const response = await axios.put('/api/users', userData)
      return response.data
    } catch (error) {
      console.error('Error updating user:', error)
      throw error
    }
  },

  // Delete a user
  deleteUser: async (userId) => {
    try {
      const response = await axios.delete(`/api/users?id=${userId}`)
      return response.data
    } catch (error) {
      console.error('Error deleting user:', error)
      throw error
    }
  }
}