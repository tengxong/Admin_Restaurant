<template>
  <div>
    <v-card max-width="fullscreen" class="" elevation="0">
      <v-card-title>ແກ້ໄຂສິນຄ້າ</v-card-title>
      <v-card-text>
        <v-card-text class="d-none">
          <v-file-input
            id="picture"
            v-model="newImage"
            accept="image/*"
            @change="uploadImage"
          ></v-file-input>
        </v-card-text>
        
        <!-- Image Upload Section -->
        <div class="d-flex justify-center my-5">
          <v-avatar v-if="displayImage" size="130" @click="getImage">
            <v-img 
              loading="/images/loading.gif"
              :src="displayImage" 
              alt="product image"
            ></v-img>
          </v-avatar>
          <v-avatar v-else size="150" color="primary" @click="getImage">
            <v-icon size="70" color="white">mdi-file-image-plus-outline</v-icon>
          </v-avatar>
        </div>

        <!-- Form Fields -->
        <v-form ref="form" v-model="valid">
          <v-row>
            <!-- Product Name & Category -->
            <v-col cols="12">
              <v-row>
                <v-col cols="6">
                  <v-text-field
                    v-model="product.title"
                    :rules="[(v) => !!v || 'ຈຳເປັນ']"
                    dense
                    outlined
                    label="ຊື່ສິນຄ້າ"
                    placeholder="ຊື່ສິນຄ້າ"
                    hide-details="auto"
                  ></v-text-field>
                </v-col>
                <v-col cols="6">
                  <!-- :rules="[(v) => !!v || 'ຈຳເປັນ']" -->
                  <v-select
                    v-model="product.productTypeId"
                    :items="productTypes"
                    item-value="id"
                    item-text="title"
                    menu-props="auto"
                    hide-details="auto"
                    label="ເລືອກປະເພດສິນຄ້າ"
                    dense
                    outlined
                  ></v-select>
                </v-col>
              </v-row>
            </v-col>

            <!-- Price & Quantity -->
            <v-col cols="6">
              <v-text-field
                v-model.number="product.price"
                :rules="[(v) => !!v || 'ຈຳເປັນ', (v) => v > 0 || 'ລາຄາຕ້ອງສູງກວ່າ 0']"
                dense
                outlined
                label="ລາຄາ"
                placeholder="ລາຄາ"
                type="number"
                hide-details="auto"
              ></v-text-field>
            </v-col>
            <v-col cols="6">
              <v-text-field
                v-model.number="product.quantity"
                :rules="[(v) => v >= 0 || 'ຈຳນວນຕ້ອງເປັນຕົວເລກບວກ']"
                dense
                outlined
                label="ຈຳນວນ"
                placeholder="ຈຳນວນ"
                type="number"
                hide-details="auto"
              ></v-text-field>
            </v-col>

            <!-- Unit & Cooking Time -->
            <v-col cols="6">
              <v-select
                v-model="product.unit"
                :items="unitOptions"
                :rules="[(v) => !!v || 'ຈຳເປັນ']"
                item-value="value"
                item-text="text"
                dense
                outlined
                label="ຫົວໜ່ວຍ"
                hide-details="auto"
              ></v-select>
            </v-col>
            <v-col cols="6">
              <v-text-field
                v-model.number="product.cookingTime"
                dense
                outlined
                label="ເວລາປຸງແຕ່ງ (ນາທີ)"
                placeholder="ເວລາປຸງແຕ່ງ"
                type="number"
                hide-details="auto"
              ></v-text-field>
            </v-col>

            <!-- Status -->
            <v-col cols="6">
              <v-select
                v-model="product.status"
                :items="statusOptions"
                item-value="value"
                item-text="text"
                dense
                outlined
                label="ສະຖານະ"
                hide-details="auto"
              ></v-select>
            </v-col>

            <!-- Current Image Info -->
            <v-col cols="6" v-if="product.image && !newImage">
              <v-alert
                type="info"
                dense
                outlined
                class="mb-0"
              >
                <small>ມີຮູບພາບເກົ່າແລ້ວ - ເລືອກໄຟລ໌ໃໝ່ເພື່ອປ່ຽນ</small>
              </v-alert>
            </v-col>

            <!-- Description -->
            <v-col cols="12">
              <v-textarea
                v-model="product.description"
                outlined
                counter="500"
                label="ຄຳອະທິບາຍ"
                placeholder="ຄຳອະທິບາຍສິນຄ້າ"
                rows="3"
                hide-details="auto"
              ></v-textarea>
            </v-col>
          </v-row>
        </v-form>
      </v-card-text>

      <!-- Actions -->
      <v-card-actions class="pb-5">
        <v-spacer></v-spacer>
        <v-btn 
          color="red" 
          outlined 
          @click="$router.back()"
          :disabled="loading"
        >
          ຍົກເລີກ
        </v-btn>
        <v-btn 
          color="primary" 
          dark 
          @click="updateProduct"
          :disabled="!valid || loading"
          :loading="loading"
        >
          ອັບເດດ
        </v-btn>
      </v-card-actions>
    </v-card>
  </div>
</template>

<script>
export default {
  name: 'UpdateProduct',
  data() {
    return {
      valid: false,
      loading: false,
      product: {
        id: null,
        title: '',
        price: '',
        quantity: 0,
        unit: 'PIECE',
        productTypeId: '',
        description: '',
        cookingTime: '',
        status: 'ACTIVE',
        image: ''
      },
      newImage: null,
      previewImage: '',
      unitOptions: [
        { text: 'ຊິ້ນ', value: 'PIECE' },
        { text: 'ກິໂລກຣາມ', value: 'KG' },
        { text: 'ກຣາມ', value: 'GRAM' },
        { text: 'ລິດ', value: 'LITER' },
        { text: 'ມິລລິລິດ', value: 'ML' },
        { text: 'ສ່ວນ', value: 'PORTION' }
      ],
      statusOptions: [
        { text: 'ໃຊ້ງານ', value: 'ACTIVE' },
        { text: 'ປິດໃຊ້ງານ', value: 'INACTIVE' },
        { text: 'ໝົດສະຕ໋ອກ', value: 'OUT_OF_STOCK' }
      ]
    }
  },
  computed: {
    productTypes() {
      return this.$store.state.productType.productTypes || []
    },
    displayImage() {
      // Show preview image if new image selected, otherwise show existing image
      if (this.previewImage) {
        return this.previewImage
      }
      if (this.product.image) {
        return this.getImageUrl(this.product.image)
      }
      return null
    }
  },
  async mounted() {
    await this.getProductTypes()
    await this.loadProduct()
  },
  methods: {
    async loadProduct() {
      try {
        this.loading = true
        const productId = this.$route.params.id
        
        if (!productId) {
          this.$toast.error('ບໍ່ພົບ ID ສິນຄ້າ')
          this.$router.back()
          return
        }

        const response = await this.$store.dispatch('product/getProductById', productId)
        
        if (response) {
          this.product = {
            id: response.id,
            title: response.title || '',
            price: response.price || '',
            quantity: response.quantity || 0,
            unit: response.unit || 'PIECE',
            productTypeId: response.productTypeId || response.productType?.id || '',
            description: response.description || '',
            cookingTime: response.cookingTime || '',
            status: response.status || 'ACTIVE',
            image: response.image || ''
          }
        }
      } catch (error) {
        console.error('Error loading product:', error)
        this.$toast.error('ເກີດຂໍ້ຜິດພາດໃນການດຶງຂໍ້ມູນສິນຄ້າ')
        this.$router.back()
      } finally {
        this.loading = false
      }
    },

    uploadImage(file) {
      if (file) {
        // Validate file size (5MB limit)
        if (file.size > 5000000) {
          this.$toast.error('ຮູບພາບຕ້ອງມີຂະໜາດນ້ອຍກວ່າ 5MB')
          this.newImage = null
          return
        }

        // Validate file type
        if (!file.type.startsWith('image/')) {
          this.$toast.error('ກະລຸນາເລືອກໄຟລ໌ຮູບພາບເທົ່ານັ້ນ')
          this.newImage = null
          return
        }

        // Create preview
        const url = URL.createObjectURL(file)
        this.previewImage = url
      } else {
        this.previewImage = ''
      }
    },
    
    getImage() {
      document.getElementById('picture').click()
    },
    
    async getProductTypes() {
      try {
        await this.$store.dispatch('productType/getAllProductTypes', { limit: 100 })
      } catch (error) {
        console.error('Error fetching product types:', error)
        this.$toast.error('ເກີດຂໍ້ຜິດພາດໃນການດຶງຂໍ້ມູນປະເພດສິນຄ້າ')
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
    
    async updateProduct() {
      if (!this.$refs.form.validate()) {
        this.$toast.error('ກະລຸນາກວດສອບຂໍ້ມູນໃຫ້ຄົບຖ້ວນ')
        return
      }

      try {
        this.loading = true
        
        // Create FormData for multipart/form-data
        const formData = new FormData()
        formData.append('title', this.product.title)
        formData.append('price', this.product.price)
        formData.append('quantity', this.product.quantity)
        formData.append('unit', this.product.unit)
        formData.append('productTypeId', this.product.productTypeId)
        formData.append('description', this.product.description || '')
        formData.append('cookingTime', this.product.cookingTime || 0)
        formData.append('status', this.product.status)
        
        // Add new image if selected
        if (this.newImage) {
          formData.append('image', this.newImage)
        }

        const result = await this.$store.dispatch('product/updateProduct', {
          id: this.product.id,
          data: formData
        })
        
        if (result) {
          this.$toast.success('ອັບເດດສິນຄ້າສຳເລັດ!')
          // Navigate back to products list
          this.$router.push('/product')
        }
      } catch (error) {
        console.error('Error updating product:', error)
        this.$toast.error('ເກີດຂໍ້ຜິດພາດໃນການອັບເດດສິນຄ້າ')
      } finally {
        this.loading = false
      }
    }
  }
}
</script>

<style scoped>
.v-avatar {
  cursor: pointer;
  transition: all 0.3s ease;
}

.v-avatar:hover {
  transform: scale(1.05);
}

.v-alert {
  font-size: 12px;
}
</style>