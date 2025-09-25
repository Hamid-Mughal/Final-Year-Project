const { default: axios } = require("axios")


export const profileServices = {

    getProfile: async () => {
        const response = await axios.get("/api/profile")
        return response.data
    },
    // Create a new user
    createProfile: async (userData) => {

        try {
            const response = await axios.post('/api/profile', userData);

            return response.data
        } catch (error) {
            console.error('Error creating profile:', error)
            throw error
        }
    },

    updateProfile: async (updateData) => { 
        const response = await axios.put("/api/profile",{bio : "hello",linkedInUrl : "ttaa",userId : "cm8oo60iv0001vddsdmq6z5wp"})
        return response.data
  
    }

}