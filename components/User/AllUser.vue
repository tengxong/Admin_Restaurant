<template>
  <div>
    <div class="my-5">
      <!-- Search Section -->
      <v-row class="mb-4">
        <v-col cols="3">
          <v-text-field
            v-model="searchName"
            label="ຄົ້ນຫາຊື່"
            outlined
            dense
            clearable
          ></v-text-field>
        </v-col>
        <v-col cols="3">
          <v-text-field
            v-model="searchPhone"
            label="ຄົ້ນຫາເບີໂທ"
            outlined
            dense
            clearable
          ></v-text-field>
        </v-col>
        <v-col cols="6" class="text-end">
          <v-btn color="primary elevation-0" @click="searchEmployees"> 
            <v-icon>mdi-magnify</v-icon> ຄົ້ນຫາ
          </v-btn>
          <v-btn color="success" class="ml-2" @click="openCreateDialog">
            <v-icon>mdi-plus</v-icon> ເພີ່ມ
          </v-btn>
        </v-col>
      </v-row>

      <!-- Filters Section -->
      <v-row class="mb-4">
        <v-col cols="3">
          <v-select
            v-model="statusFilter"
            :items="statusFilterOptions"
            label="ສະຖານະ"
            outlined
            dense
            clearable
          ></v-select>
        </v-col>
        <v-col cols="3">
          <v-select
            v-model="roleFilter"
            :items="roleFilterOptions"
            label="ຕຳແໜ່ງ"
            outlined
            dense
            clearable
          ></v-select>
        </v-col>
        <v-col cols="3">
          <v-select
            v-model="sortBy"
            :items="sortOptions"
            label="ຈັດຮຽງຕາມ"
            outlined
            dense
          ></v-select>
        </v-col>
        <v-col cols="3">
          <v-select
            v-model="sortOrder"
            :items="sortOrderOptions"
            label="ລຳດັບ"
            outlined
            dense
          ></v-select>
        </v-col>
      </v-row>
      
      <!-- Empty State -->
      <div v-if="employees?.length <= 0 && !loading">
        <v-card>
          <v-card-text>
            <v-data-table
              :headers="headers"
              sort-by="index"
              hide-default-footer
              no-data-text=""
              :header-props="{ sortIcon: null }"
            >
            </v-data-table>
            <v-row class="justify-center mx-4 mt-4">
              <v-card
                flat
                class=""
                style="font-size: 20px; color: grey; margin-top: 40px"
              >
                <span class="red--text">ຍັງບໍ່ມີຂໍ້ມູນ</span>
              </v-card>
            </v-row>
            <v-skeleton-loader style="margin-top: -125px" class="" type="image">
            </v-skeleton-loader>
          </v-card-text>
        </v-card>
      </div>
      
      <!-- Data Table -->
      <div v-else>
        <v-data-table
          :headers="headers"
          :items="employees"
          :loading="loading"
          :server-items-length="totalCount"
          :page.sync="currentPage"
          :items-per-page.sync="itemsPerPage"
          @page-count="pageCount = $event"
          class="elevation-1"
        >
          <template #[`item.idx`]="{ index }">
            <div>
              {{ (currentPage - 1) * itemsPerPage + index + 1 }}
            </div>
          </template>
          
          <template #[`item.avatar`]="{ item }">
            <div>
              <v-avatar size="40">
                <v-icon v-if="!item.avatar" size="30">mdi-account</v-icon>
                <img
                  v-else
                  :src="`http://localhost:8080/${item.avatar}`"
                  alt="avatar"
                />
              </v-avatar>
            </div>
          </template>

          <template #[`item.status`]="{ item }">
            <div>
              <v-chip
                :color="getStatusColor(item.status)"
                text-color="white"
                small
              >
                {{ getStatusText(item.status) }}
              </v-chip>
            </div>
          </template>
          
          <template #[`item.role`]="{ item }">
            <div>
              <v-chip
                :color="getRoleColor(item.role)"
                text-color="white"
                small
              >
                {{ getRoleText(item.role) }}
              </v-chip>
            </div>
          </template>
          
          <template #[`item.salary`]="{ item }">
            <div>
              {{ formatCurrency(item.salary) }}
            </div>
          </template>
          
          <template #[`item.createdAt`]="{ item }">
            <div>
              <span>{{ $moment(item.createdAt).format('DD/MM/YYYY') }}</span>
            </div>
          </template>
          
          <template #[`item.actions`]="{ item }">
            <v-row no-gutters>
              <v-col cols="12" class="text-end">
               <v-btn color="red" icon @click="openDeleteDialog(item)">
                <v-icon>mdi-delete</v-icon>
              </v-btn>
              <v-btn color="primary" icon @click="openEditDialog(item)">
                <v-icon>mdi-pencil</v-icon>
              </v-btn>
              </v-col>
              <v-col cols="12" class="text-end">
                <v-btn color="purple" icon @click="openResetPasswordDialog(item)">
                <v-icon>mdi-key</v-icon>
              </v-btn>
              <v-btn 
                :color="item.status === 'ACTIVE' ? 'orange' : 'green'" 
                icon 
                @click.stop="openStatusDialog(item)"
              >
                <v-icon>{{ item.status === 'ACTIVE' ? 'mdi-lock' : 'mdi-lock-open' }}</v-icon>
              </v-btn>
              </v-col>
            </v-row>
          </template>
        </v-data-table>
      </div>
    </div>

    <!-- Reset Password Dialog -->
    <v-dialog v-model="resetPasswordDialog" max-width="500px">
      <v-card>
        <v-card-title primary-title>ປ່ຽນລະຫັດຜ່ານພະນັກງານ</v-card-title>
        <v-divider></v-divider>

        <v-card-text class="py-4">
          <v-form ref="resetPasswordForm" v-model="resetPasswordValid">
            <div class="mb-4">
              <strong>ພະນັກງານ:</strong> {{ selectedEmployee?.username }}<br>
              <strong>ເບີໂທ:</strong> {{ selectedEmployee?.phone }}
            </div>
            <v-text-field
              v-model="newPassword"
              :rules="[(v) => !!v || 'ຈຳເປັນ', (v) => v.length >= 3 || 'ລະຫັດຜ່ານຕ້ອງມີຢ່າງໜ້ອຍ 3 ໂຕອັກສອນ']"
              label="ລະຫັດຜ່ານໃໝ່"
              type="password"
              outlined
              dense
            ></v-text-field>
            <v-text-field
              v-model="confirmPassword"
              :rules="[
                (v) => !!v || 'ຈຳເປັນ',
                (v) => v === newPassword || 'ລະຫັດຜ່ານບໍ່ຕົງກັນ'
              ]"
              label="ຢືນຢັນລະຫັດຜ່ານໃໝ່"
              type="password"
              outlined
              dense
            ></v-text-field>
          </v-form>
        </v-card-text>
        
        <v-divider></v-divider>
        <v-card-actions>
          <v-spacer></v-spacer>
          <v-btn color="red" outlined dense @click="resetPasswordDialog = false">
            ຍົກເລີກ
          </v-btn>
          <v-btn 
            color="primary" 
            dense 
            dark 
            :disabled="!resetPasswordValid"
            @click="resetPassword"
          >
            ປ່ຽນລະຫັດຜ່ານ
          </v-btn>
        </v-card-actions>
      </v-card>
    </v-dialog>

    <!-- Status Dialog -->
    <v-dialog v-model="statusDialog" max-width="500px">
      <v-card>
        <v-card-title primary-title> 
          {{ selectedEmployee?.status === 'ACTIVE' ? 'ປິດການໃຊ້ງານພະນັກງານ' : 'ເປີດການໃຊ້ງານພະນັກງານ' }}
        </v-card-title>
        <v-divider></v-divider>

        <v-card-text class="d-flex justify-center py-10">
          {{ selectedEmployee?.status === 'ACTIVE' 
            ? 'ທ່ານຕ້ອງການປິດພະນັກງານຄົນນີ້ບໍ?' 
            : 'ທ່ານຕ້ອງການເປີດພະນັກງານຄົນນີ້ບໍ?' 
          }}
        </v-card-text>
        <v-divider></v-divider>
        <v-card-actions>
          <v-spacer></v-spacer>
          <v-btn color="red" outlined dense @click="statusDialog = false">
            ຍົກເລີກ
          </v-btn>
          <v-btn color="primary" dense dark @click="toggleEmployeeStatus">
            ບັນທຶກ
          </v-btn>
        </v-card-actions>
      </v-card>
    </v-dialog>

    <!-- Create Dialog -->
    <v-dialog v-model="createDialog" max-width="900px">
      <v-card>
        <v-card-title primary-title>ເພີ່ມພະນັກງານໃໝ່</v-card-title>
        <v-divider></v-divider>

        <v-card-text class="py-4">
          <v-form ref="createForm" v-model="createValid">
            <v-row>
              <!-- Avatar Upload Section -->
              <v-col cols="12" class="text-center">
                <div class="mb-4">
                  <v-avatar size="120" class="mb-4">
                    <v-icon v-if="!newEmployeeAvatarPreview" size="60">mdi-account</v-icon>
                    <img v-else :src="newEmployeeAvatarPreview" alt="Preview" />
                  </v-avatar>
                  <br>
                  <input
                    ref="createAvatarInput"
                    type="file"
                    accept="image/*"
                    @change="onCreateAvatarChange"
                    style="display: none"
                  />
                  <v-btn color="primary" outlined @click="$refs.createAvatarInput.click()">
                    <v-icon left>mdi-camera</v-icon>
                    ເລືອກຮູບພາບ
                  </v-btn>
                  <v-btn 
                    v-if="newEmployeeAvatarPreview" 
                    color="red" 
                    outlined 
                    class="ml-2" 
                    @click="removeCreateAvatar"
                  >
                    <v-icon left>mdi-delete</v-icon>
                    ລົບຮູບ
                  </v-btn>
                </div>
              </v-col>
              
              <v-col cols="12" sm="6">
                <v-text-field
                  v-model="newEmployee.username"
                  :rules="[(v) => !!v || 'ຈຳເປັນ']"
                  label="ຊື່ພະນັກງານ"
                  outlined
                  dense
                ></v-text-field>
              </v-col>
              <v-col cols="12" sm="6">
                <v-text-field
                  v-model="newEmployee.phone"
                  :rules="[(v) => !!v || 'ຈຳເປັນ']"
                  label="ເບີໂທ"
                  outlined
                  dense
                ></v-text-field>
              </v-col>
              <v-col cols="12" sm="6">
                <v-text-field
                  v-model="newEmployee.email"
                  label="ອີເມວ"
                  outlined
                  dense
                ></v-text-field>
              </v-col>
              <v-col cols="12" sm="6">
                <v-text-field
                  v-model="newEmployee.password"
                  :rules="[(v) => !!v || 'ຈຳເປັນ', (v) => v.length >= 3 || 'ລະຫັດຜ່ານຕ້ອງມີຢ່າງໜ້ອຍ 3 ໂຕອັກສອນ']"
                  label="ລະຫັດຜ່ານ"
                  type="password"
                  outlined
                  dense
                ></v-text-field>
              </v-col>
              <v-col cols="12" sm="6">
                <v-select
                  v-model="newEmployee.role"
                  :items="roleOptions"
                  :rules="[(v) => !!v || 'ຈຳເປັນ']"
                  label="ສະຖານະ"
                  outlined
                  dense
                ></v-select>
              </v-col>
              <v-col cols="12" sm="6">
                <v-text-field
                  v-model="newEmployee.position"
                  label="ຕຳແໜ່ງງານ"
                  outlined
                  dense
                ></v-text-field>
              </v-col>
              <v-col cols="12" sm="6">
                <v-select
                  v-model="newEmployee.gender"
                  :items="genderOptions"
                  :rules="[(v) => !!v || 'ຈຳເປັນ']"
                  label="ເພດ"
                  outlined
                  dense
                ></v-select>
              </v-col>
              <v-col cols="12" sm="6">
                <v-text-field
                  v-model="newEmployee.dateOfBirth"
                  label="ວັນເດືອນປີເກີດ"
                  type="date"
                  outlined
                  dense
                ></v-text-field>
              </v-col>
              <v-col cols="12" sm="6">
                <v-text-field
                  v-model="newEmployee.salary"
                  label="ເງິນເດືອນ"
                  type="number"
                  outlined
                  dense
                ></v-text-field>
              </v-col>
              <v-col cols="12" sm="6">
                <v-text-field
                  v-model="newEmployee.employmentDate"
                  label="ວັນທີ່ເຂົ້າເຮັດວຽກ"
                  type="date"
                  outlined
                  dense
                ></v-text-field>
              </v-col>
              <v-col cols="12">
                <v-textarea
                  v-model="newEmployee.address"
                  label="ທີ່ຢູ່"
                  outlined
                  rows="3"
                ></v-textarea>
              </v-col>
            </v-row>
          </v-form>
        </v-card-text>
        
        <v-divider></v-divider>
        <v-card-actions>
          <v-spacer></v-spacer>
          <v-btn color="red" outlined dense @click="createDialog = false">
            ຍົກເລີກ
          </v-btn>
          <v-btn 
            color="primary" 
            dense 
            dark 
            :disabled="!createValid"
            :loading="createLoading"
            @click="createEmployee"
          >
            ບັນທຶກ
          </v-btn>
        </v-card-actions>
      </v-card>
    </v-dialog>

    <!-- Edit Dialog -->
    <v-dialog v-model="editDialog" max-width="900px">
      <v-card>
        <v-card-title primary-title>ແກ້ໄຂຂໍ້ມູນພະນັກງານ</v-card-title>
        <v-divider></v-divider>

        <v-card-text class="py-4">
          <v-form ref="editForm" v-model="editValid">
            <v-row>
              <!-- Avatar Upload Section -->
              <v-col cols="12" class="text-center">
                <div class="mb-4">
                  <v-avatar size="120" class="mb-4">
                    <v-icon v-if="!editAvatarPreview && !editedEmployee.avatar" size="60">mdi-account</v-icon>
                    <img 
                      v-else 
                      :src="editAvatarPreview || `http://localhost:8080/${editedEmployee.avatar}`" 
                      alt="Preview" 
                    />
                  </v-avatar>
                  <br>
                  <input
                    ref="editAvatarInput"
                    type="file"
                    accept="image/*"
                    @change="onEditAvatarChange"
                    style="display: none"
                  />
                  <v-btn color="primary" outlined @click="$refs.editAvatarInput.click()">
                    <v-icon left>mdi-camera</v-icon>
                    ປ່ຽນຮູບພາບ
                  </v-btn>
                  <v-btn 
                    v-if="editAvatarPreview || editedEmployee.avatar" 
                    color="red" 
                    outlined 
                    class="ml-2" 
                    @click="removeEditAvatar"
                  >
                    <v-icon left>mdi-delete</v-icon>
                    ລົບຮູບ
                  </v-btn>
                </div>
              </v-col>
              
              <v-col cols="12" sm="6">
                <v-text-field
                  v-model="editedEmployee.username"
                  :rules="[(v) => !!v || 'ຈຳເປັນ']"
                  label="ຊື່ພະນັກງານ"
                  outlined
                  dense
                ></v-text-field>
              </v-col>
              <v-col cols="12" sm="6">
                <v-text-field
                  v-model="editedEmployee.phone"
                  :rules="[(v) => !!v || 'ຈຳເປັນ']"
                  label="ເບີໂທ"
                  outlined
                  dense
                ></v-text-field>
              </v-col>
              <v-col cols="12" sm="6">
                <v-text-field
                  v-model="editedEmployee.email"
                  :rules="[(v) => !!v || 'ຈຳເປັນ']"
                  label="ອີເມວ"
                  outlined
                  dense
                ></v-text-field>
              </v-col>
              <v-col cols="12" sm="6">
                <v-select
                  v-model="editedEmployee.role"
                  :items="roleOptions"
                  :rules="[(v) => !!v || 'ຈຳເປັນ']"
                  label="ຕຳແໜ່ງ"
                  outlined
                  dense
                ></v-select>
              </v-col>
              <v-col cols="12" sm="6">
                <v-text-field
                  v-model="editedEmployee.position"
                  :rules="[(v) => !!v || 'ຈຳເປັນ']"
                  label="ຕຳແໜ່ງງານ"
                  outlined
                  dense
                ></v-text-field>
              </v-col>
              <v-col cols="12" sm="6">
                <v-select
                  v-model="editedEmployee.gender"
                  :items="genderOptions"
                  :rules="[(v) => !!v || 'ຈຳເປັນ']"
                  label="ເພດ"
                  outlined
                  dense
                ></v-select>
              </v-col>
              <v-col cols="12" sm="6">
                <v-text-field
                  v-model="editedEmployee.dateOfBirth"
                  :rules="[(v) => !!v || 'ຈຳເປັນ']"
                  label="ວັນເດືອນປີເກີດ"
                  type="date"
                  outlined
                  dense
                ></v-text-field>
              </v-col>
              <v-col cols="12" sm="6">
                <v-text-field
                  v-model="editedEmployee.salary"
                  :rules="[(v) => !!v || 'ຈຳເປັນ']"
                  label="ເງິນເດືອນ"
                  type="number"
                  outlined
                  dense
                ></v-text-field>
              </v-col>
              <v-col cols="12">
                <v-textarea
                  v-model="editedEmployee.address"
                  :rules="[(v) => !!v || 'ຈຳເປັນ']"
                  label="ທີ່ຢູ່"
                  outlined
                  rows="3"
                ></v-textarea>
              </v-col>
            </v-row>
          </v-form>
        </v-card-text>
        
        <v-divider></v-divider>
        <v-card-actions>
          <v-spacer></v-spacer>
          <v-btn color="red" outlined dense @click="editDialog = false">
            ຍົກເລີກ
          </v-btn>
          <v-btn 
            color="primary" 
            dense 
            dark 
            :disabled="!editValid"
            :loading="updateLoading"
            @click="updateEmployee"
          >
            ບັນທຶກ
          </v-btn>
        </v-card-actions>
      </v-card>
    </v-dialog>

    <!-- Delete Dialog -->
    <v-dialog v-model="deleteDialog" max-width="500px">
      <v-card>
        <v-card-title primary-title class="red--text">ລົບພະນັກງານ</v-card-title>
        <v-divider></v-divider>

        <v-card-text class="d-flex justify-center py-10">
          ທ່ານຕ້ອງການລົບພະນັກງານຄົນນີ້ບໍ? ການດຳເນີນການນີ້ບໍ່ສາມາດຍົກເລີກໄດ້!
        </v-card-text>
        <v-divider></v-divider>
        <v-card-actions>
          <v-spacer></v-spacer>
          <v-btn color="grey" outlined dense @click="deleteDialog = false">
            ຍົກເລີກ
          </v-btn>
          <v-btn color="red" dense dark @click="deleteEmployee">
            ລົບ
          </v-btn>
        </v-card-actions>
      </v-card>
    </v-dialog>
  </div>
</template>

<script>
export default {
  name: "EmployeeManagement",
  data() {
    return {
      // Dialog states
      statusDialog: false,
      editDialog: false,
      createDialog: false,
      deleteDialog: false,
      resetPasswordDialog: false,
      
      // Loading states
      createLoading: false,
      updateLoading: false,
      
      // Form validation
      editValid: false,
      createValid: false,
      resetPasswordValid: false,
      
      // Selected employee
      selectedEmployee: null,
      editedEmployee: {},
      
      // Avatar handling
      newEmployeeAvatar: null,
      newEmployeeAvatarPreview: null,
      editAvatar: null,
      editAvatarPreview: null,
      
      // Password reset
      newPassword: '',
      confirmPassword: '',
      
      // New employee form
      newEmployee: {
        username: '',
        phone: '',
        email: '',
        password: '',
        role: '',
        position: '',
        gender: '',
        dateOfBirth: '',
        salary: '',
        employmentDate: '',
        address: ''
      },
      
      // Search and filters
      searchPhone: '',
      searchName: '',
      statusFilter: '',
      roleFilter: '',
      sortBy: 'username',
      sortOrder: 'ASC',
      
      // Pagination
      currentPage: 1,
      itemsPerPage: 10,
      pageCount: 0,
      totalCount: 0,
      
      // Options
      roleOptions: [
        { text: 'ແອດມິນ', value: 'ADMIN' },
        { text: 'ພະນັກງານ', value: 'EMPLOYEE' }
      ],
      
      genderOptions: [
        { text: 'ຊາຍ', value: 'MALE' },
        { text: 'ຍິງ', value: 'FEMALE' }
      ],
      
      statusFilterOptions: [
        { text: 'ໃຊ້ງານ', value: 'ACTIVE' },
        { text: 'ປິດໃຊ້ງານ', value: 'INACTIVE' },
        { text: 'ໄລ່ອອກ', value: 'TERMINATED' }
      ],
      
      roleFilterOptions: [
        { text: 'ແອດມິນ', value: 'ADMIN' },
        { text: 'ພະນັກງານ', value: 'EMPLOYEE' }
      ],
      
      sortOptions: [
        { text: 'ຊື່', value: 'username' },
        { text: 'ເບີໂທ', value: 'phone' },
        { text: 'ຕຳແໜ່ງ', value: 'role' },
        { text: 'ວັນທີ່ສ້າງ', value: 'createdAt' }
      ],
      
      sortOrderOptions: [
        { text: 'ຈາກໜ້ອຍໄປຫາຫຼາຍ', value: 'ASC' },
        { text: 'ຈາກຫຼາຍໄປຫາໜ້ອຍ', value: 'DESC' }
      ],
      
      // Table headers
      headers: [
        { text: 'ລຳດັບ', value: 'idx', sortable: false },
        { text: 'ຮູບພາບ', value: 'avatar', sortable: false },
        { text: 'ຊື່ພະນັກງານ', value: 'username' },
        { text: 'ເບີໂທ', value: 'phone' },
        { text: 'ອີເມວ', value: 'email' },
        { text: 'ຕຳແໜ່ງ', value: 'role' },
        { text: 'ເງິນເດືອນ', value: 'salary' },
        { text: 'ສະຖານະ', value: 'status' },
        { text: 'ວັນທີ່ສ້າງ', value: 'createdAt' },
        { text: 'ຈັດການ', value: 'actions', sortable: false },
      ],
    }
  },
  
  computed: {
    employees() {
      return this.$store.state.user.employees || []
    },
    loading() {
      return this.$store.state.user.loading
    }
  },
  
  watch: {
    currentPage() {
      this.loadEmployees()
    },
    itemsPerPage() {
      this.currentPage = 1
      this.loadEmployees()
    },
    statusFilter() {
      this.currentPage = 1
      this.loadEmployees()
    },
    roleFilter() {
      this.currentPage = 1
      this.loadEmployees()
    },
    sortBy() {
      this.currentPage = 1
      this.loadEmployees()
    },
    sortOrder() {
      this.currentPage = 1
      this.loadEmployees()
    }
  },

  mounted() {
    this.loadEmployees()
  },

  methods: {
    async loadEmployees() {
      const params = {
        page: this.currentPage,
        limit: this.itemsPerPage,
        sortBy: this.sortBy,
        sortOrder: this.sortOrder
      }
      
      if (this.statusFilter) params.status = this.statusFilter
      if (this.roleFilter) params.role = this.roleFilter
      if (this.searchName || this.searchPhone) {
        params.search = this.searchName || this.searchPhone
      }
      
      const result = await this.$store.dispatch('user/getAllEmployees', params)
      if (result && result.totalCount !== undefined) {
        this.totalCount = result.totalCount
      }
    },

    searchEmployees() {
      this.currentPage = 1
      this.loadEmployees()
    },
    
    // Avatar handling methods
    onCreateAvatarChange(event) {
      const file = event.target.files[0]
      if (file) {
        this.newEmployeeAvatar = file
        const reader = new FileReader()
        reader.onload = (e) => {
          this.newEmployeeAvatarPreview = e.target.result
        }
        reader.readAsDataURL(file)
      }
    },

    onEditAvatarChange(event) {
      const file = event.target.files[0]
      if (file) {
        this.editAvatar = file
        const reader = new FileReader()
        reader.onload = (e) => {
          this.editAvatarPreview = e.target.result
        }
        reader.readAsDataURL(file)
      }
    },

    removeCreateAvatar() {
      this.newEmployeeAvatar = null
      this.newEmployeeAvatarPreview = null
      this.$refs.createAvatarInput.value = ''
    },

    removeEditAvatar() {
      this.editAvatar = null
      this.editAvatarPreview = null
      this.editedEmployee.avatar = null
      this.$refs.editAvatarInput.value = ''
    },
    
    getRoleColor(role) {
      const colors = {
        'ADMIN': 'purple',
        'EMPLOYEE': 'green'
      }
      return colors[role] || 'grey'
    },
    
    getRoleText(role) {
      const roleTexts = {
        'ADMIN': 'ແອດມິນ',
        'EMPLOYEE': 'ພະນັກງານ'
      }
      return roleTexts[role] || role
    },

    getStatusColor(status) {
      const colors = {
        'ACTIVE': 'green',
        'INACTIVE': 'orange',
        'TERMINATED': 'red'
      }
      return colors[status] || 'grey'
    },

    getStatusText(status) {
      const statusTexts = {
        'ACTIVE': 'ໃຊ້ງານ',
        'INACTIVE': 'ປິດໃຊ້ງານ',
        'TERMINATED': 'ໄລ່ອອກ'
      }
      return statusTexts[status] || status
    },
    
    formatCurrency(amount) {
      return new Intl.NumberFormat('lo-LA').format(amount) + ' ກີບ'
    },
    
    // Dialog openers
    openStatusDialog(employee) {
      this.selectedEmployee = employee
      this.statusDialog = true
    },

    openEditDialog(employee) {
      this.selectedEmployee = employee
      this.editedEmployee = { ...employee }
      this.editAvatar = null
      this.editAvatarPreview = null
      this.editDialog = true
    },

    openCreateDialog() {
      this.newEmployee = {
        username: '',
        phone: '',
        email: '',
        password: '',
        role: '',
        position: '',
        gender: '',
        dateOfBirth: '',
        salary: '',
        employmentDate: '',
        address: ''
      }
      this.newEmployeeAvatar = null
      this.newEmployeeAvatarPreview = null
      this.createDialog = true
    },

    openDeleteDialog(employee) {
      this.selectedEmployee = employee
      this.deleteDialog = true
    },

    openResetPasswordDialog(employee) {
      this.selectedEmployee = employee
      this.newPassword = ''
      this.confirmPassword = ''
      this.resetPasswordDialog = true
    },
    
    // Actions
    async toggleEmployeeStatus() {
      const newStatus = this.selectedEmployee.status === 'ACTIVE' ? 'INACTIVE' : 'ACTIVE'
      await this.$store.dispatch('user/updateEmployeeStatus', {
        id: this.selectedEmployee.id,
        status: newStatus
      })
      
      this.loadEmployees()
      this.statusDialog = false
      this.selectedEmployee = null
    },

    async updateEmployee() {
      if (this.$refs.editForm.validate()) {
        this.updateLoading = true
        try {
          const formData1 = new FormData()
          
          // Add all employee data to FormData
          Object.keys(this.editedEmployee).forEach(key => {
            if (this.editedEmployee[key] !== null && this.editedEmployee[key] !== undefined) {
              formData1.append(key, this.editedEmployee[key])
            }
          })

          // Add avatar if selected
          if (this.editAvatar) {
            formData1.append('avatar', this.editAvatar)
          }

          await this.$store.dispatch('user/updateEmployee', {
            id: this.selectedEmployee.id,
            formData: formData1
          })
          
          this.loadEmployees()
          this.editDialog = false
          this.selectedEmployee = null
          this.editedEmployee = {}
          this.editAvatar = null
          this.editAvatarPreview = null
        } finally {
          this.updateLoading = false
        }
      }
    },

    async createEmployee() {
      if (this.$refs.createForm.validate()) {
        this.createLoading = true
        try {
          const formData = new FormData()
          
          // Add all employee data to FormData
          Object.keys(this.newEmployee).forEach(key => {
            if (this.newEmployee[key] !== null && this.newEmployee[key] !== undefined && this.newEmployee[key] !== '') {
              formData.append(key, this.newEmployee[key])
            }
          })

          // Add avatar if selected
          if (this.newEmployeeAvatar) {
            formData.append('avatar', this.newEmployeeAvatar)
          }

          await this.$store.dispatch('user/createEmployee', formData)
          this.loadEmployees()
          this.createDialog = false
          this.newEmployee = {
            username: '',
            phone: '',
            email: '',
            password: '',
            role: '',
            position: '',
            gender: '',
            dateOfBirth: '',
            salary: '',
            employmentDate: '',
            address: ''
          }
          this.newEmployeeAvatar = null
          this.newEmployeeAvatarPreview = null
        } finally {
          this.createLoading = false
        }
      }
    },

    async deleteEmployee() {
      await this.$store.dispatch('user/deleteEmployee', this.selectedEmployee.id)
      this.loadEmployees()
      this.deleteDialog = false
      this.selectedEmployee = null
    },

    async resetPassword() {
      if (this.$refs.resetPasswordForm.validate()) {
        await this.$store.dispatch('user/resetPassword', {
          phone: this.selectedEmployee.phone,
          newPassword: this.newPassword
        })
        
        this.resetPasswordDialog = false
        this.selectedEmployee = null
        this.newPassword = ''
        this.confirmPassword = ''
      }
    }
  },
}
</script>