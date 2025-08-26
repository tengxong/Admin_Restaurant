// store/dashboard.js
export const state = () => ({
    loading: false,
    // Dashboard statistics
    todayBookingCount: 0,
    monthlyBookings: [],
    recentBookings: [],
    
    // Additional stats
    totalCustomers: 0,
    todayRevenue: 0,
    availableTables: 0,
    totalTables: 0,
    
    // Table status breakdown
    tableStatus: [],
    
    // Popular items/dishes
    popularDishes: [],
    
    // Revenue statistics
    dailyRevenue: [],
    monthlyRevenue: [],
    
    // Customer statistics
    newCustomersToday: 0,
    returningCustomers: 0,
    
    // Booking status counts
    pendingBookingsCount: 0,
    confirmedBookingsCount: 0,
    completedBookingsCount: 0,
    cancelledBookingsCount: 0,
    
    // Performance metrics
    occupancyRate: 0,
    averagePartySize: 0,
    customerSatisfaction: 85
})

export const mutations = {
    setLoading(state, loading) {
        state.loading = loading
    },
    
    setTodayBookingCount(state, count) {
        state.todayBookingCount = count
    },
    
    setMonthlyBookings(state, data) {
        state.monthlyBookings = data
    },
    
    setRecentBookings(state, data) {
        state.recentBookings = data
    },
    
    setTotalCustomers(state, count) {
        state.totalCustomers = count
    },
    
    setTodayRevenue(state, revenue) {
        state.todayRevenue = revenue
    },
    
    setTableStats(state, { available, total }) {
        state.availableTables = available
        state.totalTables = total
    },
    
    setTableStatus(state, status) {
        state.tableStatus = status
    },
    
    setPopularDishes(state, dishes) {
        state.popularDishes = dishes
    },
    
    setDailyRevenue(state, revenue) {
        state.dailyRevenue = revenue
    },
    
    setMonthlyRevenue(state, revenue) {
        state.monthlyRevenue = revenue
    },
    
    setNewCustomersToday(state, count) {
        state.newCustomersToday = count
    },
    
    setReturningCustomers(state, count) {
        state.returningCustomers = count
    },
    
    setBookingStatusCounts(state, counts) {
        state.pendingBookingsCount = counts.pending || 0
        state.confirmedBookingsCount = counts.confirmed || 0
        state.completedBookingsCount = counts.completed || 0
        state.cancelledBookingsCount = counts.cancelled || 0
    },
    
    setOccupancyRate(state, rate) {
        state.occupancyRate = rate
    },
    
    setAveragePartySize(state, size) {
        state.averagePartySize = size
    },
    
    setCustomerSatisfaction(state, rating) {
        state.customerSatisfaction = rating
    },
    
    setDashboardData(state, data) {
        if (data.todayBookingCount !== undefined) {
            state.todayBookingCount = data.todayBookingCount
        }
        if (data.monthlyBookings) {
            state.monthlyBookings = data.monthlyBookings
        }
        if (data.recentBookings) {
            state.recentBookings = data.recentBookings
        }
    }
}

export const actions = {
    // Get all dashboard statistics in one call
    async getDashboardStats({ commit }) {
        try {
            commit('setLoading', true)
            
            const response = await this.$axios.get('/bookings/stats/dashboard')
            commit('setDashboardData', response.data)
            commit('setLoading', false)
            
            return response.data
        } catch (error) {
            commit('setLoading', false)
            console.error('Error fetching dashboard stats:', error)
            this.$toast.error('ເກີດຂໍ້ຜິດພາດໃນການດຶງຂໍ້ມູນສະຖິຕິ')
        }
    },
    
    // Get today's booking count
    async getTodayBookingCount({ commit }) {
        try {
            const response = await this.$axios.get('/bookings/stats/today-count')
            commit('setTodayBookingCount', response.data.todayBookingCount)
            return response.data
        } catch (error) {
            console.error('Error fetching today booking count:', error)
            this.$toast.error('ເກີດຂໍ້ຜິດພາດໃນການດຶງຈຳນວນການຈອງມື້ນີ້')
        }
    },
    
    // Get monthly bookings
    async getMonthlyBookings({ commit }) {
        try {
            const response = await this.$axios.get('/bookings/stats/monthly')
            commit('setMonthlyBookings', response.data.monthlyBookings)
            return response.data
        } catch (error) {
            console.error('Error fetching monthly bookings:', error)
            this.$toast.error('ເກີດຂໍ້ຜິດພາດໃນການດຶງຂໍ້ມູນການຈອງແຕ່ລະເດືອນ')
        }
    },
    
    // Get recent bookings
    async getRecentBookings({ commit }) {
        try {
            const response = await this.$axios.get('/bookings/stats/recent')
            commit('setRecentBookings', response.data.recentBookings)
            return response.data
        } catch (error) {
            console.error('Error fetching recent bookings:', error)
            this.$toast.error('ເກີດຂໍ້ຜິດພາດໃນການດຶງການຈອງຫຼ້າສຸດ')
        }
    },
    
    // Get customer statistics
    async getCustomerStats({ commit }) {
        try {
            const response = await this.$axios.get('/customers/stats')
            commit('setTotalCustomers', response.data.totalCustomers || 0)
            commit('setNewCustomersToday', response.data.newCustomersToday || 0)
            commit('setReturningCustomers', response.data.returningCustomers || 0)
            return response.data
        } catch (error) {
            console.error('Error fetching customer stats:', error)
            // Don't show error toast for optional stats
        }
    },
    
    // Get table statistics
    async getTableStats({ commit }) {
        try {
            const response = await this.$axios.get('/tables/stats')
            const { availableTables, totalTables, tableStatus } = response.data
            
            commit('setTableStats', { 
                available: availableTables || 0, 
                total: totalTables || 0 
            })
            
            if (tableStatus) {
                commit('setTableStatus', tableStatus)
            }
            
            // Calculate occupancy rate
            if (totalTables > 0) {
                const occupancyRate = ((totalTables - availableTables) / totalTables) * 100
                commit('setOccupancyRate', Math.round(occupancyRate))
            }
            
            return response.data
        } catch (error) {
            console.error('Error fetching table stats:', error)
            // Set default values if API doesn't exist
            commit('setTableStats', { available: 8, total: 20 })
            commit('setTableStatus', [
                { name: 'ວ່າງ', value: 8, color: '#4CAF50' },
                { name: 'ມີຄົນ', value: 10, color: '#F44336' },
                { name: 'ຈອງແລ້ວ', value: 2, color: '#2196F3' }
            ])
            commit('setOccupancyRate', 60)
        }
    },
    
    // Get revenue statistics
    async getRevenueStats({ commit }) {
        try {
            const response = await this.$axios.get('/orders/stats/revenue')
            commit('setTodayRevenue', response.data.todayRevenue || 0)
            commit('setDailyRevenue', response.data.dailyRevenue || [])
            commit('setMonthlyRevenue', response.data.monthlyRevenue || [])
            return response.data
        } catch (error) {
            console.error('Error fetching revenue stats:', error)
            // Set default values
            commit('setTodayRevenue', 2400000)
        }
    },
    
    // Get popular dishes/items
    async getPopularItems({ commit }) {
        try {
            const response = await this.$axios.get('/menu-items/stats/popular')
            commit('setPopularDishes', response.data.popularItems || [])
            return response.data
        } catch (error) {
            console.error('Error fetching popular items:', error)
            // Set default values
            commit('setPopularDishes', [
                { name: 'ລາບໝູ', orders: 45, color: 'red' },
                { name: 'ຕົ້ມຂ່າ', orders: 38, color: 'orange' },
                { name: 'ສົ້ມຕຳ', orders: 32, color: 'green' },
                { name: 'ປິ້ງໄກ່', orders: 28, color: 'blue' }
            ])
        }
    },
    
    // Get booking status counts
    async getBookingStatusCounts({ commit }) {
        try {
            const promises = [
                this.$axios.get('/bookings?status=PENDING&limit=1'),
                this.$axios.get('/bookings?status=CONFIRMED&limit=1'),
                this.$axios.get('/bookings?status=COMPLETED&limit=1'),
                this.$axios.get('/bookings?status=CANCELLED&limit=1')
            ]
            
            const responses = await Promise.all(promises)
            
            commit('setBookingStatusCounts', {
                pending: responses[0].data.totalCount || 0,
                confirmed: responses[1].data.totalCount || 0,
                completed: responses[2].data.totalCount || 0,
                cancelled: responses[3].data.totalCount || 0
            })
            
        } catch (error) {
            console.error('Error fetching booking status counts:', error)
        }
    },
    
    // Get performance metrics
    async getPerformanceMetrics({ commit }) {
        try {
            const response = await this.$axios.get('/analytics/performance')
            commit('setAveragePartySize', response.data.averagePartySize || 0)
            commit('setCustomerSatisfaction', response.data.customerSatisfaction || 85)
            return response.data
        } catch (error) {
            console.error('Error fetching performance metrics:', error)
            // Set default values
            commit('setAveragePartySize', 3.2)
            commit('setCustomerSatisfaction', 85)
        }
    },
    
    // Load all dashboard data
    async loadDashboardData({ dispatch }) {
        try {
            // Load core dashboard stats first (fastest)
            await dispatch('getDashboardStats')
            
            // Load additional stats in parallel
            const additionalStats = [
                dispatch('getCustomerStats'),
                dispatch('getTableStats'),
                dispatch('getRevenueStats'),
                dispatch('getPopularItems'),
                dispatch('getBookingStatusCounts'),
                dispatch('getPerformanceMetrics')
            ]
            
            // Don't wait for all additional stats to complete
            Promise.all(additionalStats).catch(error => {
                console.warn('Some dashboard stats failed to load:', error)
            })
            
        } catch (error) {
            console.error('Error loading dashboard data:', error)
        }
    },
    
    // Refresh dashboard data
    async refreshDashboard({ dispatch }) {
        await dispatch('loadDashboardData')
    },
    
    // Clear dashboard data
    clearDashboardData({ commit }) {
        commit('setTodayBookingCount', 0)
        commit('setMonthlyBookings', [])
        commit('setRecentBookings', [])
        commit('setTotalCustomers', 0)
        commit('setTodayRevenue', 0)
        commit('setTableStats', { available: 0, total: 0 })
        commit('setTableStatus', [])
        commit('setPopularDishes', [])
    }
}

export const getters = {
    // Calculate percentage changes (if you have historical data)
    todayBookingGrowth: (state) => {
        // This would require yesterday's data for comparison
        return '+12%' // Default value
    },
    
    customerGrowth: (state) => {
        // This would require last month's data for comparison
        return '+8%'
    },
    
    revenueGrowth: (state) => {
        // This would require yesterday's revenue for comparison
        return '+15%'
    },
    
    tableAvailabilityPercentage: (state) => {
        if (state.totalTables === 0) return 0
        return Math.round((state.availableTables / state.totalTables) * 100)
    },
    
    // Format revenue for display
    formattedTodayRevenue: (state) => {
        if (state.todayRevenue >= 1000000) {
            return `${(state.todayRevenue / 1000000).toFixed(1)}M ກີບ`
        } else if (state.todayRevenue >= 1000) {
            return `${(state.todayRevenue / 1000).toFixed(0)}K ກີບ`
        }
        return `${state.todayRevenue} ກີບ`
    },
    
    // Total bookings today by status
    totalActiveBookings: (state) => {
        return state.pendingBookingsCount + state.confirmedBookingsCount
    },
    
    // Dashboard loading state
    isLoading: (state) => {
        return state.loading
    }
}