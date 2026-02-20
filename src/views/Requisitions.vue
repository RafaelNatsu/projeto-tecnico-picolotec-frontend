<script setup>
import { AuthService } from '@/service/AuthService';
import { RequisitionService } from '@/service/RequisitionService';
import { useToast } from 'primevue/usetoast';
import { computed, onMounted, ref } from 'vue';

const datatable = ref();
const toast = useToast();
const requisitions = ref([]);
const priorities = ref([]);
const statusLabel = ref([]);
const loading = ref(false);

const requisitionDialog = ref(false);
const requisition = ref({});
const requisitionOperation = ref('criar');

const confirmationDialog = ref(false);

const user = AuthService.getUser();
const totalRecords = ref(0);
const rowsPerPage = ref(10);
const firstPage = ref(0);

const requisitionPayload = (data) => {
    const payload = {
        ...data,
        urgency: data.urgency,
        importance: data.importance,
        estimated_value: Number(data.estimated_value),
        priority: undefined,
        permissions: undefined
    };

    if (!canChangeStatus.value) {
        delete payload.status;
    }

    return payload;
};

function editRequisition(data) {
    requisitionOperation.value = 'editar';
    requisition.value = {
        ...data,
        urgency: data.urgency || data.priority?.urgency,
        importance: data.importance || data.priority?.importance,
        estimated_value: data.estimated_value ?? parseFloat(data.estimated_value)
    };
    requisitionDialog.value = true;
}

function archiveReq(data) {
    requisition.value = {
        id: data.id
    };
    confirmationDialog.value = true;
}

async function saveRequisition() {
    try {
        const payload = requisitionPayload(requisition.value);

        if (payload.id) {
            await RequisitionService.updateRequisition(payload.id, payload);
            toast.add({ severity: 'success', summary: 'Sucesso', detail: 'Atualizado', life: 2000 });
        } else {
            await RequisitionService.createRequisition(payload);
            toast.add({ severity: 'success', summary: 'Sucesso', detail: 'Criado', life: 2000 });
        }
        firstPage.value = 0;
        requisitionDialog.value = false;
        loadData();
    } catch (e) {
        console.error(e);
        const errorMessage = e.response.data.data.message || 'Não foi possível salvar';
        toast.add({ severity: 'error', summary: 'Erro', detail: errorMessage, life: 3000 });
    }
}

async function archiveRequisition() {
    try {
        const payload = requisitionPayload(requisition.value);

        await RequisitionService.deleteRequisition(payload.id);
        toast.add({ severity: 'success', summary: 'Sucesso', detail: 'Arquivado', life: 2000 });

        confirmationDialog.value = false;
        loadData();
    } catch (e) {
        console.error(e);
        toast.add({ severity: 'error', summary: 'Erro', detail: 'Não foi possível arquivar', life: 3000 });
    }
}

async function loadData(event = null) {
    loading.value = true;

    const page = event ? event.first / event.rows + 1 : 1;
    const limit = event ? event.rows : rowsPerPage.value;
    try {
        const responseReq = await RequisitionService.getRequisitions(page, limit);

        requisitions.value = responseReq.data;
        totalRecords.value = responseReq.meta.total;
        rowsPerPage.value = responseReq.meta.per_page;
    } catch (error) {
        toast.add({ severity: 'error', summary: 'Erro', detail: 'Erro ao carregar', life: 3000 });
    }
    loading.value = false;
}

const modalHeader = computed(() => {
    return requisitionOperation.value === 'criar' ? 'Nova Requisição' : 'Editar Requisição';
});

const canChangeStatus = computed(() => {
    return user['role'] != 'usuario';
});

function onPage(event) {
    loadData(event);
}

onMounted(async () => {
    priorities.value = await RequisitionService.getPriorities();
    statusLabel.value = await RequisitionService.getStatuses();

    loadData();
});

function openNew() {
    const user_id = user['id'];
    requisitionOperation.value = 'criar';
    requisition.value = {};
    requisition.value.user_id = user_id;
    requisitionDialog.value = true;
}

function formatCurrency(value) {
    if (value) {
        return new Intl.NumberFormat('pt-BR', {
            style: 'currency',
            currency: 'BRL'
        }).format(value);
    }
}

function getBadgeSeverity(status) {
    if (status == 'under_review') {
        return 'warn';
    } else if (status == 'approved') {
        return 'success';
    } else if (status == 'rejected') {
        return 'danger';
    } else if (status == 'completed') {
        return 'info';
    } else {
        return 'contrast';
    }
}

function getStatusLabel(statusValue) {
    if (!statusLabel.value || statusLabel.value.length === 0) return statusValue;

    const statusObj = statusLabel.value.find((s) => s.value === statusValue);
    return statusObj ? statusObj.label : statusValue;
}

const exportCSV = () => {
    datatable.value.exportCSV();
};
</script>

<template>
    <div class="grid">
        <div class="col">
            <div class="card">
                <div class="flex justify-content-between align-items-center mb-5">
                    <h3 class="m-0">Requisições</h3>
                    <small></small>
                </div>
                <!-- TODO: melhorar o rowsPerPageOptions, fazer de forma que seja dinamico -->
                <DataTable
                    ref="datatable"
                    :value="requisitions"
                    :lazy="true"
                    :paginator="true"
                    v-model:first="firstPage"
                    :rows="rowsPerPage"
                    :totalRecords="totalRecords"
                    :rowsPerPageOptions="[10, 15, 20, 25, totalRecords]"
                    :loading="loading"
                    @page="onPage"
                    responsiveLayout="scroll"
                >
                    <template #header>
                        <div class="text-end pb-4">
                            <small class="mr-2">Total de requisições: {{ totalRecords ?? 0 }}</small>
                            <Button label="Nova Requisição" icon="pi pi-plus" class="p-button-success ml-auto mr-2" @click="openNew" title="Insira uma nova requisição" />
                            <Button icon="pi pi-external-link" severity="info" label="Export" @click="exportCSV()" title="Será importado apenas oque está visivel na tabela" />
                        </div>
                    </template>

                    <Column field="id" header="ID" class="w-1"></Column>

                    <Column field="title" header="Título" class="w-4"></Column>

                    <Column header="Status" field="status" class="w-2">
                        <template #body="slotProps">
                            <Tag :value="getStatusLabel(slotProps.data.status)" :severity="getBadgeSeverity(slotProps.data.status)" />
                        </template>
                    </Column>

                    <Column header="Valor (Est.)" field="estimated_value" class="w-2">
                        <template #body="slotProps">
                            <span>{{ formatCurrency(slotProps.data.estimated_value) }}</span>
                        </template>
                    </Column>
                    <Column field="priority.score" header="Prioridade" class="w-1">
                        <template #body="slotProps">
                            <span>{{ slotProps.data.priority.score }}</span>
                        </template>
                    </Column>
                    <Column header="Ações" :exportable="false" class="w-2">
                        <template #body="slotProps">
                            <Button icon="pi pi-pencil" class="p-button-text p-button-rounded" severity="warn" v-if="slotProps.data.permissions.can_edit" @click="editRequisition(slotProps.data)" title="Editar" />
                            <Button icon="pi pi-folder" class="p-button-text p-button-rounded" severity="contrast" v-if="slotProps.data.permissions.can_edit && canChangeStatus" @click="archiveReq(slotProps.data)" title="Arquivar" />
                        </template>
                    </Column>
                </DataTable>
                <Dialog v-model:visible="requisitionDialog" modal :header="modalHeader" class="w-auto">
                    <div class="p-fluid grid gap-5">
                        <div class="field col-1 row-1 w-100">
                            <label for="titulo" class="font-bold mb-1">Título</label>
                            <InputText id="titulo" v-model="requisition.title" class="w-full" placeholder="Ex: Compra de Notebook" title="Descrição resumida." />
                        </div>

                        <div class="field grid row-2 w-auto">
                            <label for="descricao" class="font-bold">Descrição</label>
                            <Textarea id="descricao" v-model="requisition.description" rows="3" class="w-full" :maxlength="255" title="Descrição resumida do motivo para requisição." />
                        </div>

                        <div class="field col-1 row-3">
                            <label for="valueEstimado" class="font-bold">Valor Estimado</label>
                            <InputNumber id="valueEstimado" v-model="requisition.estimated_value" mode="currency" currency="BRL" locale="pt-BR" class="w-full" title="Valor estimado do que será comprado." />
                        </div>

                        <div class="formgrid grid row-4 gap-2">
                            <div class="field col-1 mr-2">
                                <label for="urgenciaDropdown" class="font-bold">Urgência</label>
                                <Dropdown labelId="urgenciaDropdown" v-model="requisition.urgency" :options="priorities" optionLabel="label" optionValue="value" placeholder="Selecione" class="w-full" title="É algo imediato?" />
                            </div>
                            <div class="field col-1">
                                <label for="importanciaDropdown" class="font-bold">Importância</label>
                                <Dropdown labelId="importanciaDropdown" v-model="requisition.importance" :options="priorities" optionLabel="label" optionValue="value" placeholder="Selecione" class="w-full" title="É algo imprescindível?" />
                            </div>
                        </div>

                        <div class="field" v-if="requisition.id && canChangeStatus">
                            <label for="statusDropdown" class="font-bold">Status</label>
                            <Dropdown labelId="statusDropdown" v-model="requisition.status" :options="statusLabel" optionLabel="label" optionValue="value" class="w-full" title="Defina o estado atual da requisição." />
                        </div>
                    </div>

                    <template #footer>
                        <Button label="Cancelar" icon="pi pi-times" text @click="requisitionDialog = false" />
                        <Button label="Salvar" icon="pi pi-check" @click="saveRequisition" />
                    </template>
                </Dialog>

                <Dialog v-model:visible="confirmationDialog" modal class="w-auto">
                    <span>Tem certeza que deseja arquivar?</span>

                    <template #footer>
                        <Button label="Cancelar" icon="pi pi-times" text @click="confirmationDialog = false" />
                        <Button label="Arquivar" severity="contrast" icon="pi pi-folder" @click="archiveRequisition" />
                    </template>
                </Dialog>
            </div>
        </div>
    </div>
</template>
