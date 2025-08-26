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
          <v-avatar v-if="productType.image" size="150" @click="getImage">
            <v-img v-if="loading" src="/loading.gif" alt="profile"></v-img>
            <img v-else :src="'http://localhost:8080/'+ productType.image" 
            crossorigin="anonymous"
            alt="profile">
          </v-avatar>
          <v-avatar v-else size="150" color="primary" @click="getImage">
            <v-icon size="70" color="white">mdi-file-image-plus-outline</v-icon>
          </v-avatar>
        </div>
        <v-text-field
          v-model="productType.type_name"
          dense
          outlined
          placeholder="ຊື່ປະເພດສິນຄ້າ"
          hidde-details="auto"
        ></v-text-field>
      </v-card-text>
      <v-card-actions class="pb-5">
        <v-spacer></v-spacer>
        <v-btn color="red" outlined dark @click="$router.back()">ຍົກເລີຍ</v-btn>
        <v-btn color="primary" dark @click="updateeProductType">ບັນທຶກ</v-btn>
      </v-card-actions>
    </v-card>
  </div>
</template>

<script>
export default {
  data() {
    return {
      productType: {},
      image: '',
      images: '',
      url: '',
    }
  },
  computed: {
    id() {
      return this.$route.params.id
    },
    loading() {
      return this.$store.state.productType.loading
    },
    product() {
      return this.$store.state.productType.product
    },
  },
    mounted() {
        this.getOne();
    // this.$store.dispatch('productType/getOne', this.id)
  },
  methods: {
    uploadImage(e) {
      this.url = URL.createObjectURL(e)
      this.image = this.url
    },
    getImage() {
      document.getElementById('picture').click()
      },
      async getOne() {
        try {
            await this.$axios.get(`/get-product-by-id/${this.id}`)
                .then((res) => {
                    this.productType = res.data
            })
        } catch (error) {
            console.log(error);
        }
    },
    updateeProductType() {
      const data = {
        image: this.images === "" ? this.productType.image : this.images,
        type_name: this.productType.type_name,
        id: this.productType.id
        }
      // console.log(data);
      this.$store.dispatch('productType/update', data)
      // this.$router.back()
    },
  },
}
</script>
