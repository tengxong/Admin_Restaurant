<template>
  <div>
    <v-card max-width="500px" class="mx-auto mt-12" elevation="20">
      <v-card-title> ເພີ່ນຊື່ປະເພດສິນຄ້າ </v-card-title>
      <v-card-text>
        <v-card-text class="d-none">
          <v-file-input
            id="picture"
            v-model="images"
            @change="uploadImage"
          ></v-file-input>
        </v-card-text>
        <div class="d-flex justify-center my-5">
          <v-avatar v-if="image" size="150" @click="getImage">
            <v-img v-if="loading" src="/loading.gif" alt="profile"></v-img>
            <v-img v-else :src="image" alt="profile"></v-img>
          </v-avatar>
          <v-avatar v-else size="150" color="primary" @click="getImage">
            <v-icon size="70" color="white">mdi-file-image-plus-outline</v-icon>
          </v-avatar>
        </div>
        <v-text-field
          v-model="type_name"
          dense
          outlined
          placeholder="ຊື່ປະເພດສິນຄ້າ"
          hidde-details="auto"
        ></v-text-field>
      </v-card-text>
      <v-card-actions class="pb-5">
        <v-spacer></v-spacer>
        <v-btn color="red" outlined dark @click="$router.back()">ຍົກເລີຍ</v-btn>
        <v-btn color="primary" dark @click="createProductType">ບັນທຶກ</v-btn>
      </v-card-actions>
    </v-card>
  </div>
</template>

<script>
export default {
  data() {
    return {
      type_name: '',
      image: '',
      images: '',
      url: '',
    }
  },
  computed: {
    loading() {
      return this.$store.state.productType.loading
    },
  },
  methods: {
   
    uploadImage(e) {
      this.url = URL.createObjectURL(e)
      this.image = this.url
    },
    getImage() {
      document.getElementById('picture').click()
    },
    createProductType() {
      const data = {
        image: this.images,
        type_name: this.type_name,
      }
      this.$store.dispatch('productType/createProductType', data)
    },
  },
}
</script>
