export const state = () => ({
    loading: false,
    bookings: [],
    selectedBooking: null,
    totalCount: 0,
    currentPage: 1,
    totalPages: 1,
    hasNextPage: false,
    hasPrevPage: false,
    // Categorized bookings for tabs
    pendingBookings: [],
    confirmedBookings: [],
    completedBookings: [],
    cancelledBookings: [],
    noShowBookings: []
})

export const mutations = {
    setLoading(state, data) {
        state.loading = data
    },
    setBookings(state, data) {
        state.bookings = data.bookings || data || []
        state.totalCount = data.totalCount || 0
        state.currentPage = data.currentPage || 1
        state.totalPages = data.totalPages || 1
        state.hasNextPage = data.hasNextPage || false
        state.hasPrevPage = data.hasPrevPage || false
    },
    setSelectedBooking(state, data) {
        state.selectedBooking = data
    },
    setPendingBookings(state, data) {
        state.pendingBookings = data.bookings || data || []
    },
    setConfirmedBookings(state, data) {
        state.confirmedBookings = data.bookings || data || []
    },
    setCompletedBookings(state, data) {
        state.completedBookings = data.bookings || data || []
    },
    setCancelledBookings(state, data) {
        state.cancelledBookings = data.bookings || data || []
    },
    setNoShowBookings(state, data) {
        state.noShowBookings = data.bookings || data || []
    },
    addBooking(state, booking) {
        state.bookings.unshift(booking)
        state.totalCount += 1
    },
    updateBooking(state, updatedBooking) {
        const index = state.bookings.findIndex(b => b.id === updatedBooking.id)
        if (index !== -1) {
            state.bookings.splice(index, 1, updatedBooking)
        }
    },
    removeBooking(state, bookingId) {
        state.bookings = state.bookings.filter(b => b.id !== bookingId)
        state.totalCount -= 1
    }
}

export const actions = {
    // Get all bookings with filtering and pagination
    async getAllBookings({ commit }, params = {}) {
        try {
            commit('setLoading', true)
            
            // Build query string
            const queryParams = new URLSearchParams()
            if (params.page) queryParams.append('page', params.page)
            if (params.limit) queryParams.append('limit', params.limit)
            if (params.status) queryParams.append('status', params.status)
            if (params.bookingDate) queryParams.append('bookingDate', params.bookingDate)
            if (params.customerId) queryParams.append('customerId', params.customerId)
            if (params.tableId) queryParams.append('tableId', params.tableId)
            if (params.sortBy) queryParams.append('sortBy', params.sortBy)
            if (params.sortOrder) queryParams.append('sortOrder', params.sortOrder)
            
            const queryString = queryParams.toString()
            const url = queryString ? `/bookings?${queryString}` : '/bookings'
            
            const response = await this.$axios.get(url)
            commit('setBookings', response.data)
            commit('setLoading', false)
            return response.data
        } catch (error) {
            commit('setLoading', false)
            console.error('Error fetching bookings:', error)
            this.$toast.error('ເກີດຂໍ້ຜິດພາດໃນການດຶງຂໍ້ມູນການຈອງ')
        }
    },

    // Get bookings by status for tabs
    async getBookingsByStatus({ commit }, { status, ...params }) {
        try {
            commit('setLoading', true)
            
            const queryParams = new URLSearchParams()
            queryParams.append('status', status)
            if (params.page) queryParams.append('page', params.page)
            if (params.limit) queryParams.append('limit', params.limit)
            if (params.bookingDate) queryParams.append('bookingDate', params.bookingDate)
            
            const queryString = queryParams.toString()
            const url = `/bookings?${queryString}`
            
            const response = await this.$axios.get(url)
            
            // Store in appropriate state based on status
            switch (status) {
                case 'PENDING':
                    commit('setPendingBookings', response.data)
                    break
                case 'CONFIRMED':
                    commit('setConfirmedBookings', response.data)
                    break
                case 'COMPLETED':
                    commit('setCompletedBookings', response.data)
                    break
                case 'CANCELLED':
                    commit('setCancelledBookings', response.data)
                    break
                case 'NO_SHOW':
                    commit('setNoShowBookings', response.data)
                    break
            }
            
            commit('setLoading', false)
            return response.data
        } catch (error) {
            commit('setLoading', false)
            console.error('Error fetching bookings by status:', error)
            this.$toast.error('ເກີດຂໍ້ຜິດພາດໃນການດຶງຂໍ້ມູນການຈອງ')
        }
    },

    // Get booking by ID
    async getBookingById({ commit }, id) {
        try {
            commit('setLoading', true)
            const response = await this.$axios.get(`/bookings/${id}`)
            commit('setSelectedBooking', response.data)
            commit('setLoading', false)
            return response.data
        } catch (error) {
            commit('setLoading', false)
            console.error('Error fetching booking:', error)
            this.$toast.error('ເກີດຂໍ້ຜິດພາດໃນການດຶງຂໍ້ມູນການຈອງ')
        }
    },

    // Update booking status
    async updateBookingStatus({ commit }, { id, status }) {
        try {
            commit('setLoading', true)
            const response = await this.$axios.patch(`/bookings/${id}/status`, { status })
            commit('setLoading', false)
            
            const statusTexts = {
                'PENDING': 'ປ່ຽນສະຖານະເປັນລໍຖ້າອະນຸມັດສຳເລັດ',
                'CONFIRMED': 'ອະນຸມັດການຈອງສຳເລັດ',
                'COMPLETED': 'ກຳນົດການຈອງເປັນສຳເລັດແລ້ວ',
                'CANCELLED': 'ຍົກເລີກການຈອງສຳເລັດ',
                'NO_SHOW': 'ກຳນົດເປັນບໍ່ມາຮ້ານສຳເລັດ'
            }
            
            this.$toast.success(statusTexts[status] || 'ອັບເດດສະຖານະການຈອງສຳເລັດ')
            return response.data
        } catch (error) {
            commit('setLoading', false)
            console.error('Error updating booking status:', error)
            this.$toast.error('ເກີດຂໍ້ຜິດພາດໃນການອັບເດດສະຖານະການຈອງ')
        }
    },

    // Update booking details
    async updateBooking({ commit }, { id, data }) {
        try {
            commit('setLoading', true)
            const response = await this.$axios.put(`/bookings/${id}`, data)
            commit('setLoading', false)
            this.$toast.success('ອັບເດດການຈອງສຳເລັດ')
            return response.data
        } catch (error) {
            commit('setLoading', false)
            console.error('Error updating booking:', error)
            this.$toast.error('ເກີດຂໍ້ຜິດພາດໃນການອັບເດດການຈອງ')
        }
    },

    // Get bookings by date
    async getBookingsByDate({ commit }, { date, ...params }) {
        try {
            commit('setLoading', true)
            
            const queryParams = new URLSearchParams()
            queryParams.append('bookingDate', date)
            if (params.page) queryParams.append('page', params.page)
            if (params.limit) queryParams.append('limit', params.limit)
            if (params.status) queryParams.append('status', params.status)
            
            const queryString = queryParams.toString()
            const url = `/bookings?${queryString}`
            
            const response = await this.$axios.get(url)
            commit('setBookings', response.data)
            commit('setLoading', false)
            return response.data
        } catch (error) {
            commit('setLoading', false)
            console.error('Error fetching bookings by date:', error)
            this.$toast.error('ເກີດຂໍ້ຜິດພາດໃນການດຶງຂໍ້ມູນການຈອງຕາມວັນທີ່')
        }
    },

    // Get bookings by table
    async getBookingsByTable({ commit }, { tableId, ...params }) {
        try {
            commit('setLoading', true)
            
            const queryParams = new URLSearchParams()
            queryParams.append('tableId', tableId)
            if (params.page) queryParams.append('page', params.page)
            if (params.limit) queryParams.append('limit', params.limit)
            if (params.status) queryParams.append('status', params.status)
            if (params.bookingDate) queryParams.append('bookingDate', params.bookingDate)
            
            const queryString = queryParams.toString()
            const url = `/bookings?${queryString}`
            
            const response = await this.$axios.get(url)
            commit('setBookings', response.data)
            commit('setLoading', false)
            return response.data
        } catch (error) {
            commit('setLoading', false)
            console.error('Error fetching bookings by table:', error)
            this.$toast.error('ເກີດຂໍ້ຜິດພາດໃນການດຶງຂໍ້ມູນການຈອງຕາມໂຕະ')
        }
    },

    // Get today's bookings
    async getTodayBookings({ dispatch }) {
        const today = new Date().toISOString().split('T')[0] // YYYY-MM-DD format
        return await dispatch('getBookingsByDate', { date: today })
    },

    // Create new booking
    async createBooking({ commit }, bookingData) {
        try {
            commit('setLoading', true)
            const response = await this.$axios.post('/bookings', bookingData)
            commit('setLoading', false)
            this.$toast.success('ສ້າງການຈອງໃໝ່ສຳເລັດ')
            return response.data
        } catch (error) {
            commit('setLoading', false)
            console.error('Error creating booking:', error)
            this.$toast.error('ເກີດຂໍ້ຜິດພາດໃນການສ້າງການຈອງໃໝ່')
            throw error
        }
    },

    // Delete booking
    async deleteBooking({ commit }, id) {
        try {
            commit('setLoading', true)
            const response = await this.$axios.delete(`/bookings/${id}`)
            commit('setLoading', false)
            this.$toast.success('ລົບການຈອງສຳເລັດ')
            return response.data
        } catch (error) {
            commit('setLoading', false)
            console.error('Error deleting booking:', error)
            this.$toast.error('ເກີດຂໍ້ຜິດພາດໃນການລົບການຈອງ')
        }
    },

    // Get bookings statistics
    async getBookingStats({ commit }, params = {}) {
        try {
            commit('setLoading', true)
            
            const queryParams = new URLSearchParams()
            if (params.startDate) queryParams.append('startDate', params.startDate)
            if (params.endDate) queryParams.append('endDate', params.endDate)
            
            const queryString = queryParams.toString()
            const url = queryString ? `/bookings/stats?${queryString}` : '/bookings/stats'
            
            const response = await this.$axios.get(url)
            commit('setLoading', false)
            return response.data
        } catch (error) {
            commit('setLoading', false)
            console.error('Error fetching booking stats:', error)
            this.$toast.error('ເກີດຂໍ້ຜິດພາດໃນການດຶງສະຖິຕິການຈອງ')
        }
    },

    // Get upcoming bookings (next 24 hours)
    async getUpcomingBookings({ commit }, params = {}) {
        try {
            commit('setLoading', true)
            
            const now = new Date()
            const tomorrow = new Date(now)
            tomorrow.setDate(tomorrow.getDate() + 1)
            
            const queryParams = new URLSearchParams()
            queryParams.append('bookingDate', now.toISOString().split('T')[0])
            queryParams.append('status', 'CONFIRMED')
            if (params.limit) queryParams.append('limit', params.limit)
            
            const queryString = queryParams.toString()
            const url = `/bookings?${queryString}`
            
            const response = await this.$axios.get(url)
            commit('setLoading', false)
            return response.data
        } catch (error) {
            commit('setLoading', false)
            console.error('Error fetching upcoming bookings:', error)
            this.$toast.error('ເກີດຂໍ້ຜິດພາດໃນການດຶງການຈອງທີ່ຈະມາເຖິງ')
        }
    },

    // Bulk update booking status
    async bulkUpdateBookingStatus({ commit }, { bookingIds, status }) {
        try {
            commit('setLoading', true)
            const response = await this.$axios.patch('/bookings/bulk-status', {
                bookingIds,
                status
            })
            commit('setLoading', false)
            
            const statusTexts = {
                'PENDING': 'ປ່ຽນສະຖານະເປັນລໍຖ້າອະນຸມັດ',
                'CONFIRMED': 'ອະນຸມັດການຈອງ',
                'COMPLETED': 'ກຳນົດການຈອງເປັນສຳເລັດ',
                'CANCELLED': 'ຍົກເລີກການຈອງ',
                'NO_SHOW': 'ກຳນົດເປັນບໍ່ມາຮ້ານ'
            }
            
            this.$toast.success(`${statusTexts[status]}ຫຼາຍລາຍການສຳເລັດ`)
            return response.data
        } catch (error) {
            commit('setLoading', false)
            console.error('Error bulk updating booking status:', error)
            this.$toast.error('ເກີດຂໍ້ຜິດພາດໃນການອັບເດດສະຖານະຫຼາຍລາຍການ')
        }
    },

    // Search bookings
    async searchBookings({ commit }, { query, ...params }) {
        try {
            commit('setLoading', true)
            
            const queryParams = new URLSearchParams()
            queryParams.append('search', query)
            if (params.page) queryParams.append('page', params.page)
            if (params.limit) queryParams.append('limit', params.limit)
            if (params.status) queryParams.append('status', params.status)
            if (params.bookingDate) queryParams.append('bookingDate', params.bookingDate)
            
            const queryString = queryParams.toString()
            const url = `/bookings?${queryString}`
            
            const response = await this.$axios.get(url)
            commit('setBookings', response.data)
            commit('setLoading', false)
            return response.data
        } catch (error) {
            commit('setLoading', false)
            console.error('Error searching bookings:', error)
            this.$toast.error('ເກີດຂໍ້ຜິດພາດໃນການຄົ້ນຫາການຈອງ')
        }
    },

    // Get bookings by customer
    async getBookingsByCustomer({ commit }, { customerId, ...params }) {
        try {
            commit('setLoading', true)
            
            const queryParams = new URLSearchParams()
            queryParams.append('customerId', customerId)
            if (params.page) queryParams.append('page', params.page)
            if (params.limit) queryParams.append('limit', params.limit)
            if (params.status) queryParams.append('status', params.status)
            if (params.startDate) queryParams.append('startDate', params.startDate)
            if (params.endDate) queryParams.append('endDate', params.endDate)
            
            const queryString = queryParams.toString()
            const url = `/bookings?${queryString}`
            
            const response = await this.$axios.get(url)
            commit('setBookings', response.data)
            commit('setLoading', false)
            return response.data
        } catch (error) {
            commit('setLoading', false)
            console.error('Error fetching customer bookings:', error)
            this.$toast.error('ເກີດຂໍ້ຜິດພາດໃນການດຶງປະຫວັດການຈອງຂອງລູກຄ້າ')
        }
    },

    // Get available time slots for a specific date and table
    async getAvailableTimeSlots({ commit }, { tableId, bookingDate }) {
        try {
            commit('setLoading', true)
            
            const queryParams = new URLSearchParams()
            queryParams.append('tableId', tableId)
            queryParams.append('bookingDate', bookingDate)
            
            const queryString = queryParams.toString()
            const url = `/bookings/available-slots?${queryString}`
            
            const response = await this.$axios.get(url)
            commit('setLoading', false)
            return response.data
        } catch (error) {
            commit('setLoading', false)
            console.error('Error fetching available time slots:', error)
            this.$toast.error('ເກີດຂໍ້ຜິດພາດໃນການດຶງເວລາທີ່ຫວ່າງ')
        }
    },

    // Clear all booking data
    clearBookingData({ commit }) {
        commit('setBookings', { bookings: [] })
        commit('setPendingBookings', [])
        commit('setConfirmedBookings', [])
        commit('setCompletedBookings', [])
        commit('setCancelledBookings', [])
        commit('setNoShowBookings', [])
        commit('setSelectedBooking', null)
    },

    // Refresh all booking categories
    async refreshAllBookings({ dispatch }, params = {}) {
        const promises = [
            dispatch('getBookingsByStatus', { status: 'PENDING', ...params }),
            dispatch('getBookingsByStatus', { status: 'CONFIRMED', ...params }),
            dispatch('getBookingsByStatus', { status: 'COMPLETED', ...params }),
            dispatch('getBookingsByStatus', { status: 'CANCELLED', ...params }),
            dispatch('getBookingsByStatus', { status: 'NO_SHOW', ...params })
        ]
        
        await Promise.all(promises)
    }
}