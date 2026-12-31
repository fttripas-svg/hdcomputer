# Especificação de Segurança Firestore — HD Computer (Consultoria, Serviços Informáticos e Oficina)

## 1. Invariantes de Dados
1. Pedidos e ordens completos (`consultancyRequests`, `serviceOrders`, `workshopOrders`) contêm PII (`email`, `phone`, `clientName`, `serialNumber`) e nunca podem ser listados ou lidos por terceiros não autorizados (apenas `isWorkshopStaff()`/`isAdmin()`, ou `get` pontual pelo próprio `ownerUid` autenticado).
2. A criação de qualquer ordem da oficina (`workshopOrders/{orderId}`) e do seu espelho público sem PII (`workshopOrderStatus/{orderId}`) ocorre de forma atómica (`existsAfter`), começando obrigatoriamente em `status == 'Recebido'` (para pedidos públicos; recepção administrativa na oficina também inicia no fluxo controlado), com `clientDecision == 'Pendente'`, `paymentStatus == 'Pendente'`, `amountPaid == 0`, `quoteAmount == 0` e timestamps `request.time`.
3. O acompanhamento público (`workshopOrderStatus/{orderId}`) permite apenas `get` directo por `orderCode` válido e bloqueia `list` (`allow list: if false;`), impedindo enumeração.
4. Na etapa 3 do fluxo da oficina (Aprovação do cliente), o cliente com o código da ordem pode responder apenas uma vez enquanto `existing().status == 'Aguarda aprovação'`, alterando exclusivamente `clientDecision` (`'Aprovado'` ou `'Rejeitado'`), `status` (`'Aprovado'` ou `'Orçamento rejeitado'`) e `updatedAt` em `workshopOrderStatus/{orderId}`.
5. Peças em stock (`workshopParts`) e equipa técnica (`workshopTechnicians`) exigem autenticação verificada (`isWorkshopStaff()` para peças; `isAdmin()` para gerir técnicos).
6. Todos os arrays (`attachments`, `partsUsed`, `history`) possuem limites máximos estritos e validação estrutural tipada.

## 2. Payloads de Auditoria ("Dirty Dozen")
1. **Ghost Field**: enviar campo extra não autorizado em `workshopOrders` -> rejeitado por `keys().hasOnly(...)`.
2. **Estado inicial forjado na criação pública**: enviar `workshopOrders` com `status: 'Concluído'` ou `paymentStatus: 'Pago'` -> rejeitado.
3. **Valor financeiro forjado na criação pública**: enviar `quoteAmount: 1000` ou `amountPaid: 500` sem ser staff -> rejeitado.
4. **Auto-promoção a técnico**: utilizador não-admin tenta escrever em `workshopTechnicians/{uid}` -> rejeitado (`isAdmin()`).
5. **ID envenenado**: criar documento em `workshopOrders` com ID inválido ou > 32 chars -> rejeitado por `isValidWorkshopId`.
6. **Timestamp forjado**: criar documento com `createdAt` diferente de `request.time` -> rejeitado.
7. **Criação órfã**: criar `workshopOrders/{id}` sem criar `workshopOrderStatus/{id}` na mesma transacção -> rejeitado por `existsAfter`.
8. **Listagem pública de PII da oficina**: tentar `list` em `/workshopOrders` sem ser staff -> rejeitado.
9. **Listagem de estados públicos da oficina**: tentar `list` em `/workshopOrderStatus` -> rejeitado (`allow list: if false`).
10. **Alteração indevida de orçamento pelo cliente**: cliente tenta aprovar orçamento quando `existing().status != 'Aguarda aprovação'` ou tenta mudar `quoteAmount` -> rejeitado por `affectedKeys().hasOnly(...)` e bloqueio de transição.
11. **Array gigante em peças**: enviar `partsUsed` com > 15 itens ou `history` com > 25 itens -> rejeitado.
12. **Stock negativo**: tentar gravar `workshopParts` com `quantity < 0` -> rejeitado.
