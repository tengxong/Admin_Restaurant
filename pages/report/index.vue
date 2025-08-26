<template>
    <div>
        <v-card-title class="primary mb-4 white--text">
            <h4>ລາຍງານ</h4>
        </v-card-title>
        <v-row>
            <v-col v-for="(item, index) in reportLink" :key="index" cols="3">
               <v-card :to="item.link">
                   <v-card-title>
                    <v-icon color="primary" size="50">{{ item.icon }}</v-icon>
                   </v-card-title>
                   <v-card-title>
                       <h4>{{ item.title }}</h4>
                   </v-card-title>
               </v-card>
            </v-col>
        </v-row>
    </div>
</template>

<script>
export default {
    name: "Report",
    data() {
        return {
            reportLink: [
                // {
                //     title: "ລາຍງານສິນຄ້າ",
                //     icon: "mdi-poll",
                //     link: "/report/product"
                // },
                {
                    title: "ລາຍງານຂໍ້ມູນໂຕະ",
                    icon: "mdi-table",
                    link: "/report/table"
                },
                {
                    title: "ລາຍງານຂໍ້ມູນລຸກຄ້າ",
                    icon: "mdi-account-group",
                    link: "/report/customer"
                },
                {
                    title: "ລາຍງານຂໍ້ມູນຜູ້ສະໜອງ",
                    icon: "mdi-account",
                    link: "/report/supplier"
                },
                {
                    title: "ລາຍງານຂໍ້ມູນການຈອງ",
                    icon: "mdi-chart-box",
                    link: "/report/bookingTable"
                },
                {
                    title: "ລາຍງານຂໍ້ມູນພະນັກງານ",
                    icon: "mdi-cart-arrow-right",
                    link: "/report/employee"
                },
                {
                    title: "ລາຍງານຂໍ້ມູນການສັ່ງຊື້",
                    icon: "mdi-cart-arrow-right",
                    link: "/report/order"
                },
                {
                    title: "ລາຍງານຂໍ້ມູນການຊຳລະເງິນ",
                    icon: "mdi-currency-usd",
                    link: "/report/payment"
                },
                {
                    title: "ລາຍງານຂໍ້ມູນສະຕອກສິນຄ້າ",
                    icon: "mdi-cart-variant",
                    link: "/report/inventory"
                },
            
            ]
        }
    }
}
</script>
