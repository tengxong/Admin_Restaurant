<template>
  <div>
    <v-card>
      <v-card-title class="primary mb-2 white--text">
        <h4>ແກ້ໄຂຜູ້ສະໜອງ</h4>
      </v-card-title>
      <v-card-text>
        <v-form ref="form" v-model="valid">
          <v-row>
            <!-- Avatar Upload Section -->
            <v-col cols="4">
              <v-card 
                color="#f5f5f5" 
                height="350" 
                class="d-flex justify-center align-center" 
                @click="handleClickUploadImage"
              >
                <v-icon v-if="!displayImage" size="100" color="primary">mdi-image</v-icon>
                <v-img v-else :src="displayImage" alt="avatar" height="350" width="350"></v-img>
              </v-card>
              <v-file-input
                id="picture"
                v-model="newAvatar"
                label="ເລືອກໂລໂກ້ບໍລິສັດໃໝ່"
                outlined
                dense
                class="d-none"
                accept="image/*"
                @change="uploadImage"
              ></v-file-input>
              
              <!-- Current Image Info -->
              <v-alert
                v-if="supplier.avatar && !newAvatar"
                type="info"
                dense
                outlined
                class="mt-2"
              >
                <small>ມີໂລໂກ້ເກົ່າແລ້ວ - ເລືອກໄຟລ໌ໃໝ່ເພື່ອປ່ຽນ</small>
              </v-alert>
            </v-col>
            
            <!-- Form Fields -->
            <v-col cols="8" class="mt-2">
              <v-row>
                <v-col cols="6">
                  <v-text-field
                    v-model="supplier.companyName"
                    :rules="[(v) => !!v || 'ຈຳເປັນ']"
                    label="ຊື່ບໍລິສັດ"
                    outlined
                    dense
                  ></v-text-field>
                </v-col>
                <v-col cols="6">
                  <v-text-field
                    v-model="supplier.username"
                    :rules="[(v) => !!v || 'ຈຳເປັນ']"
                    label="ຊື່ຜູ້ໃຊ້"
                    outlined
                    dense
                  ></v-text-field>
                </v-col>
                <v-col cols="6">
                  <v-text-field
                    v-model="supplier.email"
                    :rules="[
                      (v) => !!v || 'ຈຳເປັນ',
                      (v) => /.+@.+\..+/.test(v) || 'ອີເມວບໍ່ຖືກຕ້ອງ'
                    ]"
                    label="ອີເມວ"
                    outlined
                    dense
                  ></v-text-field>
                </v-col>
                <v-col cols="6">
                  <v-text-field
                    v-model="supplier.phone"
                    :rules="[(v) => !!v || 'ຈຳເປັນ']"
                    label="ເບີໂທບໍລິສັດ"
                    outlined
                    dense
                  ></v-text-field>
                </v-col>
                <v-col cols="6">
                  <v-text-field
                    v-model="supplier.contactPerson"
                    :rules="[(v) => !!v || 'ຈຳເປັນ']"
                    label="ຊື່ຜູ້ຕິດຕໍ່"
                    outlined
                    dense
                  ></v-text-field>
                </v-col>
                <v-col cols="6">
                  <v-text-field
                    v-model="supplier.contactPhone"
                    :rules="[(v) => !!v || 'ຈຳເປັນ']"
                    label="ເບີໂທຜູ້ຕິດຕໍ່"
                    outlined
                    dense
                  ></v-text-field>
                </v-col>
                <v-col cols="6">
                  <v-select
                    v-model="supplier.paymentTerms"
                    :items="paymentTermsOptions"
                    :rules="[(v) => !!v || 'ຈຳເປັນ']"
                    label="ເງື່ອນໄຂການຈ່າຍ"
                    outlined
                    dense
                  ></v-select>
                </v-col>
                <v-col cols="6">
                  <v-select
                    v-model="supplier.status"
                    :items="statusOptions"
                    label="ສະຖານະ"
                    outlined
                    dense
                  ></v-select>
                </v-col>
                <v-col cols="12">
                  <v-textarea
                    v-model="supplier.address"
                    :rules="[(v) => !!v || 'ຈຳເປັນ']"
                    label="ທີ່ຢູ່ບໍລິສັດ"
                    outlined
                    rows="3"
                  ></v-textarea>
                </v-col>
              </v-row>
            </v-col>
          </v-row>
        </v-form>
      </v-card-text>
      
      <v-card-actions>
        <v-spacer></v-spacer>
        <v-btn 
          color="red" 
          outlined 
          @click="$router.back()"
          :disabled="loading"
        >
          <v-icon class="mr-2">mdi-close</v-icon> ຍົກເລີກ
        </v-btn>
        <v-btn 
          color="primary" 
          dark 
          @click="updateSupplier"
          :disabled="!valid || loading"
          :loading="loading"
        >
          <v-icon class="mr-2">mdi-content-save</v-icon> ອັບເດດ
        </v-btn>
      </v-card-actions>
    </v-card>
  </div>
</template>

<script>
export default {
  name: "SupplierUpdate",
  data() {
    return {
      valid: false,
      supplier: {
        id: null,
        companyName: '',
        username: '',
        email: '',
        phone: '',
        contactPerson: '',
        contactPhone: '',
        address: '',
        paymentTerms: 'NET_30',
        status: 'ACTIVE',
        avatar: ''
      },
      newAvatar: null,
      previewImage: '',
      
      paymentTermsOptions: [
        { text: 'ໃນ 30 ວັນ', value: 'NET_30' },
        { text: 'ໃນ 15 ວັນ', value: 'NET_15' },
        { text: 'ໃນ 7 ວັນ', value: 'NET_7' },
        { text: 'ເກັບເງິນປາຍທາງ', value: 'COD' },
        { text: 'ຈ່າຍລ່ວງໜ້າ', value: 'PREPAID' }
      ],
      
      statusOptions: [
        { text: 'ໃຊ້ງານ', value: 'ACTIVE' },
        { text: 'ປິດໃຊ້ງານ', value: 'INACTIVE' },
        { text: 'ຖືກບລັອກ', value: 'BLOCKED' }
      ]
    }
  },
  
  computed: {
    loading() {
      return this.$store.state.supplier.loading
    },
    displayImage() {
      // Show preview image if new image selected, otherwise show existing image
      if (this.previewImage) {
        return this.previewImage
      }
      if (this.supplier.avatar) {
        return this.getImageUrl(this.supplier.avatar)
      }
      return null
    }
  },
  
  async mounted() {
    await this.loadSupplier()
  },
  
  methods: {
    async loadSupplier() {
      try {
        this.loading = true
        const supplierId = this.$route.query.id
        
        if (!supplierId) {
          this.$toast.error('ບໍ່ພົບ ID ຜູ້ສະໜອງ')
          this.$router.back()
          return
        }

        const response = await this.$store.dispatch('supplier/getSupplierById', supplierId)
        
        if (response) {
          this.supplier = {
            id: response.id,
            companyName: response.companyName || '',
            username: response.username || '',
            email: response.email || '',
            phone: response.phone || '',
            contactPerson: response.contactPerson || '',
            contactPhone: response.contactPhone || '',
            address: response.address || '',
            paymentTerms: response.paymentTerms || 'NET_30',
            status: response.status || 'ACTIVE',
            avatar: response.avatar || ''
          }
        }
      } catch (error) {
        console.error('Error loading supplier:', error)
        this.$toast.error('ເກີດຂໍ້ຜິດພາດໃນການດຶງຂໍ້ມູນຜູ້ສະໜອງ')
        this.$router.back()
      }
    },

    handleClickUploadImage() {
      document.getElementById('picture').click()
    },
    
    uploadImage(file) {
      if (file) {
        // Validate file size (5MB limit)
        if (file.size > 5000000) {
          this.$toast.error('ຮູບພາບຕ້ອງມີຂະໜາດນ້ອຍກວ່າ 5MB')
          this.newAvatar = null
          return
        }

        // Validate file type
        if (!file.type.startsWith('image/')) {
          this.$toast.error('ກະລຸນາເລືອກໄຟລ໌ຮູບພາບເທົ່ານັ້ນ')
          this.newAvatar = null
          return
        }

        // Create preview
        const url = URL.createObjectURL(file)
        this.previewImage = url
      } else {
        this.previewImage = ''
      }
    },

    getImageUrl(imagePath) {
      if (!imagePath) return null
      let normalizedPath = imagePath.replace(/\\/g, '/')
      normalizedPath = normalizedPath.replace(/\/+/g, '/')
      if (!normalizedPath.startsWith('/uploads/')) {
        if (normalizedPath.startsWith('uploads/')) {
          normalizedPath = '/' + normalizedPath
        } else {
          normalizedPath = '/uploads/' + normalizedPath
        }
      }
      return `http://localhost:8080${normalizedPath}`
    },
    
    async updateSupplier() {
      if (!this.$refs.form.validate()) {
        this.$toast.error('ກະລຸນາກວດສອບຂໍ້ມູນໃຫ້ຄົບຖ້ວນ')
        return
      }

      try {
        this.loading = true
        
        // Create FormData for multipart/form-data
        const formData = new FormData()
        formData.append('companyName', this.supplier.companyName)
        formData.append('username', this.supplier.username)
        formData.append('email', this.supplier.email)
        formData.append('phone', this.supplier.phone)
        formData.append('contactPerson', this.supplier.contactPerson)
        formData.append('contactPhone', this.supplier.contactPhone)
        formData.append('address', this.supplier.address)
        formData.append('paymentTerms', this.supplier.paymentTerms)
        formData.append('status', this.supplier.status)
        
        // Add new avatar if selected
        if (this.newAvatar) {
          formData.append('avatar', this.newAvatar)
        }

        const result = await this.$store.dispatch('supplier/updateSupplier', {
          id: this.supplier.id,
          data: formData
        })
        
        if (result) {
          this.$toast.success('ອັບເດດຜູ້ສະໜອງສຳເລັດ!')
          // Navigate back to suppliers list
          this.$router.push('/supplier')
        }
      } catch (error) {
        console.error('Error updating supplier:', error)
        this.$toast.error('ເກີດຂໍ້ຜິດພາດໃນການອັບເດດຜູ້ສະໜອງ')
      }
    }
  }
}
</script>

<style scoped>
.v-card {
  cursor: pointer;
  transition: all 0.3s ease;
}

.v-card:hover {
  transform: scale(1.02);
}

.v-alert {
  font-size: 12px;
}
</style>