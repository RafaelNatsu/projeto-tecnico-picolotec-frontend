import AppLayout from '@/layout/AppLayout.vue';
import { AuthService } from '@/service/AuthService';
import { createRouter, createWebHistory } from 'vue-router';

const router = createRouter({
    history: createWebHistory(),
    routes: [
        {
            path: '/',
            component: AppLayout,
            children: [
                {
                    path: '/',
                    redirect: '/requisitions'
                },
                {
                    path: '/requisitions',
                    name: 'requisition',
                    component: () => import('@/views/Requisitions.vue')
                }
            ]
        },
        {
            path: '/pages/notfound',
            name: 'notfound',
            component: () => import('@/views/pages/NotFound.vue')
        },

        {
            path: '/auth/login',
            name: 'login',
            component: () => import('@/views/pages/auth/Login.vue')
        },
        {
            path: '/auth/access',
            name: 'accessDenied',
            component: () => import('@/views/pages/auth/Access.vue')
        },
        {
            path: '/auth/error',
            name: 'error',
            component: () => import('@/views/pages/auth/Error.vue')
        }
    ]
});

router.beforeEach(async (to, from, next) => {
    const publicPages = ['/auth/login', '/auth/error', '/auth/notfound'];
    const authRequired = !publicPages.includes(to.path);
    const loggedIn = localStorage.getItem('token');

    if (!authRequired) {
        return next();
    }

    if (authRequired && !loggedIn) {
        return next('/auth/login');
    }

    try {
        await AuthService.me();

        if (to.path === '/') {
            return next('/requisitions');
        }

        next();
    } catch (error) {
        console.error('Sessão inválida:', error);
        AuthService.removeStorage();
        next('/auth/login');
    }
});

export default router;
