<template>
  <div id="login-background">
    <div class="background-overlay"></div>
    
    <v-container fluid class="login-container">
      <v-row justify="center" align="center" class="fill-height">
        <v-col cols="12" sm="8" md="6" lg="4" xl="3">
          <v-card class="login-card" elevation="24">
            <!-- Header Section -->
            <div class="login-header">
              <div class="logo-section">
                <v-avatar size="120" class="logo-avatar">
                  <v-img src="/images/maload.jpg"></v-img>
                </v-avatar>
              </div>
              
              <v-card-title class="login-title">
                ເຂົ້າສູ່ລະບົບ
              </v-card-title>
            </div>

            <!-- Form Section -->
            <v-form ref="form" v-model="valid" lazy-validation class="login-form">
              <v-card-text class="form-content">
                <v-text-field
                  v-model="user.phone"
                  type="text"
                  :rules="[(v) => !!v || 'ຈຳເປັນ']"
                  outlined
                  dense
                  label="ເບີໂທ"
                  class="custom-input"
                  prepend-inner-icon="mdi-phone"
                  color="primary"
                  background-color="rgba(255, 255, 255, 0.8)"
                >
                </v-text-field>
                
                <v-text-field
                  v-model="user.password"
                  :rules="[(v) => !!v || 'ຈຳເປັນ']"
                  outlined
                  dense
                  label="ລະຫັດຜ່ານ"
                  :append-icon="show ? 'mdi-eye' : 'mdi-eye-off'"
                  :type="show ? 'text' : 'password'"
                  @click:append="show = !show"
                  class="custom-input"
                  prepend-inner-icon="mdi-lock"
                  color="primary"
                  background-color="rgba(255, 255, 255, 0.8)"
                >
                </v-text-field>
              </v-card-text>
              
              <v-card-actions class="button-section">
                <v-btn
                  color="primary"
                  block
                  large
                  class="login-button"
                  @click="login()"
                  :loading="loading"
                  elevation="8"
                >
                  <v-icon left class="mr-2">mdi-login</v-icon>
                  ເຂົ້າສູ່ລະບົບ
                </v-btn>
              </v-card-actions>
            </v-form>
          </v-card>
        </v-col>
      </v-row>
    </v-container>
  </div>
</template>

<script>
export default {
  name: "LoginPage",
  layout: "Black",
  middleware: "unAuth",
  data() {
    return {
      show: false,
      user: {},
      valid: false,
      loading: false,
    };
  },
  methods: {
    async login() {
      if (this.$refs.form.validate()) {
        this.loading = true;
        try {
          await this.$store.dispatch('auth/signin', this.user);
        } catch (error) {
          console.error('Login error:', error);
        } finally {
          this.loading = false;
        }
      }
    }
  },
};
</script>

<style scoped>
#login-background {
  min-height: 100vh;
  background: url("https://wallpaperaccess.com/full/1739043.jpg") no-repeat center center fixed !important;
  background-size: cover;
  position: relative;
  overflow: hidden;
}

#login-background::before {
  content: '';
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(0, 0, 0, 0.3);
  z-index: 1;
}

.background-overlay {
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: radial-gradient(circle at center, rgba(255, 255, 255, 0.1) 0%, transparent 70%);
  z-index: 2;
}

.login-container {
  position: relative;
  z-index: 3;
  height: 100vh;
  display: flex;
  align-items: center;
  justify-content: center;
}

.login-card {
  background: rgba(255, 255, 255, 0.98) !important;
  backdrop-filter: blur(20px);
  border-radius: 24px !important;
  border: 1px solid rgba(255, 255, 255, 0.3);
  box-shadow: 
    0 25px 50px rgba(0, 0, 0, 0.15),
    0 0 0 1px rgba(255, 255, 255, 0.2),
    inset 0 1px 0 rgba(255, 255, 255, 0.6);
  transition: all 0.3s ease;
  animation: slideUp 0.8s ease-out;
}

.login-card:hover {
  transform: translateY(-5px);
  box-shadow: 
    0 30px 60px rgba(0, 0, 0, 0.2),
    0 0 0 1px rgba(255, 255, 255, 0.4),
    inset 0 1px 0 rgba(255, 255, 255, 0.8);
}

@keyframes slideUp {
  from {
    opacity: 0;
    transform: translateY(40px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

/* Header Section */
.login-header {
  text-align: center;
  padding: 40px 30px 20px;
}

.logo-section {
  margin-bottom: 20px;
}

.logo-avatar {
  border: 5px solid rgba(255, 255, 255, 0.8);
  box-shadow: 
    0 10px 30px rgba(0, 0, 0, 0.2),
    0 0 0 1px rgba(255, 255, 255, 0.3);
  transition: all 0.3s ease;
}

.logo-avatar:hover {
  transform: scale(1.05);
  box-shadow: 
    0 15px 40px rgba(0, 0, 0, 0.25),
    0 0 0 1px rgba(255, 255, 255, 0.5);
}

.brand-title {
  font-size: 2.5rem !important;
  font-weight: 700 !important;
  color: #2c3e50 !important;
  margin: 0 !important;
  text-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
  line-height: 1.2 !important;
}

.brand-subtitle {
  font-size: 1.1rem !important;
  color: #7f8c8d !important;
  margin: 8px 0 20px 0 !important;
  font-weight: 500 !important;
}

.login-title {
  font-size: 1.8rem !important;
  font-weight: 600 !important;
  color: #2c3e50 !important;
  margin: 0 !important;
  text-align: center !important;
  display: flex !important;
  justify-content: center !important;
  align-items: center !important;
  width: 100% !important;
}

/* Form Section */
.form-content {
  padding: 20px 30px !important;
}

.custom-input {
  margin-bottom: 20px;
  transition: all 0.3s ease;
}

.custom-input:hover {
  transform: translateY(-2px);
}

.custom-input :deep(.v-input__slot) {
  border-radius: 16px !important;
  transition: all 0.3s ease;
}

.custom-input :deep(.v-input__slot:hover) {
  box-shadow: 0 4px 15px rgba(0, 0, 0, 0.1);
}

.custom-input :deep(.v-input__slot--focused) {
  box-shadow: 0 0 0 3px rgba(102, 126, 234, 0.2) !important;
}

.custom-input :deep(.v-label) {
  font-weight: 500 !important;
  color: #2c3e50 !important;
}

.custom-input :deep(.v-icon) {
  color: #667eea !important;
}

/* Button Section */
.button-section {
  padding: 20px 30px 40px !important;
}

.login-button {
  height: 56px !important;
  font-size: 1.1rem !important;
  font-weight: 600 !important;
  border-radius: 16px !important;
  text-transform: none !important;
  background: linear-gradient(135deg, #ffd700 0%, #ffed4e 100%) !important;
  transition: all 0.3s ease !important;
  letter-spacing: 1px;
  position: relative;
  overflow: hidden;
  color: #2c3e50 !important;
}

.login-button::before {
  content: '';
  position: absolute;
  top: 0;
  left: -100%;
  width: 100%;
  height: 100%;
  background: linear-gradient(90deg, transparent, rgba(255, 255, 255, 0.2), transparent);
  transition: left 0.5s;
}

.login-button:hover::before {
  left: 100%;
}

.login-button:hover:not(:disabled) {
  transform: translateY(-3px);
  box-shadow: 0 15px 35px rgba(255, 215, 0, 0.4);
}

.login-button:active:not(:disabled) {
  transform: translateY(-1px);
}

.login-button:disabled {
  opacity: 0.7;
  cursor: not-allowed;
  transform: none;
}

/* Responsive Design */
@media (max-width: 768px) {
  .login-header {
    padding: 30px 20px 15px;
  }
  
  .form-content {
    padding: 15px 20px !important;
  }
  
  .button-section {
    padding: 15px 20px 30px !important;
  }
  
  .brand-title {
    font-size: 2rem !important;
  }
  
  .logo-avatar {
    width: 100px !important;
    height: 100px !important;
  }
  
  .login-button {
    height: 50px !important;
    font-size: 1rem !important;
  }
}

@media (max-width: 480px) {
  .login-header {
    padding: 25px 15px 10px;
  }
  
  .form-content {
    padding: 10px 15px !important;
  }
  
  .button-section {
    padding: 10px 15px 25px !important;
  }
  
  .brand-title {
    font-size: 1.8rem !important;
  }
  
  .login-title {
    font-size: 1.5rem !important;
  }
  
  .logo-avatar {
    width: 80px !important;
    height: 80px !important;
  }
  
  .login-button {
    height: 48px !important;
    font-size: 0.95rem !important;
  }
}

/* Custom scrollbar */
::-webkit-scrollbar {
  width: 8px;
}

::-webkit-scrollbar-track {
  background: rgba(255, 255, 255, 0.1);
}

::-webkit-scrollbar-thumb {
  background: rgba(255, 255, 255, 0.3);
  border-radius: 4px;
}

::-webkit-scrollbar-thumb:hover {
  background: rgba(255, 255, 255, 0.5);
}
</style>