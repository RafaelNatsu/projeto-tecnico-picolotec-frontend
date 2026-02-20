<script setup>
import { AuthService } from '@/service/AuthService';
import { computed, ref } from 'vue';
import AppMenuItem from './AppMenuItem.vue';
const model = ref([
    {
        label: 'Home',
        roles: ['usuario', 'gerente', 'admin'],
        items: [
            {
                label: 'Requisições',
                icon: 'pi pi-fw pi-eye',
                to: '/requisitions'
            }
        ]
    }
]);

const user = AuthService.getUser();
const filteredModel = computed(() => {
    return model.value.filter((item) => {
        if (!item.roles) return true;

        return item.roles.includes(user['role']);
    });
});
</script>

<template>
    <ul class="layout-menu">
        <template v-for="(item, i) in filteredModel" :key="item">
            <app-menu-item :item="item" :index="i"></app-menu-item>
            <li v-if="item.separator" class="menu-separator"></li>
        </template>
    </ul>
</template>

<style lang="scss" scoped></style>
