<template>
  <div>
    <v-card>
      <v-card-title class="primary mb-2 white--text">
        <h4>ເພີ່ມໂຕະໃໝ່</h4>
      </v-card-title>
      <v-card-text>
        <v-form ref="form" v-model="valid">
          <v-row>
            <!-- QR Code Preview Section -->
            <v-col cols="12" md="4" class="text-center">
              <v-card color="#f5f5f5" height="300" class="d-flex justify-center align-center">
                <!-- <div v-if="table.qrCodeLink" class="qr-preview">
                  <v-img
                    :src="generateQRCodeUrl(table.qrCodeLink)"
                    max-width="250"
                    max-height="250"
                  ></v-img>
                  <div class="mt-2 text-caption">QR Code Preview</div>
                </div>
                <div v-else class="text-center">
                  <v-icon size="80" color="grey">mdi-qrcode</v-icon>
                  <div class="text-caption grey--text mt-2">ໃສ່ QR Code Link ເພື່ອເບິ່ງຕົວຢ່າງ</div>
                </div> -->
                <v-icon size="80">mdi-table-chair</v-icon>
              </v-card>
            </v-col>
            
            <!-- Form Fields -->
            <v-col cols="12" md="8">
              <v-row>
                <v-col cols="12" sm="6">
                  <v-text-field
                    v-model="table.tableNumber"
                    :rules="[(v) => !!v || 'ຈຳເປັນ']"
                    label="ເລກໂຕະ"
                    outlined
                    dense
                    placeholder="ໂ001"
                  ></v-text-field>
                </v-col>
                
                <v-col cols="12" sm="6">
                  <v-text-field
                    v-model="table.title"
                    label="ຊື່ໂຕະ (ບໍ່ບັງຄັບ)"
                    outlined
                    dense
                    placeholder="ໂຕະຂ້າງປ່ອງຢ້ຽມ"
                  ></v-text-field>
                </v-col>
                
                <v-col cols="12">
                  <!-- <v-text-field
                    v-model="table.qrCodeLink"
                    :rules="[
                      (v) => !v || isValidUrl(v) || 'URL ບໍ່ຖືກຕ້ອງ'
                    ]"
                    label="QR Code Link (ບໍ່ບັງຄັບ)"
                    outlined
                    dense
                    placeholder="https://restaurant.com/menu/table/T001"
                    @input="onQRLinkChange"
                  ></v-text-field> -->
                  
                </v-col>
                
                <v-col cols="12" sm="6">
                  <v-text-field
                    v-model.number="table.capacity"
                    :rules="[
                      (v) => !!v || 'ຈຳເປັນ',
                      (v) => v > 0 || 'ຄວາມຈຸຕ້ອງສູງກວ່າ 0'
                    ]"
                    label="ຄວາມຈຸ (ຄົນ)"
                    type="number"
                    outlined
                    dense
                    min="1"
                  ></v-text-field>
                </v-col>
                
                <v-col cols="12" sm="6">
                  <v-select
                    v-model="table.location"
                    :items="locationOptions"
                    label="ສະຖານທີ່ (ບໍ່ບັງຄັບ)"
                    outlined
                    dense
                    clearable
                  ></v-select>
                </v-col>
                
                <v-col cols="12" sm="6">
                  <v-text-field
                    v-model.number="table.floorLevel"
                    label="ຊັ້ນ (ບໍ່ບັງຄັບ)"
                    type="number"
                    outlined
                    dense
                    min="1"
                    placeholder="ຊັ້ນ 1"
                    clearable
                  ></v-text-field>
                </v-col>
                
                <v-col cols="12" sm="6">
                  <v-select
                    v-model="table.status"
                    :items="statusOptions"
                    label="ສະຖານະເບື້ອງຕົ້ນ"
                    outlined
                    dense
                  ></v-select>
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
          @click="createTable"
          :disabled="!valid || loading"
          :loading="loading"
        >
          <v-icon class="mr-2">mdi-content-save</v-icon> ບັນທຶກ
        </v-btn>
      </v-card-actions>
    </v-card>
  </div>
</template>

<script>
export default {
  name: "TableCreate",
  data() {
    return {
      valid: false,
      table: {
        tableNumber: '',
        title: '',
        qrCodeLink: '',
        capacity: 4,
        location: null,
        floorLevel: null,
        status: 'AVAILABLE'
      },
      
      locationOptions: [
        { text: 'ພາຍໃນ', value: 'INDOOR' },
        { text: 'ພາຍນອກ', value: 'OUTDOOR' },
        { text: 'ລະບຽງ', value: 'TERRACE' },
        { text: 'VIP', value: 'VIP' }
      ],
      
      statusOptions: [
        { text: 'ຫວ່າງ', value: 'AVAILABLE' },
        { text: 'ຈອງແລ້ວ', value: 'RESERVED' },
        { text: 'ບຳລຸງຮັກສາ', value: 'MAINTENANCE' }
      ]
    }
  },
  
  computed: {
    loading() {
      return this.$store.state.table.loading
    }
  },
  
  methods: {
    isValidUrl(string) {
      try {
        const url = new URL(string)
        return Boolean(url)
      } catch (_) {
        return false
      }
    },
    
    onQRLinkChange() {
      // Force reactivity update for QR code preview
      this.$forceUpdate()
    },
    
    generateQRCodeUrl(link) {
      if (!link || !this.isValidUrl(link)) return null
      return `https://api.qrserver.com/v1/create-qr-code/?size=250x250&data=${encodeURIComponent(link)}`
    },
    
    async createTable() {
      if (!this.$refs.form.validate()) {
        this.$toast.error('ກະລຸນາກວດສອບຂໍ້ມູນໃຫ້ຄົບຖ້ວນ')
        return
      }

      try {
        const tableData = {
          tableNumber: this.table.tableNumber,
          title: this.table.title || null,
          qrCodeLink: this.table.qrCodeLink || null,
          capacity: this.table.capacity,
          location: this.table.location || null,
          floorLevel: this.table.floorLevel || null,
          status: this.table.status
        }

        const result = await this.$store.dispatch('table/createTable', tableData)
        
        if (result) {
          this.$toast.success('ເພີ່ມໂຕະໃໝ່ສຳເລັດ!')
          // Reset form
          this.resetForm()
          // Navigate back to tables list
          this.$router.push('/table')
        }
      } catch (error) {
        console.error('Error creating table:', error)
        this.$toast.error('ເກີດຂໍ້ຜິດພາດໃນການເພີ່ມໂຕະ')
      }
    },
    
    resetForm() {
      this.table = {
        tableNumber: '',
        title: '',
        qrCodeLink: '',
        capacity: 4,
        location: null,
        floorLevel: null,
        status: 'AVAILABLE'
      }
      this.$refs.form.resetValidation()
    }
  }
}
</script>

<style scoped>
.qr-preview {
  text-align: center;
}

.v-card {
  transition: all 0.3s ease;
}

.text-caption {
  color: #666;
  font-size: 12px;
}
</style>