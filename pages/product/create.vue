<template>
  <div>
    <v-card max-width="fullscreen" class="" elevation="0">
      <v-card-title>ເພີ່ມສິນຄ້າ</v-card-title>
      <v-card-text>
        <v-card-text class="d-none">
          <v-file-input
            id="picture"
            v-model="images"
            accept="image/*"
            @change="uploadImage"
          ></v-file-input>
        </v-card-text>
        
        <!-- Image Upload Section -->
        <div class="d-flex justify-center my-5">
          <v-avatar v-if="image" size="130" @click="getImage">
            <v-img 
              loading="/images/loading.gif"
              :src="image" 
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
                  <v-select
                    v-model="product.productTypeId"
                    :items="productTypes"
                    :rules="[(v) => !!v || 'ຈຳເປັນ']"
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
              <!-- :rules="[(v) => !!v || 'ຈຳເປັນ', (v) => v > 0 || 'ລາຄາຕ້ອງສູງກວ່າ 0']" -->
              <v-text-field
                v-model.number="product.price"
                dense
                outlined
                label="ລາຄາ"
                placeholder="ລາຄາ"
                type="number"
                hide-details="auto"
              ></v-text-field>
            </v-col>
            <v-col cols="6">
              <!-- :rules="[(v) => v >= 0 || 'ຈຳນວນຕ້ອງເປັນຕົວເລກບວກ']" -->
              <v-text-field
                v-model.number="product.quantity"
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
              <!-- :rules="[(v) => !!v || 'ຈຳເປັນ']" -->
              <v-select
                v-model="product.unit"
                :items="unitOptions"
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
          @click="createProduct"
          :disabled="!valid || loading"
          :loading="loading"
        >
          ບັນທຶກ
        </v-btn>
      </v-card-actions>
    </v-card>
  </div>
</template>

<script>
export default {
  name: 'CreateProduct',
  data() {
    return {
      valid: false,
      loading: false,
      product: {
        title: '',
        price: '',
        quantity: 0,
        unit: 'PIECE',
        productTypeId: '',
        description: '',
        cookingTime: 0
      },
      image: '',
      images: null,
      unitOptions: [
        { text: 'ຊິ້ນ', value: 'PIECE' },
        { text: 'ກິໂລກຣາມ', value: 'KG' },
        { text: 'ກຣາມ', value: 'GRAM' },
        { text: 'ລິດ', value: 'LITER' },
        { text: 'ມິລລິລິດ', value: 'ML' },
        { text: 'ສ່ວນ', value: 'PORTION' }
      ]
    }
  },
  computed: {
    productTypes() {
      return this.$store.state.productType.productTypes || []
    }
  },
  mounted() {
    this.getProductTypes()
  },
  methods: {
    uploadImage(file) {
      if (file) {
        // Validate file size (5MB limit)
        if (file.size > 5000000) {
          this.$toast.error('ຮູບພາບຕ້ອງມີຂະໜາດນ້ອຍກວ່າ 5MB')
          return
        }

        // Validate file type
        if (!file.type.startsWith('image/')) {
          this.$toast.error('ກະລຸນາເລືອກໄຟລ໌ຮູບພາບເທົ່ານັ້ນ')
          return
        }

        this.url = URL.createObjectURL(file)
        this.image = this.url
      } else {
        this.image = ''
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
    
    async createProduct() {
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
        
        // Add image if selected
        if (this.images) {
          formData.append('image', this.images)
        }

        const result = await this.$store.dispatch('product/createProduct', formData)
        
        if (result) {
          this.$toast.success('ເພີ່ມສິນຄ້າໃໝ່ສຳເລັດ!')
          // Reset form
          this.resetForm()
          // Navigate back or to products list
          this.$router.push('/product') // or wherever you want to redirect
        }
      } catch (error) {
        console.error('Error creating product:', error)
        this.$toast.error('ເກີດຂໍ້ຜິດພາດໃນການເພີ່ມສິນຄ້າ')
      } finally {
        this.loading = false
      }
    },
    
    resetForm() {
      this.product = {
        title: '',
        price: '',
        quantity: 0,
        unit: 'PIECE',
        productTypeId: '',
        description: '',
        cookingTime: ''
      }
      this.image = ''
      this.images = null
      this.$refs.form.resetValidation()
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
</style>