export const state = () => ({
    // Orders summary data from /customer-orders-summary API
    ordersSummary: {
      todayStats: [],
      totalOrders: 0,
      todayRevenue: 0,
      pendingOrders: 0,
      activeOrders: 0,
      formattedTodayRevenue: "0"
    },
    
    // Loading states
    loading: false,
    error: null
  })
  
  export const mutations = {
    // Set orders summary data
    SET_ORDERS_SUMMARY(state, summary) {
      state.ordersSummary = {
        ...state.ordersSummary,
        ...summary
      }
    },
    
    // Set loading state
    SET_LOADING(state, loading) {
      state.loading = loading
    },
    
    // Set error state
    SET_ERROR(state, error) {
      state.error = error
    },
    
    // Clear error
    CLEAR_ERROR(state) {
      state.error = null
    }
  }
  
  export const actions = {
    // Fetch orders summary from /customer-orders-summary API
    async fetchOrdersSummary({ commit }) {
      commit('SET_LOADING', true)
      commit('CLEAR_ERROR')
      
      try {
        const response = await this.$axios.get('/customer-orders-summary')
        const data = response.data
        
        commit('SET_ORDERS_SUMMARY', data)
        
        console.log('Orders summary fetched:', {
          pendingOrders: data.pendingOrders,
          totalOrders: data.totalOrders,
          todayRevenue: data.todayRevenue
        })
        
        return data
      } catch (error) {
        console.error('Error fetching orders summary:', error)
        commit('SET_ERROR', error.message || 'Failed to fetch orders summary')
        throw error
      } finally {
        commit('SET_LOADING', false)
      }
    }
  }
  
  export const getters = {
    // Get pending orders count
    pendingOrdersCount: (state) => {
      return state.ordersSummary.pendingOrders || 0
    },
    
    // Get active orders count
    activeOrdersCount: (state) => {
      return state.ordersSummary.activeOrders || 0
    },
    
    // Get today's revenue
    todayRevenue: (state) => {
      return state.ordersSummary.todayRevenue || 0
    },
    
    // Get formatted today's revenue
    formattedTodayRevenue: (state) => {
      return state.ordersSummary.formattedTodayRevenue || "0"
    },
    
    // Get total orders count
    totalOrdersCount: (state) => {
      return state.ordersSummary.totalOrders || 0
    },
    
    // Get loading state
    isLoading: (state) => {
      return state.loading
    },
    
    // Get error state
    hasError: (state) => {
      return !!state.error
    },
    
    // Get error message
    errorMessage: (state) => {
      return state.error
    },
    
    // Get today's stats
    todayStats: (state) => {
      return state.ordersSummary.todayStats || []
    }
  }