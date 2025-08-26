<template>
  <div class="d-flex justify-center">
    <v-img src="images/beer.gif" width="500" height="500"> </v-img>
  </div>
</template>

<script>
export default {
  name: "LoadingPage",
  layout:'Black',
  data() {
    return {
    }
  },
  mounted() {
    setTimeout(() => {
      this.$router.push('/dashboard'); // Replace '/new-page' with your desired route
    }, 4450);
  }
}
</script>