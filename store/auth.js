export const state = () => ({
    loading: false
})

export const mutations = {
    setLoading(state, data) {
        state.loading = data
    }
}

export const actions = {
    async signin({ commit }, data) {
        try {
            commit('setLoading', true);
            await this.$axios.post('/employees/login', data).then((res) => {
                const token = res?.data?.token;
                const employee = res?.data?.employee;
                
                // Set cookies from employee object directly
                this.$cookies.set('id', employee.id);
                this.$cookies.set('username', employee.username);
                this.$cookies.set('phone', employee.phone);
                // this.$cookies.set('email', employee.email);
                // this.$cookies.set('gender', employee.gender);
                // this.$cookies.set('position', employee.position);
                // this.$cookies.set('address', employee.address);
                this.$cookies.set('roles', employee.role);
                // this.$cookies.set('salary', employee.salary);
                // this.$cookies.set('status', employee.status);
                this.$cookies.set('token', token);
                
                this.$toast.success('ຍິນດີເຂົ້າສູ່ລະບົບ');
                
               
                    this.$router.push('/');
               
                
                commit('setLoading', false);
            })
        } catch (error) {
            commit('setLoading', false);
            this.$toast.error('ເບີໂທ ແລະ ລະຫັດຜ່ານບໍຖືກຕ້ອງ');
            // console.error('Login error:', error);
        }
    }
}