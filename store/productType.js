export const state = () => ({
    loading: false,
    productTypes: [],
    selectedProductType: null,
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
    setProductTypes(state, data) {
        state.productTypes = data.productTypes || []
        state.totalCount = data.totalCount || 0
        state.currentPage = data.currentPage || 1
        state.totalPages = data.totalPages || 1
        state.hasNextPage = data.hasNextPage || false
        state.hasPrevPage = data.hasPrevPage || false
    },
    setSelectedProductType(state, data) {
        state.selectedProductType = data
    }
}

export const actions = {
    // Get all product types with filtering and pagination
    async getAllProductTypes({ commit }, params = {}) {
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
            const url = queryString ? `/product-types?${queryString}` : '/product-types'
            
            const response = await this.$axios.get(url)
            commit('setProductTypes', response.data)
            commit('setLoading', false)
            return response.data
        } catch (error) {
            commit('setLoading', false)
            console.error('Error fetching product types:', error)
            this.$toast.error('ເກີດຂໍ້ຜິດພາດໃນການດຶງຂໍ້ມູນປະເພດສິນຄ້າ')
        }
    },

    // Get product type by ID
    async getProductTypeById({ commit }, id) {
        try {
            commit('setLoading', true)
            const response = await this.$axios.get(`/product-types/${id}`)
            commit('setSelectedProductType', response.data)
            commit('setLoading', false)
            return response.data
        } catch (error) {
            commit('setLoading', false)
            console.error('Error fetching product type:', error)
            this.$toast.error('ເກີດຂໍ້ຜິດພາດໃນການດຶງຂໍ້ມູນປະເພດສິນຄ້າ')
        }
    },

    // Create new product type
    async createProductType({ commit }, formData) {
        try {
            commit('setLoading', true)
            const response = await this.$axios.post('/product-types', formData, {
                headers: {
                    'Content-Type': 'multipart/form-data'
                }
            })
            commit('setLoading', false)
            this.$toast.success('ເພີ່ມປະເພດສິນຄ້າໃໝ່ສຳເລັດ')
            return response.data
        } catch (error) {
            commit('setLoading', false)
            console.error('Error creating product type:', error)
            this.$toast.error('ເກີດຂໍ້ຜິດພາດໃນການເພີ່ມປະເພດສິນຄ້າໃໝ່')
        }
    },

    // Update product type
    async updateProductType({ commit }, { id, data }) {
        try {
            commit('setLoading', true)
            const response = await this.$axios.put(`/product-types/${id}`, data, {
                headers: {
                    'Content-Type': 'multipart/form-data'
                }
            })
            commit('setLoading', false)
            this.$toast.success('ອັບເດດປະເພດສິນຄ້າສຳເລັດ')
            return response.data
        } catch (error) {
            commit('setLoading', false)
            console.error('Error updating product type:', error)
            this.$toast.error('ເກີດຂໍ້ຜິດພາດໃນການອັບເດດປະເພດສິນຄ້າ')
        }
    },

    // Update product type status
    async updateProductTypeStatus({ commit }, { id, status }) {
        try {
            commit('setLoading', true)
            const response = await this.$axios.patch(`/product-types/${id}/status`, { status })
            commit('setLoading', false)
            
            if (status === 'ACTIVE') {
                this.$toast.success('ເປີດການໃຊ້ງານປະເພດສິນຄ້າສຳເລັດ')
            } else {
                this.$toast.success('ປິດການໃຊ້ງານປະເພດສິນຄ້າສຳເລັດ')
            }
            
            return response.data
        } catch (error) {
            commit('setLoading', false)
            console.error('Error updating product type status:', error)
            this.$toast.error('ເກີດຂໍ້ຜິດພາດໃນການອັບເດດສະຖານະປະເພດສິນຄ້າ')
        }
    },

    // Delete product type
    async deleteProductType({ commit }, id) {
        try {
            commit('setLoading', true)
            const response = await this.$axios.delete(`/product-types/${id}`)
            commit('setLoading', false)
            this.$toast.success('ລົບປະເພດສິນຄ້າສຳເລັດ')
            return response.data
        } catch (error) {
            commit('setLoading', false)
            console.error('Error deleting product type:', error)
            this.$toast.error('ເກີດຂໍ້ຜິດພາດໃນການລົບປະເພດສິນຄ້າ')
        }
    }
}