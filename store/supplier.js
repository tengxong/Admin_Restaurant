export const state = () => ({
    loading: false,
    suppliers: [],
    selectedSupplier: null,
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
    setSuppliers(state, data) {
        state.suppliers = data.suppliers || []
        state.totalCount = data.totalCount || 0
        state.currentPage = data.currentPage || 1
        state.totalPages = data.totalPages || 1
        state.hasNextPage = data.hasNextPage || false
        state.hasPrevPage = data.hasPrevPage || false
    },
    setSelectedSupplier(state, data) {
        state.selectedSupplier = data
    },
    addSupplier(state, supplier) {
        state.suppliers.unshift(supplier)
        state.totalCount += 1
    },
    updateSupplier(state, updatedSupplier) {
        const index = state.suppliers.findIndex(s => s.id === updatedSupplier.id)
        if (index !== -1) {
            state.suppliers.splice(index, 1, updatedSupplier)
        }
    },
    removeSupplier(state, supplierId) {
        state.suppliers = state.suppliers.filter(s => s.id !== supplierId)
        state.totalCount -= 1
    }
}

export const actions = {
    // Get all suppliers with filtering and pagination
    async getAllSuppliers({ commit }, params = {}) {
        try {
            commit('setLoading', true)
            
            // Build query string
            const queryParams = new URLSearchParams()
            if (params.page) queryParams.append('page', params.page)
            if (params.limit) queryParams.append('limit', params.limit)
            if (params.status) queryParams.append('status', params.status)
            if (params.search) queryParams.append('search', params.search)
            if (params.sortBy) queryParams.append('sortBy', params.sortBy)
            if (params.sortOrder) queryParams.append('sortOrder', params.sortOrder)
            
            const queryString = queryParams.toString()
            const url = queryString ? `/suppliers?${queryString}` : '/suppliers'
            
            const response = await this.$axios.get(url)
            commit('setSuppliers', response.data)
            commit('setLoading', false)
            return response.data
        } catch (error) {
            commit('setLoading', false)
            console.error('Error fetching suppliers:', error)
            this.$toast.error('ເກີດຂໍ້ຜິດພາດໃນການດຶງຂໍ້ມູນຜູ້ສະໜອງ')
        }
    },

    // Get supplier by ID
    async getSupplierById({ commit }, id) {
        try {
            commit('setLoading', true)
            const response = await this.$axios.get(`/suppliers/${id}`)
            commit('setSelectedSupplier', response.data)
            commit('setLoading', false)
            return response.data
        } catch (error) {
            commit('setLoading', false)
            console.error('Error fetching supplier:', error)
            this.$toast.error('ເກີດຂໍ້ຜິດພາດໃນການດຶງຂໍ້ມູນຜູ້ສະໜອງ')
        }
    },

    // Create new supplier
    async createSupplier({ commit }, formData) {
        try {
            commit('setLoading', true)
            const response = await this.$axios.post('/suppliers', formData, {
                headers: {
                    'Content-Type': 'multipart/form-data'
                }
            })
            commit('setLoading', false)
            this.$toast.success('ເພີ່ມຜູ້ສະໜອງໃໝ່ສຳເລັດ')
            return response.data
        } catch (error) {
            commit('setLoading', false)
            console.error('Error creating supplier:', error)
            this.$toast.error('ເກີດຂໍ້ຜິດພາດໃນການເພີ່ມຜູ້ສະໜອງໃໝ່')
        }
    },

    // Update supplier
    async updateSupplier({ commit }, { id, data }) {
        try {
            commit('setLoading', true)
            const response = await this.$axios.put(`/suppliers/${id}`, data, {
                headers: {
                    'Content-Type': 'multipart/form-data'
                }
            })
            commit('setLoading', false)
            this.$toast.success('ອັບເດດຜູ້ສະໜອງສຳເລັດ')
            return response.data
        } catch (error) {
            commit('setLoading', false)
            console.error('Error updating supplier:', error)
            this.$toast.error('ເກີດຂໍ້ຜິດພາດໃນການອັບເດດຜູ້ສະໜອງ')
        }
    },

    // Update supplier status
    async updateSupplierStatus({ commit }, { id, status }) {
        try {
            commit('setLoading', true)
            const response = await this.$axios.patch(`/suppliers/${id}/status`, { status })
            commit('setLoading', false)
            
            if (status === 'ACTIVE') {
                this.$toast.success('ເປີດການໃຊ້ງານຜູ້ສະໜອງສຳເລັດ')
            } else if (status === 'INACTIVE') {
                this.$toast.success('ປິດການໃຊ້ງານຜູ້ສະໜອງສຳເລັດ')
            } else if (status === 'BLOCKED') {
                this.$toast.success('ບລັອກຜູ້ສະໜອງສຳເລັດ')
            }
            
            return response.data
        } catch (error) {
            commit('setLoading', false)
            console.error('Error updating supplier status:', error)
            this.$toast.error('ເກີດຂໍ້ຜິດພາດໃນການອັບເດດສະຖານະຜູ້ສະໜອງ')
        }
    },

    // Delete supplier
    async deleteSupplier({ commit }, id) {
        try {
            commit('setLoading', true)
            const response = await this.$axios.delete(`/suppliers/${id}`)
            commit('setLoading', false)
            this.$toast.success('ລົບຜູ້ສະໜອງສຳເລັດ')
            return response.data
        } catch (error) {
            commit('setLoading', false)
            console.error('Error deleting supplier:', error)
            this.$toast.error('ເກີດຂໍ້ຜິດພາດໃນການລົບຜູ້ສະໜອງ')
        }
    },

    // Get active suppliers (for dropdowns)
    async getActiveSuppliers({ commit }, params = {}) {
        try {
            commit('setLoading', true)
            
            const queryParams = new URLSearchParams()
            queryParams.append('status', 'ACTIVE')
            if (params.page) queryParams.append('page', params.page)
            if (params.limit) queryParams.append('limit', params.limit)
            
            const queryString = queryParams.toString()
            const url = `/suppliers?${queryString}`
            
            const response = await this.$axios.get(url)
            commit('setSuppliers', response.data)
            commit('setLoading', false)
            return response.data
        } catch (error) {
            commit('setLoading', false)
            console.error('Error fetching active suppliers:', error)
            this.$toast.error('ເກີດຂໍ້ຜິດພາດໃນການດຶງຂໍ້ມູນຜູ້ສະໜອງທີ່ໃຊ້ງານ')
        }
    }
}