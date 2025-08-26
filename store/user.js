export const state = () => ({
    loading: false,
    user: null,
    employees: [],
    inactiveEmployees: null,
    selectedEmployee: null,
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
    setUser(state, data) {
        state.user = data
    },
    setEmployees(state, data) {
        state.employees = data.employees || []
        state.totalCount = data.totalCount || 0
        state.currentPage = data.currentPage || 1
        state.totalPages = data.totalPages || 1
        state.hasNextPage = data.hasNextPage || false
        state.hasPrevPage = data.hasPrevPage || false
    },
    setInactiveEmployees(state, data) {
        state.inactiveEmployees = data
    },
    setSelectedEmployee(state, data) {
        state.selectedEmployee = data
    }
}

export const actions = {
    // Get all employees with filtering and pagination
    async getAllEmployees({ commit }, params = {}) {
        try {
            commit('setLoading', true)
            
            // Build query string
            const queryParams = new URLSearchParams()
            if (params.page) queryParams.append('page', params.page)
            if (params.limit) queryParams.append('limit', params.limit)
            if (params.status) queryParams.append('status', params.status)
            if (params.role) queryParams.append('role', params.role)
            if (params.search) queryParams.append('search', params.search)
            if (params.sortBy) queryParams.append('sortBy', params.sortBy)
            if (params.sortOrder) queryParams.append('sortOrder', params.sortOrder)
            
            const queryString = queryParams.toString()
            const url = queryString ? `/employees?${queryString}` : '/employees'
            
            const response = await this.$axios.get(url)
            commit('setEmployees', response.data)
            commit('setLoading', false)
            return response.data
        } catch (error) {
            commit('setLoading', false)
            console.error('Error fetching employees:', error)
            this.$toast.error('ເກີດຂໍ້ຜິດພາດໃນການດຶງຂໍ້ມູນພະນັກງານ')
        }
    },

    // Get all active employees (legacy method)
    async getAllUser({ commit }) {
        try {
            commit('setLoading', true)
            const response = await this.$axios.get('/employees')
            commit('setUser', response.data)
            commit('setLoading', false)
            return response.data
        } catch (error) {
            commit('setLoading', false)
            console.error('Error fetching employees:', error)
            this.$toast.error('ເກີດຂໍ້ຜິດພາດໃນການດຶງຂໍ້ມູນພະນັກງານ')
        }
    },

    // Get all inactive employees
    async getInactiveEmployees({ commit }) {
        try {
            commit('setLoading', true);
            await this.$axios.get('/employees?status=INACTIVE')
                .then((res) => {
                    commit('setInactiveEmployees', res?.data);
                    commit('setLoading', false);
                })
        } catch (error) {
            commit('setLoading', false);
            console.error('Error fetching inactive employees:', error);
            this.$toast.error('ເກີດຂໍ້ຜິດພາດໃນການດຶງຂໍ້ມູນພະນັກງານທີ່ປິດໃຊ້ງານ');
        }
    },

    // Get employee by ID
    async getEmployeeById({ commit }, id) {
        try {
            commit('setLoading', true);
            await this.$axios.get(`/employees/${id}`)
                .then((res) => {
                    commit('setSelectedEmployee', res?.data);
                    commit('setLoading', false);
                    return res?.data;
                })
        } catch (error) {
            commit('setLoading', false);
            console.error('Error fetching employee:', error);
            this.$toast.error('ເກີດຂໍ້ຜິດພາດໃນການດຶງຂໍ້ມູນພະນັກງານ');
        }
    },

    // Create new employee
 async createEmployee({ commit }, formData) {
    try {
        commit('setLoading', true);
        await this.$axios.post('/employees/register', formData, {
            headers: {
                'Content-Type': 'multipart/form-data'
            }
        })
        .then((res) => {
            commit('setLoading', false);
            this.$toast.success('ເພີ່ມພະນັກງານໃໝ່ສຳເລັດ');
            return res?.data;
        })
    } catch (error) {
        commit('setLoading', false);
        console.error('Error creating employee:', error);
        this.$toast.error('ເກີດຂໍ້ຜິດພາດໃນການເພີ່ມພະນັກງານໃໝ່');
    }
},

    // Update employee information
async updateEmployee({ commit }, { id, formData }) {
    try {
        commit('setLoading', true);
        await this.$axios.put(`/employees/${id}`, formData, {
            headers: {
                'Content-Type': 'multipart/form-data'
            }
        })
        .then((res) => {
            commit('setLoading', false);
            this.$toast.success('ອັບເດດຂໍ້ມູນພະນັກງານສຳເລັດ');
            return res?.data;
        })
    } catch (error) {
        commit('setLoading', false);
        console.error('Error updating employee:', error);
        this.$toast.error('ເກີດຂໍ້ຜິດພາດໃນການອັບເດດຂໍ້ມູນພະນັກງານ');
    }
},

    // Update employee status
    async updateEmployeeStatus({ commit }, { id, status }) {
        try {
            commit('setLoading', true);
            await this.$axios.patch(`/employees/${id}/status`, { status })
                .then((res) => {
                    commit('setLoading', false);
                    if (status === 'ACTIVE') {
                        this.$toast.success('ເປີດການໃຊ້ງານພະນັກງານສຳເລັດ');
                    } else if (status === 'INACTIVE') {
                        this.$toast.success('ປິດການໃຊ້ງານພະນັກງານສຳເລັດ');
                    } else if (status === 'TERMINATED') {
                        this.$toast.success('ໄລ່ພະນັກງານອອກສຳເລັດ');
                    } else {
                        this.$toast.success('ອັບເດດສະຖານະພະນັກງານສຳເລັດ');
                    }
                    return res?.data;
                })
        } catch (error) {
            commit('setLoading', false);
            console.error('Error updating employee status:', error);
            this.$toast.error('ເກີດຂໍ້ຜິດພາດໃນການອັບເດດສະຖານະພະນັກງານ');
        }
    },

    // Delete employee
    async deleteEmployee({ commit }, id) {
        try {
            commit('setLoading', true);
            await this.$axios.delete(`/employees/${id}`)
                .then((res) => {
                    commit('setLoading', false);
                    this.$toast.success('ລົບພະນັກງານສຳເລັດ');
                    return res?.data;
                })
        } catch (error) {
            commit('setLoading', false);
            console.error('Error deleting employee:', error);
            this.$toast.error('ເກີດຂໍ້ຜິດພາດໃນການລົບພະນັກງານ');
        }
    },

    // Reset employee password
    async resetPassword({ commit }, { phone, newPassword }) {
        try {
            commit('setLoading', true);
            await this.$axios.post('/employees/reset-password', {
                phone,
                newPassword
            })
                .then((res) => {
                    commit('setLoading', false);
                    this.$toast.success('ປ່ຽນລະຫັດຜ່ານສຳເລັດ');
                    return res?.data;
                })
        } catch (error) {
            commit('setLoading', false);
            console.error('Error resetting password:', error);
            this.$toast.error('ເກີດຂໍ້ຜິດພາດໃນການປ່ຽນລະຫັດຜ່ານ');
        }
    }
}