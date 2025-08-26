<template>
  <div>
    <!-- Header -->
    <v-card-title class="primary mb-4 white--text">
      <h4>ຈັດການປະເພດສິນຄ້າ</h4>
    </v-card-title>

    <!-- Search and Add Section -->
    <v-row class="mb-4">
      <v-col cols="4">
        <v-text-field
          v-model="searchText"
          label="ຄົ້ນຫາຊື່ປະເພດ"
          outlined
          dense
          clearable
        ></v-text-field>
      </v-col>
      <v-col cols="4">
        <v-select
          v-model="statusFilter"
          :items="statusOptions"
          label="ສະຖານະ"
          outlined
          dense
          clearable
        ></v-select>
      </v-col>
      <v-col cols="4" class="text-end">
        <v-btn color="primary" @click="searchProductTypes">
          <v-icon class="mr-2">mdi-magnify</v-icon> ຄົ້ນຫາ
        </v-btn>
        <v-btn color="success" class="ml-2" @click="openCreateDialog">
          <v-icon class="mr-2">mdi-plus</v-icon> ເພີ່ມປະເພດ
        </v-btn>
      </v-col>
    </v-row>

    <!-- Sorting Section -->
    <v-row class="mb-4">
      <v-col cols="6">
        <v-select
          v-model="sortBy"
          :items="sortOptions"
          label="ຈັດຮຽງຕາມ"
          outlined
          dense
        ></v-select>
      </v-col>
      <v-col cols="6">
        <v-select
          v-model="sortOrder"
          :items="sortOrderOptions"
          label="ລຳດັບ"
          outlined
          dense
        ></v-select>
      </v-col>
    </v-row>

    <!-- Data Table -->
    <v-data-table
      :headers="headers"
      :items="productTypes"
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

      <template #[`item.image`]="{ item }">
        <div>
          <v-avatar size="60" tile>
            <img 
            v-if="item.image"
            crossorigin="anonymous"
              :src="`http://localhost:8080/${item.image}`"
              :alt="item.title"
            />
            <v-icon v-else size="30">mdi-image-off</v-icon>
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

      <template #[`item.description`]="{ item }">
        <div style="max-width: 200px;">
          <span v-if="item.description && item.description.length > 50">
            {{ item.description.substring(0, 50) }}...
          </span>
          <span v-else>{{ item.description || '-' }}</span>
        </div>
      </template>

      <template #[`item.createdAt`]="{ item }">
        <div>
          <span>{{ $moment(item.createdAt).format('DD/MM/YYYY') }}</span>
        </div>
      </template>

      <template #[`item.actions`]="{ item }">
        <v-btn color="primary" icon @click="openEditDialog(item)">
          <v-icon>mdi-pencil</v-icon>
        </v-btn>
        <v-btn 
          :color="item.status === 'ACTIVE' ? 'orange' : 'green'" 
          icon 
          @click="openStatusDialog(item)"
        >
          <v-icon>{{ item.status === 'ACTIVE' ? 'mdi-eye-off' : 'mdi-eye' }}</v-icon>
        </v-btn>
        <v-btn color="red" icon @click="openDeleteDialog(item)">
          <v-icon>mdi-delete</v-icon>
        </v-btn>
      </template>
    </v-data-table>

    <!-- Create Dialog -->
    <v-dialog v-model="createDialog" max-width="600px">
      <v-card>
        <v-card-title primary-title>ເພີ່ມປະເພດສິນຄ້າໃໝ່</v-card-title>
        <v-divider></v-divider>

        <v-card-text class="py-4">
          <v-form ref="createForm" v-model="createValid">
            <v-row>
              <v-col cols="12">
                <v-text-field
                  v-model="newProductType.title"
                  :rules="[(v) => !!v || 'ຈຳເປັນ']"
                  label="ຊື່ປະເພດສິນຄ້າ"
                  outlined
                  dense
                ></v-text-field>
              </v-col>
              <v-col cols="12">
                <v-textarea
                  v-model="newProductType.description"
                  label="ຄຳອະທິບາຍ"
                  outlined
                  rows="3"
                ></v-textarea>
              </v-col>
              <v-col cols="12">
                <v-text-field
                  v-model.number="newProductType.sortOrder"
                  :rules="[(v) => v >= 0 || 'ຕ້ອງເປັນຕົວເລກບວກ']"
                  label="ລຳດັບການຈັດຮຽງ"
                  type="number"
                  outlined
                  dense
                ></v-text-field>
              </v-col>
              <v-col cols="12">
                <v-file-input
                  v-model="newProductType.imageFile"
                  :rules="imageRules"
                  label="ຮູບພາບ"
                  accept="image/*"
                  outlined
                  dense
                  prepend-icon="mdi-camera"
                  @change="onImageSelected"
                ></v-file-input>
              </v-col>
              <v-col cols="12" v-if="imagePreview">
                <v-img
                  :src="imagePreview"
                  max-height="200"
                  contain
                ></v-img>
              </v-col>
            </v-row>
          </v-form>
        </v-card-text>
        
        <v-divider></v-divider>
        <v-card-actions>
          <v-spacer></v-spacer>
          <v-btn color="red" outlined dense @click="closeCreateDialog">
            ຍົກເລີກ
          </v-btn>
          <v-btn 
            color="primary" 
            dense 
            dark 
            :disabled="!createValid"
            @click="createProductType"
          >
            ບັນທຶກ
          </v-btn>
        </v-card-actions>
      </v-card>
    </v-dialog>

    <!-- Edit Dialog -->
    <v-dialog v-model="editDialog" max-width="600px">
      <v-card>
        <v-card-title primary-title>ແກ້ໄຂປະເພດສິນຄ້າ</v-card-title>
        <v-divider></v-divider>

        <v-card-text class="py-4">
          <v-form ref="editForm" v-model="editValid">
            <v-row>
              <v-col cols="12">
                <v-text-field
                  v-model="editedProductType.title"
                  :rules="[(v) => !!v || 'ຈຳເປັນ']"
                  label="ຊື່ປະເພດສິນຄ້າ"
                  outlined
                  dense
                ></v-text-field>
              </v-col>
              <v-col cols="12">
                <v-textarea
                  v-model="editedProductType.description"
                  label="ຄຳອະທິບາຍ"
                  outlined
                  rows="3"
                ></v-textarea>
              </v-col>
              <v-col cols="12">
                <v-text-field
                  v-model.number="editedProductType.sortOrder"
                  :rules="[(v) => v >= 0 || 'ຕ້ອງເປັນຕົວເລກບວກ']"
                  label="ລຳດັບການຈັດຮຽງ"
                  type="number"
                  outlined
                  dense
                ></v-text-field>
              </v-col>
              <v-col cols="12" v-if="editedProductType.image">
                <div class="mb-3">
                  <strong>ຮູບພາບປັດຈຸບັນ:</strong>
                  <v-img
                    :src="`http://localhost:8080/${editedProductType.image}`"
                    max-height="150"
                    contain
                    class="mt-2"
                  ></v-img>
                </div>
              </v-col>
              <v-col cols="12">
                <v-file-input
                  v-model="editedProductType.imageFile"
                  :rules="imageRules"
                  label="ຮູບພາບໃໝ່ (ຖ້າຕ້ອງການປ່ຽນ)"
                  accept="image/*"
                  outlined
                  dense
                  prepend-icon="mdi-camera"
                  @change="onEditImageSelected"
                ></v-file-input>
              </v-col>
              <v-col cols="12" v-if="editImagePreview">
                <div class="mb-3">
                  <strong>ຮູບພາບໃໝ່:</strong>
                  <v-img
                    :src="editImagePreview"
                    max-height="150"
                    contain
                    class="mt-2"
                  ></v-img>
                </div>
              </v-col>
            </v-row>
          </v-form>
        </v-card-text>
        
        <v-divider></v-divider>
        <v-card-actions>
          <v-spacer></v-spacer>
          <v-btn color="red" outlined dense @click="closeEditDialog">
            ຍົກເລີກ
          </v-btn>
          <v-btn 
            color="primary" 
            dense 
            dark 
            :disabled="!editValid"
            @click="updateProductType"
          >
            ບັນທຶກ
          </v-btn>
        </v-card-actions>
      </v-card>
    </v-dialog>

    <!-- Status Dialog -->
    <v-dialog v-model="statusDialog" max-width="500px">
      <v-card>
        <v-card-title primary-title>
          {{ selectedProductType?.status === 'ACTIVE' ? 'ປິດການໃຊ້ງານປະເພດສິນຄ້າ' : 'ເປີດການໃຊ້ງານປະເພດສິນຄ້າ' }}
        </v-card-title>
        <v-divider></v-divider>

        <v-card-text class="d-flex justify-center py-10">
          {{ selectedProductType?.status === 'ACTIVE' 
            ? 'ທ່ານຕ້ອງການປິດການໃຊ້ງານປະເພດສິນຄ້ານີ້ບໍ?' 
            : 'ທ່ານຕ້ອງການເປີດການໃຊ້ງານປະເພດສິນຄ້ານີ້ບໍ?' 
          }}
        </v-card-text>
        <v-divider></v-divider>
        <v-card-actions>
          <v-spacer></v-spacer>
          <v-btn color="red" outlined dense @click="statusDialog = false">
            ຍົກເລີກ
          </v-btn>
          <v-btn color="primary" dense dark @click="updateProductTypeStatus">
            ບັນທຶກ
          </v-btn>
        </v-card-actions>
      </v-card>
    </v-dialog>

    <!-- Delete Dialog -->
    <v-dialog v-model="deleteDialog" max-width="500px">
      <v-card>
        <v-card-title primary-title class="red--text">ລົບປະເພດສິນຄ້າ</v-card-title>
        <v-divider></v-divider>

        <v-card-text class="d-flex justify-center py-10">
          ທ່ານຕ້ອງການລົບປະເພດສິນຄ້ານີ້ບໍ? ການດຳເນີນການນີ້ບໍ່ສາມາດຍົກເລີກໄດ້!
        </v-card-text>
        <v-divider></v-divider>
        <v-card-actions>
          <v-spacer></v-spacer>
          <v-btn color="grey" outlined dense @click="deleteDialog = false">
            ຍົກເລີກ
          </v-btn>
          <v-btn color="red" dense dark @click="deleteProductType">
            ລົບ
          </v-btn>
        </v-card-actions>
      </v-card>
    </v-dialog>
  </div>
</template>

<script>
export default {
  name: "ProductTypeManagement",
  data() {
    return {
      // Dialog states
      createDialog: false,
      editDialog: false,
      statusDialog: false,
      deleteDialog: false,
      
      // Form validation
      createValid: false,
      editValid: false,
      
      // Selected item
      selectedProductType: null,
      editedProductType: {},
      
      // New item form
      newProductType: {
        title: '',
        description: '',
        sortOrder: 0,
        imageFile: null
      },
      
      // Image handling
      imagePreview: null,
      editImagePreview: null,
      imageRules: [
        v => !v || v.size < 5000000 || 'ຮູບພາບຕ້ອງມີຂະໜາດນ້ອຍກວ່າ 5MB'
      ],
      
      // Search and filters
      searchText: '',
      statusFilter: '',
      sortBy: 'sortOrder',
      sortOrder: 'ASC',
      
      // Pagination
      currentPage: 1,
      itemsPerPage: 10,
      pageCount: 0,
      totalCount: 0,
      
      // Options
      statusOptions: [
        { text: 'ໃຊ້ງານ', value: 'ACTIVE' },
        { text: 'ປິດໃຊ້ງານ', value: 'INACTIVE' }
      ],
      
      sortOptions: [
        { text: 'ລຳດັບການຈັດຮຽງ', value: 'sortOrder' },
        { text: 'ຊື່ປະເພດ', value: 'title' },
        { text: 'ວັນທີ່ສ້າງ', value: 'createdAt' },
        { text: 'ສະຖານະ', value: 'status' }
      ],
      
      sortOrderOptions: [
        { text: 'ຈາກໜ້ອຍໄປຫາຫຼາຍ', value: 'ASC' },
        { text: 'ຈາກຫຼາຍໄປຫາໜ້ອຍ', value: 'DESC' }
      ],
      
      // Table headers
      headers: [
        { text: 'ລຳດັບ', value: 'idx', sortable: false },
        { text: 'ຮູບພາບ', value: 'image', sortable: false },
        { text: 'ຊື່ປະເພດ', value: 'title' },
        { text: 'ຄຳອະທິບາຍ', value: 'description', sortable: false },
        { text: 'ລຳດັບຈັດຮຽງ', value: 'sortOrder' },
        { text: 'ສະຖານະ', value: 'status' },
        { text: 'ວັນທີ່ສ້າງ', value: 'createdAt' },
        { text: 'ຈັດການ', value: 'actions', sortable: false }
      ]
    }
  },
  
  computed: {
    productTypes() {
      return this.$store.state.productType.productTypes || []
    },
    loading() {
      return this.$store.state.productType.loading
    }
  },
  
  watch: {
    currentPage() {
      this.loadProductTypes()
    },
    itemsPerPage() {
      this.currentPage = 1
      this.loadProductTypes()
    },
    statusFilter() {
      this.currentPage = 1
      this.loadProductTypes()
    },
    sortBy() {
      this.currentPage = 1
      this.loadProductTypes()
    },
    sortOrder() {
      this.currentPage = 1
      this.loadProductTypes()
    }
  },
  
  mounted() {
    this.loadProductTypes()
  },
  
  methods: {
    async loadProductTypes() {
      const params = {
        page: this.currentPage,
        limit: this.itemsPerPage,
        sortBy: this.sortBy,
        sortOrder: this.sortOrder
      }
      
      if (this.statusFilter) params.status = this.statusFilter
      if (this.searchText) params.search = this.searchText
      
      const result = await this.$store.dispatch('productType/getAllProductTypes', params)
      if (result) {
        this.totalCount = result.totalCount
      }
    },
    
    searchProductTypes() {
      this.currentPage = 1
      this.loadProductTypes()
    },
    
    // Status helpers
    getStatusColor(status) {
      return status === 'ACTIVE' ? 'green' : 'orange'
    },
    
    getStatusText(status) {
      return status === 'ACTIVE' ? 'ໃຊ້ງານ' : 'ປິດໃຊ້ງານ'
    },
    
    // Image handling
    onImageSelected(file) {
      if (file) {
        const reader = new FileReader()
        reader.onload = (e) => {
          this.imagePreview = e.target.result
        }
        reader.readAsDataURL(file)
      } else {
        this.imagePreview = null
      }
    },
    
    onEditImageSelected(file) {
      if (file) {
        const reader = new FileReader()
        reader.onload = (e) => {
          this.editImagePreview = e.target.result
        }
        reader.readAsDataURL(file)
      } else {
        this.editImagePreview = null
      }
    },
    
    // Dialog openers
    openCreateDialog() {
      this.newProductType = {
        title: '',
        description: '',
        sortOrder: 0,
        imageFile: null
      }
      this.imagePreview = null
      this.createDialog = true
    },
    
    openEditDialog(productType) {
      this.selectedProductType = productType
      this.editedProductType = { ...productType, imageFile: null }
      this.editImagePreview = null
      this.editDialog = true
    },
    
    openStatusDialog(productType) {
      this.selectedProductType = productType
      this.statusDialog = true
    },
    
    openDeleteDialog(productType) {
      this.selectedProductType = productType
      this.deleteDialog = true
    },
    
    // Dialog closers
    closeCreateDialog() {
      this.createDialog = false
      this.imagePreview = null
      this.newProductType = {
        title: '',
        description: '',
        sortOrder: 0,
        imageFile: null
      }
    },
    
    closeEditDialog() {
      this.editDialog = false
      this.editImagePreview = null
      this.selectedProductType = null
      this.editedProductType = {}
    },
    
    // Actions
    async createProductType() {
      if (this.$refs.createForm.validate()) {
        const formData = new FormData()
        formData.append('title', this.newProductType.title)
        formData.append('description', this.newProductType.description || '')
        formData.append('sortOrder', this.newProductType.sortOrder)
        
        if (this.newProductType.imageFile) {
          formData.append('image', this.newProductType.imageFile)
        }
        
        await this.$store.dispatch('productType/createProductType', formData)
        this.loadProductTypes()
        this.closeCreateDialog()
      }
    },
    
    async updateProductType() {
      if (this.$refs.editForm.validate()) {
        const formData = new FormData()
        formData.append('title', this.editedProductType.title)
        formData.append('description', this.editedProductType.description || '')
        formData.append('sortOrder', this.editedProductType.sortOrder)
        
        if (this.editedProductType.imageFile) {
          formData.append('image', this.editedProductType.imageFile)
        }
        
        await this.$store.dispatch('productType/updateProductType', {
          id: this.selectedProductType.id,
          data: formData
        })
        
        this.loadProductTypes()
        this.closeEditDialog()
      }
    },
    
    async updateProductTypeStatus() {
      const newStatus = this.selectedProductType.status === 'ACTIVE' ? 'INACTIVE' : 'ACTIVE'
      
      await this.$store.dispatch('productType/updateProductTypeStatus', {
        id: this.selectedProductType.id,
        status: newStatus
      })
      
      this.loadProductTypes()
      this.statusDialog = false
      this.selectedProductType = null
    },
    
    async deleteProductType() {
      await this.$store.dispatch('productType/deleteProductType', this.selectedProductType.id)
      this.loadProductTypes()
      this.deleteDialog = false
      this.selectedProductType = null
    }
  }
}
</script>