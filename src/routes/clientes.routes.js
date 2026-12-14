import {Router}from 'express'
import { getClientes,getClientesXID,postClientes,putClientes,patchClientes,deleteClientes } from '../controladores/clientes.Ctrl.js'

const router=Router();

router.get('/clientes', getClientes)
router.get('/clientes/:id', getClientesXID)
router.post('/clientes', postClientes)
router.put('/clientes/:id', putClientes)
router.patch('/clientes/:id', patchClientes)
router.delete('/clientes/:id', deleteClientes)

//router.post('/clientes',postClientes)
export default router