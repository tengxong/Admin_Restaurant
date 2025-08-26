<template>
  <div>
    <!-- Header -->
    <h4 class="pb-2">ຈັດການລຸກຄ້າ</h4>

    <!-- Search and Add Section -->
    <v-row class="mb-4">
      <v-col cols="8">
        <v-text-field
          v-model="search"
          label="ຄົ້ນຫາຊື່ ຫຼື ເບີໂທ"
          outlined
          dense
          clearable
          prepend-inner-icon="mdi-magnify"
          @input="searchCustomers"
        ></v-text-field>
      </v-col>
      <v-col cols="4" class="text-end">
        <v-btn color="success" @click="openCreateDialog">
          <v-icon class="mr-2">mdi-plus</v-icon> ເພີ່ມລຸກຄ້າ
        </v-btn>
      </v-col>
    </v-row>

    <!-- Filters -->
    <v-row class="mb-4">
      <v-col cols="3">
        <v-select
          v-model="statusFilter"
          :items="statusOptions"
          label="ສະຖານະ"
          outlined
          dense
          clearable
        ></v-select>
      </v-col>
      <v-col cols="3">
        <v-select
          v-model="genderFilter"
          :items="genderOptions"
          label="ເພດ"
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
    <div v-if="customers?.length <= 0 && !loading">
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
        :items="customers"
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
                :src="getAvatarUrl(item.avatar)"
                :alt="item.username"
              />
            </v-avatar>
          </div>
        </template>

        <template #[`item.status`]="{ item }">
          <div>
            <v-chip :color="getStatusColor(item.status)" text-color="white" small>
              {{ getStatusText(item.status) }}
            </v-chip>
          </div>
        </template>

        <template #[`item.gender`]="{ item }">
          <div>
            <v-chip
              :color="item.gender === 'MALE' ? 'blue' : 'pink'"
              text-color="white"
              small
            >
              {{ item.gender === 'MALE' ? 'ຊາຍ' : 'ຍິງ' }}
            </v-chip>
          </div>
        </template>

        <template #[`item.createdAt`]="{ item }">
          <div>
            <span>{{ $moment(item.createdAt).format('DD/MM/YYYY') }}</span>
          </div>
        </template>

        <template #[`item.actions`]="{ item }">
          <v-row no-gutters>
            <v-col cols="12" class="text-center">
              <v-btn color="red" icon @click="openDeleteDialog(item)">
                <v-icon>mdi-delete</v-icon>
              </v-btn>
              <v-btn color="primary" icon @click="openEditDialog(item)">
                <v-icon>mdi-pencil</v-icon>
              </v-btn>
            </v-col>
            <v-col cols="12" class="text-center">
              <v-btn color="purple" icon @click="openResetPasswordDialog(item)">
                <v-icon>mdi-key</v-icon>
              </v-btn>
              <v-btn
                :color="getStatusActionColor(item.status)"
                icon
                @click="openStatusDialog(item)"
              >
                <v-icon>{{ getStatusActionIcon(item.status) }}</v-icon>
              </v-btn>
            </v-col>
          </v-row>
        </template>
      </v-data-table>
    </div>

    <!-- Create Dialog -->
    <v-dialog v-model="createDialog" max-width="900px">
      <v-card>
        <v-card-title primary-title>ເພີ່ມລຸກຄ້າໃໝ່</v-card-title>
        <v-divider></v-divider>

        <v-card-text class="py-4">
          <v-form ref="createForm" v-model="createValid">
            <v-row>
              <!-- Avatar Upload Section -->
              <v-col cols="12" class="text-center">
                <div class="mb-4">
                  <v-avatar size="120" class="mb-4">
                    <v-icon v-if="!newCustomerAvatarPreview" size="60">mdi-account</v-icon>
                    <img v-else :src="newCustomerAvatarPreview" alt="Preview" />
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
                    v-if="newCustomerAvatarPreview" 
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
                  v-model="newCustomer.username"
                  :rules="[(v) => !!v || 'ຈຳເປັນ']"
                  label="ຊື່ລຸກຄ້າ"
                  outlined
                  dense
                ></v-text-field>
              </v-col>
              <v-col cols="12" sm="6">
                <v-text-field
                  v-model="newCustomer.phone"
                  :rules="[(v) => !!v || 'ຈຳເປັນ']"
                  label="ເບີໂທ"
                  outlined
                  dense
                ></v-text-field>
              </v-col>
              <v-col cols="12" sm="6">
                <v-text-field
                  v-model="newCustomer.email"
                  label="ອີເມວ"
                  outlined
                  dense
                ></v-text-field>
              </v-col>
              <v-col cols="12" sm="6">
                <v-text-field
                  v-model="newCustomer.password"
                  :rules="[
                    (v) => !!v || 'ຈຳເປັນ',
                    (v) =>
                      v.length >= 3 || 'ລະຫັດຜ່ານຕ້ອງມີຢ່າງໜ້ອຍ 3 ໂຕອັກສອນ',
                  ]"
                  label="ລະຫັດຜ່ານ"
                  type="password"
                  outlined
                  dense
                ></v-text-field>
              </v-col>
              <v-col cols="12" sm="6">
                <v-select
                  v-model="newCustomer.gender"
                  :items="genderCreateOptions"
                  :rules="[(v) => !!v || 'ຈຳເປັນ']"
                  label="ເພດ"
                  outlined
                  dense
                ></v-select>
              </v-col>
              <v-col cols="12" sm="6">
                <v-text-field
                  v-model="newCustomer.dateOfBirth"
                  label="ວັນເດືອນປີເກີດ"
                  type="date"
                  outlined
                  dense
                ></v-text-field>
              </v-col>
              <v-col cols="12">
                <v-textarea
                  v-model="newCustomer.address"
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
            @click="createCustomer"
          >
            ບັນທຶກ
          </v-btn>
        </v-card-actions>
      </v-card>
    </v-dialog>

    <!-- Edit Dialog -->
    <v-dialog v-model="editDialog" max-width="900px">
      <v-card>
        <v-card-title primary-title>ແກ້ໄຂຂໍ້ມູນລຸກຄ້າ</v-card-title>
        <v-divider></v-divider>

        <v-card-text class="py-4">
          <v-form ref="editForm" v-model="editValid">
            <v-row>
              <!-- Avatar Upload Section -->
              <v-col cols="12" class="text-center">
                <div class="mb-4">
                  <v-avatar size="120" class="mb-4">
                    <v-icon v-if="!editAvatarPreview && !editedCustomer.avatar" size="60">mdi-account</v-icon>
                    <img 
                      v-else 
                      :src="editAvatarPreview || getAvatarUrl(editedCustomer.avatar)" 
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
                    v-if="editAvatarPreview || editedCustomer.avatar" 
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
                  v-model="editedCustomer.username"
                  :rules="[(v) => !!v || 'ຈຳເປັນ']"
                  label="ຊື່ລຸກຄ້າ"
                  outlined
                  dense
                ></v-text-field>
              </v-col>
              <v-col cols="12" sm="6">
                <v-text-field
                  v-model="editedCustomer.phone"
                  :rules="[(v) => !!v || 'ຈຳເປັນ']"
                  label="ເບີໂທ"
                  outlined
                  dense
                ></v-text-field>
              </v-col>
              <v-col cols="12" sm="6">
                <v-text-field
                  v-model="editedCustomer.email"
                  :rules="[(v) => !!v || 'ຈຳເປັນ']"
                  label="ອີເມວ"
                  outlined
                  dense
                ></v-text-field>
              </v-col>
              <v-col cols="12" sm="6">
                <v-select
                  v-model="editedCustomer.gender"
                  :items="genderCreateOptions"
                  :rules="[(v) => !!v || 'ຈຳເປັນ']"
                  label="ເພດ"
                  outlined
                  dense
                ></v-select>
              </v-col>
              <v-col cols="12" sm="6">
                <v-text-field
                  v-model="editedCustomer.dateOfBirth"
                  :rules="[(v) => !!v || 'ຈຳເປັນ']"
                  label="ວັນເດືອນປີເກີດ"
                  type="date"
                  outlined
                  dense
                ></v-text-field>
              </v-col>
              <v-col cols="12">
                <v-textarea
                  v-model="editedCustomer.address"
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
            @click="updateCustomer"
          >
            ບັນທຶກ
          </v-btn>
        </v-card-actions>
      </v-card>
    </v-dialog>

    <!-- Reset Password Dialog -->
    <v-dialog v-model="resetPasswordDialog" max-width="500px">
      <v-card>
        <v-card-title primary-title>ປ່ຽນລະຫັດຜ່ານລຸກຄ້າ</v-card-title>
        <v-divider></v-divider>

        <v-card-text class="py-4">
          <v-form ref="resetPasswordForm" v-model="resetPasswordValid">
            <div class="mb-4">
              <strong>ລຸກຄ້າ:</strong> {{ selectedCustomer?.username }}<br />
              <strong>ເບີໂທ:</strong> {{ selectedCustomer?.phone }}
            </div>
            <v-text-field
              v-model="newPassword"
              :rules="[
                (v) => !!v || 'ຈຳເປັນ',
                (v) => v.length >= 3 || 'ລະຫັດຜ່ານຕ້ອງມີຢ່າງໜ້ອຍ 3 ໂຕອັກສອນ',
              ]"
              label="ລະຫັດຜ່ານໃໝ່"
              type="password"
              outlined
              dense
            ></v-text-field>
            <v-text-field
              v-model="confirmPassword"
              :rules="[
                (v) => !!v || 'ຈຳເປັນ',
                (v) => v === newPassword || 'ລະຫັດຜ່ານບໍ່ຕົງກັນ',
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
          <v-btn
            color="red"
            outlined
            dense
            @click="resetPasswordDialog = false"
          >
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
          {{ getStatusDialogTitle(selectedCustomer?.status) }}
        </v-card-title>
        <v-divider></v-divider>

        <v-card-text class="d-flex justify-center py-10">
          {{ getStatusDialogMessage(selectedCustomer?.status) }}
        </v-card-text>
        <v-divider></v-divider>
        <v-card-actions>
          <v-spacer></v-spacer>
          <v-btn color="red" outlined dense @click="statusDialog = false">
            ຍົກເລີກ
          </v-btn>
          <v-btn color="primary" dense dark @click="updateCustomerStatus">
            ບັນທຶກ
          </v-btn>
        </v-card-actions>
      </v-card>
    </v-dialog>

    <!-- Delete Dialog -->
    <v-dialog v-model="deleteDialog" max-width="500px">
      <v-card>
        <v-card-title primary-title class="red--text">ລົບລຸກຄ້າ</v-card-title>
        <v-divider></v-divider>

        <v-card-text class="d-flex justify-center py-10">
          ທ່ານຕ້ອງການລົບລຸກຄ້າຄົນນີ້ບໍ? ການດຳເນີນການນີ້ບໍ່ສາມາດຍົກເລີກໄດ້!
        </v-card-text>
        <v-divider></v-divider>
        <v-card-actions>
          <v-spacer></v-spacer>
          <v-btn color="grey" outlined dense @click="deleteDialog = false">
            ຍົກເລີກ
          </v-btn>
          <v-btn color="red" dense dark @click="deleteCustomer"> ລົບ </v-btn>
        </v-card-actions>
      </v-card>
    </v-dialog>
  </div>
</template>

<script>
export default {
  name: 'CustomerManagement',
  data() {
    return {
      // Dialog states
      createDialog: false,
      editDialog: false,
      resetPasswordDialog: false,
      statusDialog: false,
      deleteDialog: false,

      // Loading states
      createLoading: false,
      updateLoading: false,

      // Form validation
      createValid: false,
      editValid: false,
      resetPasswordValid: false,

      // Selected customer
      selectedCustomer: null,
      editedCustomer: {},

      // Avatar handling
      newCustomerAvatar: null,
      newCustomerAvatarPreview: null,
      editAvatar: null,
      editAvatarPreview: null,

      // New customer form
      newCustomer: {
        username: '',
        phone: '',
        email: '',
        password: '',
        gender: '',
        dateOfBirth: '',
        address: '',
      },

      // Password reset
      newPassword: '',
      confirmPassword: '',

      // Search and filters
      search: '',
      statusFilter: '',
      genderFilter: '',
      sortBy: 'username',
      sortOrder: 'ASC',

      // Pagination
      currentPage: 1,
      itemsPerPage: 10,
      pageCount: 0,
      totalCount: 0,

      // Options
      statusOptions: [
        { text: 'ໃຊ້ງານ', value: 'ACTIVE' },
        { text: 'ປິດໃຊ້ງານ', value: 'INACTIVE' },
        { text: 'ຖືກບລັອກ', value: 'BLOCKED' },
      ],

      genderOptions: [
        { text: 'ຊາຍ', value: 'MALE' },
        { text: 'ຍິງ', value: 'FEMALE' },
      ],

      genderCreateOptions: [
        { text: 'ຊາຍ', value: 'MALE' },
        { text: 'ຍິງ', value: 'FEMALE' },
      ],

      sortOptions: [
        { text: 'ຊື່', value: 'username' },
        { text: 'ເບີໂທ', value: 'phone' },
        { text: 'ວັນທີ່ສ້າງ', value: 'createdAt' },
      ],

      sortOrderOptions: [
        { text: 'ຈາກໜ້ອຍໄປຫາຫຼາຍ', value: 'ASC' },
        { text: 'ຈາກຫຼາຍໄປຫາໜ້ອຍ', value: 'DESC' },
      ],

      // Table headers
      headers: [
        { text: 'ລຳດັບ', value: 'idx', sortable: false },
        { text: 'ຮູບ', value: 'avatar', sortable: false },
        { text: 'ຊື່', value: 'username' },
        { text: 'ເບີໂທ', value: 'phone' },
        { text: 'ອີເມວ', value: 'email' },
        { text: 'ເພດ', value: 'gender' },
        { text: 'ທີ່ຢູ່', value: 'address' },
        { text: 'ສະຖານະ', value: 'status' },
        { text: 'ວັນທີ່ສ້າງ', value: 'createdAt' },
        { text: 'ຈັດການ', value: 'actions', sortable: false },
      ],
    }
  },

  computed: {
    customers() {
      return this.$store.state.customer.customers || []
    },
    loading() {
      return this.$store.state.customer.loading
    },
  },

  watch: {
    currentPage() {
      this.loadCustomers()
    },
    itemsPerPage() {
      this.currentPage = 1
      this.loadCustomers()
    },
    statusFilter() {
      this.currentPage = 1
      this.loadCustomers()
    },
    genderFilter() {
      this.currentPage = 1
      this.loadCustomers()
    },
    sortBy() {
      this.currentPage = 1
      this.loadCustomers()
    },
    sortOrder() {
      this.currentPage = 1
      this.loadCustomers()
    },
  },

  mounted() {
    this.loadCustomers()
  },

  methods: {
    async loadCustomers() {
      const params = {
        page: this.currentPage,
        limit: this.itemsPerPage,
        sortBy: this.sortBy,
        sortOrder: this.sortOrder,
      }

      if (this.statusFilter) params.status = this.statusFilter
      if (this.genderFilter) params.gender = this.genderFilter
      if (this.search) {
        params.search = this.search
      }

      const result = await this.$store.dispatch(
        'customer/getAllCustomers',
        params
      )
      if (result && result.totalCount !== undefined) {
        this.totalCount = result.totalCount
      }
    },

    searchCustomers() {
      this.currentPage = 1
      this.loadCustomers()
    },

    // Avatar handling methods
    onCreateAvatarChange(event) {
      const file = event.target.files[0]
      if (file) {
        this.newCustomerAvatar = file
        const reader = new FileReader()
        reader.onload = (e) => {
          this.newCustomerAvatarPreview = e.target.result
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
      this.newCustomerAvatar = null
      this.newCustomerAvatarPreview = null
      this.$refs.createAvatarInput.value = ''
    },

    removeEditAvatar() {
      this.editAvatar = null
      this.editAvatarPreview = null
      this.editedCustomer.avatar = null
      this.$refs.editAvatarInput.value = ''
    },

    getAvatarUrl(avatar) {
      if (!avatar) return null
      if (avatar.startsWith('http')) {
        return avatar
      }
      return `http://localhost:8080/${avatar}`
    },

    // Status helpers
    getStatusColor(status) {
      const colors = {
        ACTIVE: 'green',
        INACTIVE: 'orange',
        BLOCKED: 'red',
      }
      return colors[status] || 'grey'
    },

    getStatusText(status) {
      const statusTexts = {
        ACTIVE: 'ໃຊ້ງານ',
        INACTIVE: 'ປິດໃຊ້ງານ',
        BLOCKED: 'ຖືກບລັອກ',
      }
      return statusTexts[status] || status
    },

    getStatusActionColor(status) {
      if (status === 'ACTIVE') return 'orange'
      if (status === 'BLOCKED') return 'green'
      return 'blue'
    },

    getStatusActionIcon(status) {
      if (status === 'ACTIVE') return 'mdi-lock'
      if (status === 'BLOCKED') return 'mdi-lock-open'
      return 'mdi-account-check'
    },

    getStatusDialogTitle(status) {
      if (status === 'ACTIVE') return 'ບລັອກລຸກຄ້າ'
      if (status === 'BLOCKED') return 'ປົດບລັອກລຸກຄ້າ'
      return 'ເປີດລຸກຄ້າ'
    },

    getStatusDialogMessage(status) {
      if (status === 'ACTIVE') return 'ທ່ານຕ້ອງການບລັອກລຸກຄ້າຄົນນີ້ບໍ?'
      if (status === 'BLOCKED') return 'ທ່ານຕ້ອງການປົດບລັອກລຸກຄ້າຄົນນີ້ບໍ?'
      return 'ທ່ານຕ້ອງການເປີດລຸກຄ້າຄົນນີ້ບໍ?'
    },

    // Dialog openers
    openCreateDialog() {
      this.newCustomer = {
        username: '',
        phone: '',
        email: '',
        password: '',
        gender: '',
        dateOfBirth: '',
        address: '',
      }
      this.newCustomerAvatar = null
      this.newCustomerAvatarPreview = null
      this.createDialog = true
    },

    openEditDialog(customer) {
      this.selectedCustomer = customer
      this.editedCustomer = { ...customer }
      this.editAvatar = null
      this.editAvatarPreview = null
      this.editDialog = true
    },

    openResetPasswordDialog(customer) {
      this.selectedCustomer = customer
      this.newPassword = ''
      this.confirmPassword = ''
      this.resetPasswordDialog = true
    },

    openStatusDialog(customer) {
      this.selectedCustomer = customer
      this.statusDialog = true
    },

    openDeleteDialog(customer) {
      this.selectedCustomer = customer
      this.deleteDialog = true
    },

    // Actions
    async createCustomer() {
      if (this.$refs.createForm.validate()) {
        this.createLoading = true
        try {
          const formData = new FormData()
          
          // Add all customer data to FormData
          Object.keys(this.newCustomer).forEach(key => {
            if (this.newCustomer[key] !== null && this.newCustomer[key] !== undefined && this.newCustomer[key] !== '') {
              formData.append(key, this.newCustomer[key])
            }
          })

          // Add avatar if selected
          if (this.newCustomerAvatar) {
            formData.append('avatar', this.newCustomerAvatar)
          }

          await this.$store.dispatch('customer/createCustomer', formData)
          this.loadCustomers()
          this.createDialog = false
          this.newCustomer = {
            username: '',
            phone: '',
            email: '',
            password: '',
            gender: '',
            dateOfBirth: '',
            address: '',
          }
          this.newCustomerAvatar = null
          this.newCustomerAvatarPreview = null
        } finally {
          this.createLoading = false
        }
      }
    },

    async updateCustomer() {
      if (this.$refs.editForm.validate()) {
        this.updateLoading = true
        try {
          const formData = new FormData()
          
          // Add all customer data to FormData
          Object.keys(this.editedCustomer).forEach(key => {
            if (this.editedCustomer[key] !== null && this.editedCustomer[key] !== undefined) {
              formData.append(key, this.editedCustomer[key])
            }
          })

          // Add avatar if selected
          if (this.editAvatar) {
            formData.append('avatar', this.editAvatar)
          }

          await this.$store.dispatch('customer/updateCustomer', {
            id: this.selectedCustomer.id,
            formData
          })
          this.loadCustomers()
          this.editDialog = false
          this.selectedCustomer = null
          this.editedCustomer = {}
          this.editAvatar = null
          this.editAvatarPreview = null
        } finally {
          this.updateLoading = false
        }
      }
    },

    async resetPassword() {
      if (this.$refs.resetPasswordForm.validate()) {
        await this.$store.dispatch('customer/resetPassword', {
          phone: this.selectedCustomer.phone,
          newPassword: this.newPassword,
        })
        this.resetPasswordDialog = false
        this.selectedCustomer = null
        this.newPassword = ''
        this.confirmPassword = ''
      }
    },

    async updateCustomerStatus() {
      let newStatus = 'ACTIVE'
      if (this.selectedCustomer.status === 'ACTIVE') {
        newStatus = 'BLOCKED'
      } else if (this.selectedCustomer.status === 'BLOCKED') {
        newStatus = 'ACTIVE'
      } else {
        newStatus = 'ACTIVE'
      }

      await this.$store.dispatch('customer/updateCustomerStatus', {
        id: this.selectedCustomer.id,
        status: newStatus,
      })

      this.loadCustomers()
      this.statusDialog = false
      this.selectedCustomer = null
    },

    async deleteCustomer() {
      await this.$store.dispatch(
        'customer/deleteCustomer',
        this.selectedCustomer.id
      )
      this.loadCustomers()
      this.deleteDialog = false
      this.selectedCustomer = null
    },
  },
}
</script>