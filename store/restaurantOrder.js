export const state = () => ({
  loading: false,
  orders: [],
  selectedOrder: null,
  suppliers: [], // Ensure this is always an array
  employees: [], // Ensure this is always an array
  products: [], // Ensure this is always an array
  
  // Pagination
  totalCount: 0,
  currentPage: 1,
  totalPages: 1,
  pageSize: 10,
  hasNextPage: false,
  hasPrevPage: false
})

export const mutations = {
  SET_LOADING(state, loading) {
    state.loading = loading
  },
  
  SET_ORDERS(state, data) {
    if (Array.isArray(data)) {
      state.orders = data
      state.totalCount = data.length
    } else {
      // Handle the API response format
      state.orders = data.orders || []
      state.totalCount = data.totalCount || 0
      state.currentPage = data.currentPage || 1
      state.totalPages = data.totalPages || 1
      state.hasNextPage = data.hasNextPage || false
      state.hasPrevPage = data.hasPrevPage || false
      
      // Transform the order items to match our expected format
      state.orders = state.orders.map(order => ({
        ...order,
        // Map restaurantOrderItems to orderItems for consistency
        orderItems: order.restaurantOrderItems || [],
        // Extract supplier and employee names
        supplierName: order.supplier?.companyName || '',
        employeeName: order.employee?.username || ''
      }))
    }
  },
  
  SET_SELECTED_ORDER(state, order) {
    state.selectedOrder = order
  },
  
  ADD_ORDER(state, order) {
    state.orders.unshift(order)
    state.totalCount += 1
  },
  
  UPDATE_ORDER(state, updatedOrder) {
    const index = state.orders.findIndex(o => o.id === updatedOrder.id)
    if (index !== -1) {
      state.orders.splice(index, 1, updatedOrder)
    }
  },
  
  REMOVE_ORDER(state, orderId) {
    state.orders = state.orders.filter(o => o.id !== orderId)
    state.totalCount -= 1
  },
  
  UPDATE_ORDER_STATUS(state, { orderId, status }) {
    const order = state.orders.find(o => o.id === orderId)
    if (order) {
      order.status = status
    }
    if (state.selectedOrder && state.selectedOrder.id === orderId) {
      state.selectedOrder.status = status
    }
  },
  
  SET_SUPPLIERS(state, suppliers) {
    state.suppliers = Array.isArray(suppliers) ? suppliers : []
  },
  
  SET_EMPLOYEES(state, employees) {
    state.employees = Array.isArray(employees) ? employees : []
  },
  
  SET_PRODUCTS(state, products) {
    state.products = Array.isArray(products) ? products : []
  }
}

export const actions = {
  async getAllOrders({ commit }, params = {}) {
    try {
      commit('SET_LOADING', true)
      
      const queryParams = new URLSearchParams()
      if (params.page) queryParams.append('page', params.page)
      if (params.limit) queryParams.append('limit', params.limit)
      if (params.status) queryParams.append('status', params.status)
      if (params.supplierId) queryParams.append('supplierId', params.supplierId)
      if (params.orderDate) queryParams.append('orderDate', params.orderDate)
      if (params.search) queryParams.append('search', params.search)
      
      const queryString = queryParams.toString()
      const url = queryString ? `/restaurant-orders?${queryString}` : '/restaurant-orders'
      
      const response = await this.$axios.get(url)
      commit('SET_ORDERS', response.data)
      commit('SET_LOADING', false)
      return response.data
    } catch (error) {
      commit('SET_LOADING', false)
      console.error('Error fetching orders:', error)
      const message = error.response?.data?.message || 'ເກີດຂໍ້ຜິດພາດໃນການດຶງຂໍ້ມູນ Order'
      this.$toast.error(message)
      throw error
    }
  },

  async getOrderById({ commit }, id) {
    try {
      commit('SET_LOADING', true)
      const response = await this.$axios.get(`/restaurant-orders/${id}`)
      commit('SET_SELECTED_ORDER', response.data)
      commit('SET_LOADING', false)
      return response.data
    } catch (error) {
      commit('SET_LOADING', false)
      console.error('Error fetching order:', error)
      const message = error.response?.data?.message || 'ເກີດຂໍ້ຜິດພາດໃນການດຶງຂໍ້ມູນ Order'
      this.$toast.error(message)
      throw error
    }
  },

  async createOrder({ commit }, orderData) {
    try {
      commit('SET_LOADING', true)
      
      if (!orderData.supplierId || !orderData.employeeId || !orderData.expectedDeliveryDate) {
        throw new Error('ຂໍ້ມູນບໍ່ຄົບຖ້ວນ')
      }
      
      if (!orderData.orderItems || orderData.orderItems.length === 0) {
        throw new Error('ກະລຸນາເພີ່ມລາຍການສິນຄ້າ')
      }
      
      const response = await this.$axios.post('/restaurant-orders', orderData)
      commit('ADD_ORDER', response.data)
      commit('SET_LOADING', false)
      
      this.$toast.success('ສ້າງ Order ໃໝ່ສຳເລັດ')
      return response.data
    } catch (error) {
      commit('SET_LOADING', false)
      console.error('Error creating order:', error)
      const message = error.response?.data?.message || error.message || 'ເກີດຂໍ້ຜິດພາດໃນການສ້າງ Order'
      this.$toast.error(message)
      throw error
    }
  },

  async updateOrder({ commit }, { id, data }) {
    try {
      commit('SET_LOADING', true)
      const { orderItems, ...orderData } = data
      const response = await this.$axios.put(`/restaurant-orders/${id}`, orderData)
      commit('UPDATE_ORDER', response.data)
      commit('SET_LOADING', false)
      
      this.$toast.success('ອັບເດດ Order ສຳເລັດ')
      return response.data
    } catch (error) {
      commit('SET_LOADING', false)
      console.error('Error updating order:', error)
      const message = error.response?.data?.message || 'ເກີດຂໍ້ຜິດພາດໃນການອັບເດດ Order'
      this.$toast.error(message)
      throw error
    }
  },

  async updateOrderStatus({ commit }, { id, status }) {
    try {
      commit('SET_LOADING', true)
      const response = await this.$axios.patch(`/restaurant-orders/${id}/status`, { status })
      commit('UPDATE_ORDER_STATUS', { orderId: id, status })
      commit('SET_LOADING', false)
      
      const statusTexts = {
        'PENDING': 'ປ່ຽນສະຖານະເປັນລໍຖ້າສຳເລັດ',
        'CONFIRMED': 'ຢືນຍັນ Order ສຳເລັດ',
        'SHIPPED': 'ປ່ຽນສະຖານະເປັນສົ່ງແລ້ວສຳເລັດ',
        'DELIVERED': 'ປ່ຽນສະຖານະເປັນໄດ້ຮັບແລ້ວສຳເລັດ',
        'COMPLETED': 'ປ່ຽນສະຖານະເປັນສຳເລັດແລ້ວ',
        'CANCELLED': 'ຍົກເລີກ Order ສຳເລັດ'
      }
      
      this.$toast.success(statusTexts[status] || 'ອັບເດດສະຖານະ Order ສຳເລັດ')
      return response.data
    } catch (error) {
      commit('SET_LOADING', false)
      console.error('Error updating order status:', error)
      const message = error.response?.data?.message || 'ເກີດຂໍ້ຜິດພາດໃນການອັບເດດສະຖານະ'
      this.$toast.error(message)
      throw error
    }
  },

  async receiveDelivery({ commit }, { id, receivedItems }) {
    try {
      commit('SET_LOADING', true)
      
      if (!receivedItems || receivedItems.length === 0) {
        throw new Error('ກະລຸນາເລືອກລາຍການທີ່ຕ້ອງການຮັບ')
      }
      
      const response = await this.$axios.post(`/restaurant-orders/${id}/receive`, {
        receivedItems
      })
      
      commit('UPDATE_ORDER_STATUS', { orderId: id, status: 'DELIVERED' })
      commit('SET_LOADING', false)
      
      this.$toast.success('ຮັບເຂົ້າສິນຄ້າສຳເລັດ')
      return response.data
    } catch (error) {
      commit('SET_LOADING', false)
      console.error('Error receiving delivery:', error)
      const message = error.response?.data?.message || error.message || 'ເກີດຂໍ້ຜິດພາດໃນການຮັບເຂົ້າສິນຄ້າ'
      this.$toast.error(message)
      throw error
    }
  },

  async deleteOrder({ commit }, id) {
    try {
      commit('SET_LOADING', true)
      await this.$axios.delete(`/restaurant-orders/${id}`)
      commit('REMOVE_ORDER', id)
      commit('SET_LOADING', false)
      
      this.$toast.success('ລົບ Order ສຳເລັດ')
    } catch (error) {
      commit('SET_LOADING', false)
      console.error('Error deleting order:', error)
      const message = error.response?.data?.message || 'ເກີດຂໍ້ຜິດພາດໃນການລົບ Order'
      this.$toast.error(message)
      throw error
    }
  },

  async loadSuppliers({ commit }, params = {}) {
    try {
      // Build query string for suppliers API
      const queryParams = new URLSearchParams()
      queryParams.append('status', 'ACTIVE') // Only get active suppliers
      if (params.page) queryParams.append('page', params.page)
      if (params.limit) queryParams.append('limit', params.limit || 100) // Get more suppliers for dropdown
      
      const queryString = queryParams.toString()
      const url = `/suppliers?${queryString}`
      
      const response = await this.$axios.get(url)
      const data = response.data
      
      // Handle the actual API response format for suppliers
      if (data && data.suppliers && Array.isArray(data.suppliers)) {
        commit('SET_SUPPLIERS', data.suppliers)
      } else if (Array.isArray(data)) {
        commit('SET_SUPPLIERS', data)
      } else {
        console.warn('Suppliers data is not in expected format:', data)
        commit('SET_SUPPLIERS', [])
      }
      
      return data
    } catch (error) {
      console.error('Error loading suppliers:', error)
      commit('SET_SUPPLIERS', [])
      this.$toast.error('ເກີດຂໍ້ຜິດພາດໃນການດຶງຂໍ້ມູນຜູ້ສະໜອງ')
      throw error
    }
  },

  async loadEmployees({ commit }, params = {}) {
    try {
      // Build query string for employees API (assuming similar structure)
      const queryParams = new URLSearchParams()
      queryParams.append('status', 'ACTIVE') // Only get active employees
      if (params.page) queryParams.append('page', params.page)
      if (params.limit) queryParams.append('limit', params.limit || 100)
      
      const queryString = queryParams.toString()
      const url = `/employees?${queryString}`
      
      const response = await this.$axios.get(url)
      const data = response.data
      
      // Handle the API response format for employees
      if (data && data.employees && Array.isArray(data.employees)) {
        commit('SET_EMPLOYEES', data.employees)
      } else if (data && data.data && Array.isArray(data.data)) {
        commit('SET_EMPLOYEES', data.data)
      } else if (Array.isArray(data)) {
        commit('SET_EMPLOYEES', data)
      } else {
        console.warn('Employees data is not in expected format:', data)
        commit('SET_EMPLOYEES', [])
      }
      
      return data
    } catch (error) {
      console.error('Error loading employees:', error)
      commit('SET_EMPLOYEES', [])
      this.$toast.error('ເກີດຂໍ້ຜິດພາດໃນການດຶງຂໍ້ມູນພະນັກງານ')
      throw error
    }
  },

  async loadProducts({ commit }, params = {}) {
    try {
      // Build query string for products API (assuming similar structure)
      const queryParams = new URLSearchParams()
      queryParams.append('status', 'ACTIVE') // Only get active products
      if (params.page) queryParams.append('page', params.page)
      if (params.limit) queryParams.append('limit', params.limit || 100)
      
      const queryString = queryParams.toString()
      const url = `/products?${queryString}`
      
      const response = await this.$axios.get(url)
      const data = response.data
      
      // Handle the API response format for products
      if (data && data.products && Array.isArray(data.products)) {
        commit('SET_PRODUCTS', data.products)
      } else if (data && data.data && Array.isArray(data.data)) {
        commit('SET_PRODUCTS', data.data)
      } else if (Array.isArray(data)) {
        commit('SET_PRODUCTS', data)
      } else {
        console.warn('Products data is not in expected format:', data)
        commit('SET_PRODUCTS', [])
      }
      
      return data
    } catch (error) {
      console.error('Error loading products:', error)
      commit('SET_PRODUCTS', [])
      this.$toast.error('ເກີດຂໍ້ຜິດພາດໃນການດຶງຂໍ້ມູນສິນຄ້າ')
      throw error
    }
  },

  // New action to search suppliers dynamically
  async searchSuppliers({ commit }, searchText) {
    try {
      const queryParams = new URLSearchParams()
      queryParams.append('status', 'ACTIVE')
      queryParams.append('search', searchText)
      queryParams.append('limit', 50) // Limit for search results
      
      const url = `/suppliers?${queryParams.toString()}`
      const response = await this.$axios.get(url)
      const data = response.data
      
      if (data && data.suppliers && Array.isArray(data.suppliers)) {
        return data.suppliers
      }
      return []
    } catch (error) {
      console.error('Error searching suppliers:', error)
      return []
    }
  },

  async loadReferenceData({ dispatch }) {
    try {
      await Promise.all([
        dispatch('loadSuppliers'),
        dispatch('loadEmployees'),
        dispatch('loadProducts')
      ])
    } catch (error) {
      console.error('Error loading reference data:', error)
    }
  }
}

export const getters = {
  ordersCount: state => state.totalCount,
  isLoading: state => state.loading,
  
  pendingOrders: state => state.orders.filter(order => order.status === 'PENDING'),
  confirmedOrders: state => state.orders.filter(order => order.status === 'CONFIRMED'),
  shippedOrders: state => state.orders.filter(order => order.status === 'SHIPPED'),
  deliveredOrders: state => state.orders.filter(order => order.status === 'DELIVERED'),
  completedOrders: state => state.orders.filter(order => order.status === 'COMPLETED'),
  cancelledOrders: state => state.orders.filter(order => order.status === 'CANCELLED'),
  
  supplierOptions: state => {
    if (!Array.isArray(state.suppliers)) return []
    return state.suppliers.map(s => ({ 
      text: s.companyName || s.company_name || s.name || `Supplier ${s.id}`, 
      value: s.id,
      // Additional data for display
      subtitle: s.contactPerson ? `ຜູ້ຕິດຕໍ່: ${s.contactPerson}` : s.phone || s.email || ''
    }))
  },
  
  employeeOptions: state => {
    if (!Array.isArray(state.employees)) return []
    return state.employees.map(e => ({ 
      text: e.username || e.name || `Employee ${e.id}`, 
      value: e.id 
    }))
  },
  
  productOptions: state => {
    if (!Array.isArray(state.products)) return []
    return state.products.map(p => ({ 
      text: p.title || p.name || `Product ${p.id}`, 
      value: p.id 
    }))
  },
  
  getSupplierName: state => id => {
    // First try to find in the orders data
    const order = state.orders.find(o => o.supplierId === id)
    if (order && order.supplier) {
      return order.supplier.companyName || order.supplier.company_name
    }
    
    // Fallback to suppliers array
    if (!Array.isArray(state.suppliers)) return `ຜູ້ສະໜອງ #${id}`
    const supplier = state.suppliers.find(s => s.id === id)
    return supplier ? (supplier.companyName || supplier.company_name || supplier.name) : `ຜູ້ສະໜອງ #${id}`
  },
  
  getEmployeeName: state => id => {
    // First try to find in the orders data
    const order = state.orders.find(o => o.employeeId === id)
    if (order && order.employee) {
      return order.employee.username || order.employee.name
    }
    
    // Fallback to employees array
    if (!Array.isArray(state.employees)) return `ພະນັກງານ #${id}`
    const employee = state.employees.find(e => e.id === id)
    return employee ? (employee.username || employee.name) : `ພະນັກງານ #${id}`
  },
  
  getProductName: state => id => {
    if (!Array.isArray(state.products)) return `ສິນຄ້າ #${id}`
    const product = state.products.find(p => p.id === id)
    return product ? (product.title || product.name) : `ສິນຄ້າ #${id}`
  },
  
  calculateOrderTotal: state => order => {
    if (!order || !order.orderItems || !Array.isArray(order.orderItems)) return 0
    return order.orderItems.reduce((total, item) => {
      return total + ((item.quantityOrdered || 0) * (item.unitPrice || 0))
    }, 0)
  }
}