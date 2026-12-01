
import { conmysql } from '../bd.js'

// REGISTRAR PEDIDO - POST
export const postPedidos = async (req, res) => {
    let conexion

    try {
        const { cli_id, usr_id, ped_observacion, productos } = req.body

        if (!cli_id || !usr_id || !Array.isArray(productos) || productos.length === 0) {
            return res.status(400).json({
                message: "Debe enviar cliente, usuario y productos"
            })
        }

        conexion = await conmysql.getConnection()
        await conexion.beginTransaction()

        const ped_numero = `PED-${Date.now()}`

        const [pedido] = await conexion.query(
            `INSERT INTO pedidos
            (ped_numero, cli_id, usr_id, ped_observacion)
            VALUES (?, ?, ?, ?)`,
            [ped_numero, cli_id, usr_id, ped_observacion || null]
        )

        for (const producto of productos) {
            const { prod_id, det_cantidad } = producto

            if (!prod_id || !Number.isInteger(det_cantidad) || det_cantidad <= 0) {
                throw new Error("Producto o cantidad inválida")
            }

            const [datos] = await conexion.query(
                'SELECT prod_precio FROM productos WHERE prod_id = ?',
                [prod_id]
            )

            if (datos.length === 0) {
                throw new Error(`Producto ${prod_id} no encontrado`)
            }

            await conexion.query(
                `INSERT INTO pedidos_detalle
                (ped_id, prod_id, det_cantidad, det_precio)
                VALUES (?, ?, ?, ?)`,
                [pedido.insertId, prod_id, det_cantidad, datos[0].prod_precio]
            )
        }

        await conexion.commit()

        res.status(201).json({
            message: "Pedido registrado correctamente",
            ped_id: pedido.insertId,
            ped_numero
        })

    } catch (error) {
        if (conexion) await conexion.rollback()

        res.status(500).json({
            message: "Error al registrar pedido",
            error: error.message
        })

    } finally {
        if (conexion) conexion.release()
    }
}


// LISTAR TODOS LOS PEDIDOS - GET
export const getPedidos = async (req, res) => {
    try {
        const [result] = await conmysql.query(`
            SELECT
                p.*,
                d.det_id,
                d.prod_id,
                d.det_cantidad,
                d.det_precio,
                d.det_subtotal
            FROM pedidos p
            LEFT JOIN pedidos_detalle d ON p.ped_id = d.ped_id
            ORDER BY p.ped_id DESC
        `)

        res.json({
            total: result.length,
            data: result
        })

    } catch (error) {
        res.status(500).json({
            message: "Error al consultar pedidos",
            error: error.message
        })
    }
}


// BUSCAR PEDIDO POR ID - GET
export const getPedidosXID = async (req, res) => {
    try {
        const [result] = await conmysql.query(`
            SELECT
                p.*,
                d.det_id,
                d.prod_id,
                d.det_cantidad,
                d.det_precio,
                d.det_subtotal
            FROM pedidos p
            LEFT JOIN pedidos_detalle d ON p.ped_id = d.ped_id
            WHERE p.ped_id = ?
        `, [req.params.id])

        if (result.length === 0) {
            return res.status(404).json({
                message: "Pedido no encontrado"
            })
        }

        res.json({
            total: result.length,
            data: result
        })

    } catch (error) {
        res.status(500).json({
            message: "Error al consultar pedido",
            error: error.message
        })
    }
}


// MODIFICAR PEDIDO COMPLETO - PUT
export const putPedidos = async (req, res) => {
    let conexion

    try {
        const {
            cli_id,
            usr_id,
            ped_estado,
            ped_observacion,
            productos
        } = req.body

        if (!cli_id || !usr_id || !Array.isArray(productos) || productos.length === 0) {
            return res.status(400).json({
                message: "Debe enviar cliente, usuario y productos"
            })
        }

        conexion = await conmysql.getConnection()
        await conexion.beginTransaction()

        const [pedido] = await conexion.query(
            `UPDATE pedidos SET
                cli_id = ?,
                usr_id = ?,
                ped_estado = ?,
                ped_observacion = ?
            WHERE ped_id = ?`,
            [
                cli_id,
                usr_id,
                ped_estado || 'PENDIENTE',
                ped_observacion || null,
                req.params.id
            ]
        )

        if (pedido.affectedRows === 0) {
            await conexion.rollback()
            return res.status(404).json({
                message: "Pedido no encontrado"
            })
        }

        await conexion.query(
            'DELETE FROM pedidos_detalle WHERE ped_id = ?',
            [req.params.id]
        )

        for (const producto of productos) {
            const { prod_id, det_cantidad } = producto

            if (!prod_id || !Number.isInteger(det_cantidad) || det_cantidad <= 0) {
                throw new Error("Producto o cantidad inválida")
            }

            const [datos] = await conexion.query(
                'SELECT prod_precio FROM productos WHERE prod_id = ?',
                [prod_id]
            )

            if (datos.length === 0) {
                throw new Error(`Producto ${prod_id} no encontrado`)
            }

            await conexion.query(
                `INSERT INTO pedidos_detalle
                (ped_id, prod_id, det_cantidad, det_precio)
                VALUES (?, ?, ?, ?)`,
                [req.params.id, prod_id, det_cantidad, datos[0].prod_precio]
            )
        }

        await conexion.commit()

        res.json({
            message: "Pedido modificado correctamente"
        })

    } catch (error) {
        if (conexion) await conexion.rollback()

        res.status(500).json({
            message: "Error al modificar pedido",
            error: error.message
        })

    } finally {
        if (conexion) conexion.release()
    }
}


// MODIFICAR PARCIALMENTE PEDIDO - PATCH
export const patchPedidos = async (req, res) => {
    try {
        const camposPermitidos = [
            'ped_estado',
            'ped_observacion'
        ]

        const datos = Object.keys(req.body)
            .filter(campo => camposPermitidos.includes(campo))

        if (datos.length === 0) {
            return res.status(400).json({
                message: "No hay campos válidos para modificar"
            })
        }

        const valores = datos.map(campo => req.body[campo])

        const sql = `UPDATE pedidos SET
            ${datos.map(campo => `${campo} = ?`).join(', ')}
            WHERE ped_id = ?`

        valores.push(req.params.id)

        const [result] = await conmysql.query(sql, valores)

        if (result.affectedRows === 0) {
            return res.status(404).json({
                message: "Pedido no encontrado o sin cambios"
            })
        }

        res.json({
            message: "Pedido actualizado parcialmente"
        })

    } catch (error) {
        res.status(500).json({
            message: "Error al actualizar pedido",
            error: error.message
        })
    }
}


// ELIMINAR PEDIDO - DELETE
export const deletePedidos = async (req, res) => {
    let conexion

    try {
        conexion = await conmysql.getConnection()
        await conexion.beginTransaction()

        const [pedido] = await conexion.query(
            'SELECT ped_id FROM pedidos WHERE ped_id = ?',
            [req.params.id]
        )

        if (pedido.length === 0) {
            await conexion.rollback()
            return res.status(404).json({
                message: "Pedido no encontrado"
            })
        }

        await conexion.query(
            'DELETE FROM pedidos_detalle WHERE ped_id = ?',
            [req.params.id]
        )

        await conexion.query(
            'DELETE FROM pedidos WHERE ped_id = ?',
            [req.params.id]
        )

        await conexion.commit()

        res.json({
            message: "Pedido eliminado correctamente"
        })

    } catch (error) {
        if (conexion) await conexion.rollback()

        res.status(500).json({
            message: "Error al eliminar pedido",
            error: error.message
        })

    } finally {
        if (conexion) conexion.release()
    }
}

