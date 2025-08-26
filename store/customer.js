export const state = () => ({
    loading: false,
    customers: [],
    selectedCustomer: null,
    totalCount: 0,
    currentPage: 1,
    totalPages: 1,
    hasNextPage: false,
    hasPrevPage: false
})

export const mutations = {
    setLoading(state, data) {
        state.loading = data
    },
    setCustomers(state, data) {
        state.customers = data.customers || []
        state.totalCount = data.totalCount || 0
        state.currentPage = data.currentPage || 1
        state.totalPages = data.totalPages || 1
        state.hasNextPage = data.hasNextPage || false
        state.hasPrevPage = data.hasPrevPage || false
    },
    setSelectedCustomer(state, data) {
        state.selectedCustomer = data
    }
}

export const actions = {
    // Get all customers with filtering and pagination
    async getAllCustomers({ commit }, params = {}) {
        try {
            commit('setLoading', true)
            
            // Build query string
            const queryParams = new URLSearchParams()
            if (params.page) queryParams.append('page', params.page)
            if (params.limit) queryParams.append('limit', params.limit)
            if (params.status) queryParams.append('status', params.status)
            if (params.gender) queryParams.append('gender', params.gender)
            if (params.search) queryParams.append('search', params.search)
            if (params.sortBy) queryParams.append('sortBy', params.sortBy)
            if (params.sortOrder) queryParams.append('sortOrder', params.sortOrder)
            
            const queryString = queryParams.toString()
            const url = queryString ? `/customers?${queryString}` : '/customers'
            
            const response = await this.$axios.get(url)
            commit('setCustomers', response.data)
            commit('setLoading', false)
            return response.data
        } catch (error) {
            commit('setLoading', false)
            console.error('Error fetching customers:', error)
            this.$toast.error('ເກີດຂໍ້ຜິດພາດໃນການດຶງຂໍ້ມູນລຸກຄ້າ')
        }
    },

    // Get customer by ID
    async getCustomerById({ commit }, id) {
        try {
            commit('setLoading', true)
            const response = await this.$axios.get(`/customers/${id}`)
            commit('setSelectedCustomer', response.data)
            commit('setLoading', false)
            return response.data
        } catch (error) {
            commit('setLoading', false)
            console.error('Error fetching customer:', error)
            this.$toast.error('ເກີດຂໍ້ຜິດພາດໃນການດຶງຂໍ້ມູນລຸກຄ້າ')
        }
    },

    // Create new customer with FormData support
    async createCustomer({ commit }, formData) {
        try {
            commit('setLoading', true)
            const response = await this.$axios.post('/customer-signup', formData, {
                headers: {
                    'Content-Type': 'multipart/form-data'
                }
            })
            commit('setLoading', false)
            this.$toast.success('ເພີ່ມລຸກຄ້າໃໝ່ສຳເລັດ')
            return response.data
        } catch (error) {
            commit('setLoading', false)
            console.error('Error creating customer:', error)
            this.$toast.error('ເກີດຂໍ້ຜິດພາດໃນການເພີ່ມລຸກຄ້າໃໝ່')
        }
    },

    // Update customer information with FormData support
    async updateCustomer({ commit }, { id, formData }) {
        try {
            commit('setLoading', true)
            const response = await this.$axios.put(`/customers/${id}`, formData, {
                headers: {
                    'Content-Type': 'multipart/form-data'
                }
            })
            commit('setLoading', false)
            this.$toast.success('ອັບເດດຂໍ້ມູນລຸກຄ້າສຳເລັດ')
            return response.data
        } catch (error) {
            commit('setLoading', false)
            console.error('Error updating customer:', error)
            this.$toast.error('ເກີດຂໍ້ຜິດພາດໃນການອັບເດດຂໍ້ມູນລຸກຄ້າ')
        }
    },

    // Update customer status
    async updateCustomerStatus({ commit }, { id, status }) {
        try {
            commit('setLoading', true)
            const response = await this.$axios.patch(`/customers/${id}/status`, { status })
            commit('setLoading', false)
            
            if (status === 'ACTIVE') {
                this.$toast.success('ເປີດການໃຊ້ງານລຸກຄ້າສຳເລັດ')
            } else if (status === 'BLOCKED') {
                this.$toast.success('ບລັອກລຸກຄ້າສຳເລັດ')
            } else if (status === 'INACTIVE') {
                this.$toast.success('ປິດການໃຊ້ງານລຸກຄ້າສຳເລັດ')
            } else {
                this.$toast.success('ອັບເດດສະຖານະລຸກຄ້າສຳເລັດ')
            }
            
            return response.data
        } catch (error) {
            commit('setLoading', false)
            console.error('Error updating customer status:', error)
            this.$toast.error('ເກີດຂໍ້ຜິດພາດໃນການອັບເດດສະຖານະລຸກຄ້າ')
        }
    },

    // Reset customer password
    async resetPassword({ commit }, { phone, newPassword }) {
        try {
            commit('setLoading', true)
            const response = await this.$axios.post('/reset-password', {
                phone,
                newPassword
            })
            commit('setLoading', false)
            this.$toast.success('ປ່ຽນລະຫັດຜ່ານລຸກຄ້າສຳເລັດ')
            return response.data
        } catch (error) {
            commit('setLoading', false)
            console.error('Error resetting customer password:', error)
            this.$toast.error('ເກີດຂໍ້ຜິດພາດໃນການປ່ຽນລະຫັດຜ່ານລຸກຄ້າ')
        }
    },

    // Delete customer
    async deleteCustomer({ commit }, id) {
        try {
            commit('setLoading', true)
            const response = await this.$axios.delete(`/customers/${id}`)
            commit('setLoading', false)
            this.$toast.success('ລົບລຸກຄ້າສຳເລັດ')
            return response.data
        } catch (error) {
            commit('setLoading', false)
            console.error('Error deleting customer:', error)
            this.$toast.error('ເກີດຂໍ້ຜິດພາດໃນການລົບລຸກຄ້າ')
        }
    }
}