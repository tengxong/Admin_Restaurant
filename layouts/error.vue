<template>
  <v-app dark>
   <div class="text-center pt-16">
    <h1 v-if="error.statusCode === 404" class="red--text">
      {{ pageNotFound }}
    </h1>
    <h1 v-else>
      {{ otherError }}
    </h1>
    <NuxtLink to="/"> ກັບໄປໜ້າຫຼັກ </NuxtLink>
   </div>
  </v-app>
</template>

<script>
export default {
  name: 'EmptyLayout',
  layout: 'empty',
  props: {
    error: {
      type: Object,
      default: null,
    },
  },
  data() {
    return {
      pageNotFound: '404 ບໍ່ມີໜ້າທີທ່ານກຳລັງຊອກຫາ',
      otherError: 'ມີຂໍ້ຜິດພາດເກີດຂຶ້ນ',
    }
  },
  head() {
    const title =
      this.error.statusCode === 404 ? this.pageNotFound : this.otherError
    return {
      title,
    }
  },
}
</script>

<style scoped>
h1 {
  font-size: 20px;
}
</style>
