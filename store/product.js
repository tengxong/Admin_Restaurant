export const state = () => ({
    loading: false,
    products: [],
    selectedProduct: null,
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
    setProducts(state, data) {
        state.products = data.products || []
        state.totalCount = data.totalCount || 0
        state.currentPage = data.currentPage || 1
        state.totalPages = data.totalPages || 1
        state.hasNextPage = data.hasNextPage || false
        state.hasPrevPage = data.hasPrevPage || false
    },
    setSelectedProduct(state, data) {
        state.selectedProduct = data
    },
    addProduct(state, product) {
        state.products.unshift(product)
        state.totalCount += 1
    },
    updateProduct(state, updatedProduct) {
        const index = state.products.findIndex(p => p.id === updatedProduct.id)
        if (index !== -1) {
            state.products.splice(index, 1, updatedProduct)
        }
    },
    removeProduct(state, productId) {
        state.products = state.products.filter(p => p.id !== productId)
        state.totalCount -= 1
    }
}

export const actions = {
    // Get all products with filtering and pagination
    async getAllProducts({ commit }, params = {}) {
        try {
            commit('setLoading', true)
            
            // Build query string
            const queryParams = new URLSearchParams()
            if (params.page) queryParams.append('page', params.page)
            if (params.limit) queryParams.append('limit', params.limit)
            if (params.status) queryParams.append('status', params.status)
            if (params.search) queryParams.append('search', params.search)
            if (params.productTypeId) queryParams.append('productTypeId', params.productTypeId)
            if (params.unit) queryParams.append('unit', params.unit)
            if (params.sortBy) queryParams.append('sortBy', params.sortBy)
            if (params.sortOrder) queryParams.append('sortOrder', params.sortOrder)
            if (params.lowStock) queryParams.append('lowStock', params.lowStock)
            
            const queryString = queryParams.toString()
            const url = queryString ? `/products?${queryString}` : '/products'
            
            const response = await this.$axios.get(url)
            commit('setProducts', response.data)
            commit('setLoading', false)
            return response.data
        } catch (error) {
            commit('setLoading', false)
            console.error('Error fetching products:', error)
            this.$toast.error('ເກີດຂໍ້ຜິດພາດໃນການດຶງຂໍ້ມູນສິນຄ້າ')
        }
    },

    // Get product by ID
    async getProductById({ commit }, id) {
        try {
            commit('setLoading', true)
            const response = await this.$axios.get(`/products/${id}`)
            commit('setSelectedProduct', response.data)
            commit('setLoading', false)
            return response.data
        } catch (error) {
            commit('setLoading', false)
            console.error('Error fetching product:', error)
            this.$toast.error('ເກີດຂໍ້ຜິດພາດໃນການດຶງຂໍ້ມູນສິນຄ້າ')
        }
    },

    // Create new product
    async createProduct({ commit }, formData) {
        try {
            commit('setLoading', true)
            const response = await this.$axios.post('/products', formData, {
                headers: {
                    'Content-Type': 'multipart/form-data'
                }
            })
            commit('setLoading', false)
            this.$toast.success('ເພີ່ມສິນຄ້າໃໝ່ສຳເລັດ')
            return response.data
        } catch (error) {
            commit('setLoading', false)
            console.error('Error creating product:', error)
            this.$toast.error('ເກີດຂໍ້ຜິດພາດໃນການເພີ່ມສິນຄ້າໃໝ່')
        }
    },

    // Update product
    async updateProduct({ commit }, { id, data }) {
        try {
            commit('setLoading', true)
            const response = await this.$axios.put(`/products/${id}`, data, {
                headers: {
                    'Content-Type': 'multipart/form-data'
                }
            })
            commit('setLoading', false)
            this.$toast.success('ອັບເດດສິນຄ້າສຳເລັດ')
            return response.data
        } catch (error) {
            commit('setLoading', false)
            console.error('Error updating product:', error)
            this.$toast.error('ເກີດຂໍ້ຜິດພາດໃນການອັບເດດສິນຄ້າ')
        }
    },

    // Update product status
    async updateProductStatus({ commit }, { id, status }) {
        try {
            commit('setLoading', true)
            const response = await this.$axios.patch(`/products/${id}/status`, { status })
            commit('setLoading', false)
            
            if (status === 'ACTIVE') {
                this.$toast.success('ເປີດການໃຊ້ງານສິນຄ້າສຳເລັດ')
            } else {
                this.$toast.success('ປິດການໃຊ້ງານສິນຄ້າສຳເລັດ')
            }
            
            return response.data
        } catch (error) {
            commit('setLoading', false)
            console.error('Error updating product status:', error)
            this.$toast.error('ເກີດຂໍ້ຜິດພາດໃນການອັບເດດສະຖານະສິນຄ້າ')
        }
    },

    // Update product stock
    async updateProductStock({ commit }, { id, quantity }) {
        try {
            commit('setLoading', true)
            const response = await this.$axios.patch(`/products/${id}/stock`, { quantity })
            commit('setLoading', false)
            this.$toast.success('ອັບເດດສະຕ໋ອກສິນຄ້າສຳເລັດ')
            return response.data
        } catch (error) {
            commit('setLoading', false)
            console.error('Error updating product stock:', error)
            this.$toast.error('ເກີດຂໍ້ຜິດພາດໃນການອັບເດດສະຕ໋ອກສິນຄ້າ')
        }
    },

    // Delete product
    async deleteProduct({ commit }, id) {
        try {
            commit('setLoading', true)
            const response = await this.$axios.delete(`/products/${id}`)
            commit('setLoading', false)
            this.$toast.success('ລົບສິນຄ້າສຳເລັດ')
            return response.data
        } catch (error) {
            commit('setLoading', false)
            console.error('Error deleting product:', error)
            this.$toast.error('ເກີດຂໍ້ຜິດພາດໃນການລົບສິນຄ້າ')
        }
    },

    // Get products with low stock
    async getLowStockProducts({ commit }, params = {}) {
        try {
            commit('setLoading', true)
            
            const queryParams = new URLSearchParams()
            queryParams.append('lowStock', 'true')
            if (params.page) queryParams.append('page', params.page)
            if (params.limit) queryParams.append('limit', params.limit)
            
            const queryString = queryParams.toString()
            const url = `/products?${queryString}`
            
            const response = await this.$axios.get(url)
            commit('setProducts', response.data)
            commit('setLoading', false)
            return response.data
        } catch (error) {
            commit('setLoading', false)
            console.error('Error fetching low stock products:', error)
            this.$toast.error('ເກີດຂໍ້ຜິດພາດໃນການດຶງຂໍ້ມູນສິນຄ້າສະຕ໋ອກຕ່ຳ')
        }
    },

    // Get out of stock products
    async getOutOfStockProducts({ commit }, params = {}) {
        try {
            commit('setLoading', true)
            
            const queryParams = new URLSearchParams()
            queryParams.append('status', 'OUT_OF_STOCK')
            if (params.page) queryParams.append('page', params.page)
            if (params.limit) queryParams.append('limit', params.limit)
            
            const queryString = queryParams.toString()
            const url = `/products?${queryString}`
            
            const response = await this.$axios.get(url)
            commit('setProducts', response.data)
            commit('setLoading', false)
            return response.data
        } catch (error) {
            commit('setLoading', false)
            console.error('Error fetching out of stock products:', error)
            this.$toast.error('ເກີດຂໍ້ຜິດພາດໃນການດຶງຂໍ້ມູນສິນຄ້າໝົດສະຕ໋ອກ')
        }
    },

    // Bulk update product status
    async bulkUpdateProductStatus({ commit }, { productIds, status }) {
        try {
            commit('setLoading', true)
            const response = await this.$axios.put('/products/bulk-status', {
                productIds,
                status
            })
            commit('setLoading', false)
            this.$toast.success('ອັບເດດສະຖານະສິນຄ້າຫຼາຍລາຍການສຳເລັດ')
            return response.data
        } catch (error) {
            commit('setLoading', false)
            console.error('Error bulk updating product status:', error)
            this.$toast.error('ເກີດຂໍ້ຜິດພາດໃນການອັບເດດສະຖານະສິນຄ້າຫຼາຍລາຍການ')
        }
    },

    // Bulk delete products
    async bulkDeleteProducts({ commit }, productIds) {
        try {
            commit('setLoading', true)
            const response = await this.$axios.delete('/products/bulk', {
                data: { productIds }
            })
            commit('setLoading', false)
            this.$toast.success('ລົບສິນຄ້າຫຼາຍລາຍການສຳເລັດ')
            return response.data
        } catch (error) {
            commit('setLoading', false)
            console.error('Error bulk deleting products:', error)
            this.$toast.error('ເກີດຂໍ້ຜິດພາດໃນການລົບສິນຄ້າຫຼາຍລາຍການ')
        }
    }
}