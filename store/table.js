export const state = () => ({
    loading: false,
    tables: [],
    qrData: [], // For compatibility with your existing code
    selectedTable: null,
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
    setTables(state, data) {
        state.tables = data.tables || data || []
        state.qrData = data.tables || data || [] // For compatibility
        state.totalCount = data.totalCount || 0
        state.currentPage = data.currentPage || 1
        state.totalPages = data.totalPages || 1
        state.hasNextPage = data.hasNextPage || false
        state.hasPrevPage = data.hasPrevPage || false
    },
    setSelectedTable(state, data) {
        state.selectedTable = data
    },
    addTable(state, table) {
        state.tables.unshift(table)
        state.qrData.unshift(table)
        state.totalCount += 1
    },
    updateTable(state, updatedTable) {
        const index = state.tables.findIndex(t => t.id === updatedTable.id)
        if (index !== -1) {
            state.tables.splice(index, 1, updatedTable)
            state.qrData.splice(index, 1, updatedTable)
        }
    },
    removeTable(state, tableId) {
        state.tables = state.tables.filter(t => t.id !== tableId)
        state.qrData = state.qrData.filter(t => t.id !== tableId)
        state.totalCount -= 1
    }
}

export const actions = {
    // Get all tables with filtering and pagination
    async selectTable({ commit }, params = {}) {
        try {
            commit('setLoading', true)
            
            // Build query string
            const queryParams = new URLSearchParams()
            if (params.page) queryParams.append('page', params.page)
            if (params.limit) queryParams.append('limit', params.limit)
            if (params.status) queryParams.append('status', params.status)
            if (params.location) queryParams.append('location', params.location)
            if (params.search) queryParams.append('search', params.search)
            if (params.sortBy) queryParams.append('sortBy', params.sortBy)
            if (params.sortOrder) queryParams.append('sortOrder', params.sortOrder)
            
            const queryString = queryParams.toString()
            const url = queryString ? `/tables?${queryString}` : '/tables'
            
            const response = await this.$axios.get(url)
            commit('setTables', response.data)
            commit('setLoading', false)
            return response.data
        } catch (error) {
            commit('setLoading', false)
            console.error('Error fetching tables:', error)
            this.$toast.error('ເກີດຂໍ້ຜິດພາດໃນການດຶງຂໍ້ມູນໂຕະ')
        }
    },

    // Get all tables (alias for selectTable for compatibility)
    async getAllTables({ dispatch }, params) {
        return await dispatch('selectTable', params)
    },

    // Get table by ID
    async getTableById({ commit }, id) {
        try {
            commit('setLoading', true)
            const response = await this.$axios.get(`/tables/${id}`)
            commit('setSelectedTable', response.data)
            commit('setLoading', false)
            return response.data
        } catch (error) {
            commit('setLoading', false)
            console.error('Error fetching table:', error)
            this.$toast.error('ເກີດຂໍ້ຜິດພາດໃນການດຶງຂໍ້ມູນໂຕະ')
        }
    },

    // Create new table
    async createTable({ commit }, tableData) {
        try {
            commit('setLoading', true)
            const response = await this.$axios.post('/tables', tableData)
            commit('setLoading', false)
            this.$toast.success('ເພີ່ມໂຕະໃໝ່ສຳເລັດ')
            return response.data
        } catch (error) {
            commit('setLoading', false)
            console.error('Error creating table:', error)
            this.$toast.error('ເກີດຂໍ້ຜິດພາດໃນການເພີ່ມໂຕະໃໝ່')
            throw error
        }
    },

    // Update table
    async updateTable({ commit }, { id, data }) {
        try {
            commit('setLoading', true)
            const response = await this.$axios.put(`/tables/${id}`, data)
            commit('setLoading', false)
            this.$toast.success('ອັບເດດໂຕະສຳເລັດ')
            return response.data
        } catch (error) {
            commit('setLoading', false)
            console.error('Error updating table:', error)
            this.$toast.error('ເກີດຂໍ້ຜິດພາດໃນການອັບເດດໂຕະ')
            throw error
        }
    },

    // Update table status
    async updateTableStatus({ commit }, { id, status }) {
        try {
            commit('setLoading', true)
            const response = await this.$axios.patch(`/tables/${id}/status`, { status })
            commit('setLoading', false)
            
            const statusTexts = {
                'AVAILABLE': 'ເປີດໃຊ້ງານໂຕະສຳເລັດ',
                'OCCUPIED': 'ກຳນົດໂຕະເປັນມີຄົນນັ່ງສຳເລັດ',
                'RESERVED': 'ຈອງໂຕະສຳເລັດ',
                'MAINTENANCE': 'ກຳນົດໂຕະເປັນບຳລຸງຮັກສາສຳເລັດ'
            }
            
            this.$toast.success(statusTexts[status] || 'ອັບເດດສະຖານະໂຕະສຳເລັດ')
            return response.data
        } catch (error) {
            commit('setLoading', false)
            console.error('Error updating table status:', error)
            this.$toast.error('ເກີດຂໍ້ຜິດພາດໃນການອັບເດດສະຖານະໂຕະ')
        }
    },

    // Delete table
    async deleteTable({ commit }, id) {
        try {
            commit('setLoading', true)
            const response = await this.$axios.delete(`/tables/${id}`)
            commit('setLoading', false)
            this.$toast.success('ລົບໂຕະສຳເລັດ')
            return response.data
        } catch (error) {
            commit('setLoading', false)
            console.error('Error deleting table:', error)
            this.$toast.error('ເກີດຂໍ້ຜິດພາດໃນການລົບໂຕະ')
        }
    },

    // Get available tables
    async getAvailableTables({ commit }, params = {}) {
        try {
            commit('setLoading', true)
            
            const queryParams = new URLSearchParams()
            queryParams.append('status', 'AVAILABLE')
            if (params.page) queryParams.append('page', params.page)
            if (params.limit) queryParams.append('limit', params.limit)
            if (params.location) queryParams.append('location', params.location)
            
            const queryString = queryParams.toString()
            const url = `/tables?${queryString}`
            
            const response = await this.$axios.get(url)
            commit('setTables', response.data)
            commit('setLoading', false)
            return response.data
        } catch (error) {
            commit('setLoading', false)
            console.error('Error fetching available tables:', error)
            this.$toast.error('ເກີດຂໍ້ຜິດພາດໃນການດຶງຂໍ້ມູນໂຕະທີ່ຫວ່າງ')
        }
    },

    // Get tables by location
    async getTablesByLocation({ commit }, { location, ...params }) {
        try {
            commit('setLoading', true)
            
            const queryParams = new URLSearchParams()
            queryParams.append('location', location)
            if (params.page) queryParams.append('page', params.page)
            if (params.limit) queryParams.append('limit', params.limit)
            if (params.status) queryParams.append('status', params.status)
            
            const queryString = queryParams.toString()
            const url = `/tables?${queryString}`
            
            const response = await this.$axios.get(url)
            commit('setTables', response.data)
            commit('setLoading', false)
            return response.data
        } catch (error) {
            commit('setLoading', false)
            console.error('Error fetching tables by location:', error)
            this.$toast.error('ເກີດຂໍ້ຜິດພາດໃນການດຶງຂໍ້ມູນໂຕະຕາມສະຖານທີ່')
        }
    }
}