<script setup>
import FloatingConfigurator from '@/components/FloatingConfigurator.vue';
import { AuthService } from '@/service/AuthService';
import { useToast } from 'primevue/usetoast';
import { ref } from 'vue';
import { useRouter } from 'vue-router';

const toast = useToast();
const email = ref('');
const password = ref('');
// const checked = ref(false);
const router = useRouter();
const loading = ref(false);

async function handleLogin() {
    if (!email.value || !password.value) {
        toast.add({ severity: 'error', summary: 'Erro', detail: 'Por favor, preencha todos os campos', life: 3000 });
        return;
    }
    loading.value = true;
    try {
        await AuthService.login(
            JSON.stringify({
                email: email.value,
                password: password.value
            })
        );
        loading.value = false;
        router.push('/requisitions');
    } catch (error) {
        console.error(error);
        toast.add({ severity: 'error', summary: 'Erro', detail: 'Usuário ou senha inválidos', life: 3000 });
    }
    loading.value = false;
}
</script>

<template>
    <FloatingConfigurator />
    <Toast />
    <div class="bg-surface-50 dark:bg-surface-950 flex items-center justify-center min-h-screen min-w-[100vw] overflow-hidden">
        <div class="flex flex-col items-center justify-center">
            <div style="border-radius: 56px; padding: 0.3rem; background: linear-gradient(180deg, var(--primary-color) 10%, rgba(33, 150, 243, 0) 30%)">
                <div class="w-full bg-surface-0 dark:bg-surface-900 py-20 px-8 sm:px-20" style="border-radius: 53px">
                    <div class="text-center mb-8">
                        <div class="text-surface-900 dark:text-surface-0 text-3xl font-medium mb-4">Bem-vindo!</div>
                        <span class="text-muted-color font-medium">Faça login para continuar</span>
                    </div>

                    <form @submit.prevent="handleLogin">
                        <label class="block text-surface-900 dark:text-surface-0 text-xl font-medium mb-2">Email</label>
                        <InputText v-model="email" type="text" placeholder="Seu email" class="w-full md:w-[30rem] mb-8" />

                        <label class="block text-surface-900 dark:text-surface-0 font-medium text-xl mb-2">Senha</label>
                        <Password v-model="password" placeholder="Sua senha" :toggleMask="true" class="mb-4" fluid :feedback="false" type="submit"></Password>

                        <!-- <div class="flex items-center justify-between mt-2 mb-8 gap-8">
                            <div class="flex items-center">
                                <Checkbox v-model="checked" id="rememberme1" binary class="mr-2"></Checkbox>
                                <label for="rememberme1">Lembrar de mim</label>
                            </div>
                            <span class="font-medium text-primary cursor-pointer">Esqueceu a senha?</span>
                        </div> -->

                        <Button label="Entrar" class="w-full" type="submit" :loading="loading"></Button>
                    </form>
                </div>
            </div>
        </div>
    </div>
</template>
