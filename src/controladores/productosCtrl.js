
import { conmysql } from '../bd.js'

// listar productos
export const getProductos = async (req, res) => {
    try {
        const [result] = await conmysql.query(
            'SELECT * FROM productos'
        )

        res.json({
            total: result.length,
            data: result
        })

    } catch (error) {
        return res.status(500).json({
            message: "error en el servidor"
        })
    }
}

// buscar producto por id
export const getProductosXID = async (req, res) => {
    try {
        const [result] = await conmysql.query(
            'SELECT * FROM productos WHERE prod_id=?',
            [req.params.id]
        )

        res.json({
            total: result.length,
            data: result
        })

    } catch (error) {
        return res.status(500).json({
            message: "error en el servidor"
        })
    }
}


// insertar producto - POST
export const postProductos = async (req, res) => {
    try {
        const {
            prod_codigo,
            prod_nombre,
            prod_precio,
            prod_stock,
            prod_activo
        } = req.body

        if (!req.file) {
            return res.status(400).json({
                message: "Debe seleccionar una fotografía del producto"
            })
        }

        const prod_imagen = `/uploads/${req.file.filename}`

        const [result] = await conmysql.query(
            `INSERT INTO productos
            (prod_codigo, prod_nombre, prod_imagen,
            prod_precio, prod_stock, prod_activo)
            VALUES (?, ?, ?, ?, ?, ?)`,
            [
                prod_codigo,
                prod_nombre,
                prod_imagen,
                prod_precio,
                prod_stock,
                prod_activo
            ]
        )

        res.status(201).json({
            message: "Producto insertado correctamente",
            id: result.insertId,
            imagen: prod_imagen
        })

    } catch (error) {
        return res.status(500).json({
            message: "Error al insertar producto",
            error: error.message
        })
    }
}



// modificar producto - PUT
export const putProductos = async (req, res) => {
    try {
        const {
            prod_codigo,
            prod_nombre,
            prod_precio,
            prod_stock,
            prod_activo
        } = req.body

        const [actual] = await conmysql.query(
            'SELECT prod_imagen FROM productos WHERE prod_id=?',
            [req.params.id]
        )

        if (actual.length === 0) {
            return res.status(404).json({
                message: "Producto no encontrado"
            })
        }

        const prod_imagen = req.file
            ? `/uploads/${req.file.filename}`
            : actual[0].prod_imagen

        const [result] = await conmysql.query(
            `UPDATE productos SET
            prod_codigo=?,
            prod_nombre=?,
            prod_imagen=?,
            prod_precio=?,
            prod_stock=?,
            prod_activo=?
            WHERE prod_id=?`,
            [
                prod_codigo,
                prod_nombre,
                prod_imagen,
                prod_precio,
                prod_stock,
                prod_activo,
                req.params.id
            ]
        )

        res.json({
            message: "Producto modificado correctamente",
            imagen: prod_imagen
        })

    } catch (error) {
        return res.status(500).json({
            message: "Error al modificar producto",
            error: error.message
        })
    }
}


// modificar parcialmente producto - PATCH
export const patchProductos = async (req, res) => {
    try {
        const camposPermitidos = [
            'prod_codigo',
            'prod_nombre',
            'prod_precio',
            'prod_stock',
            'prod_activo'
        ]

        const datos = Object.keys(req.body)
            .filter(campo => camposPermitidos.includes(campo))

        const valores = datos.map(campo => req.body[campo])

        if (req.file) {
            datos.push('prod_imagen')
            valores.push(`/uploads/${req.file.filename}`)
        }

        if (datos.length === 0) {
            return res.status(400).json({
                message: "No hay campos válidos para modificar"
            })
        }

        const sql = `UPDATE productos SET
            ${datos.map(campo => `${campo}=?`).join(', ')}
            WHERE prod_id=?`

        valores.push(req.params.id)

        const [result] = await conmysql.query(sql, valores)

        if (result.affectedRows === 0) {
            return res.status(404).json({
                message: "Producto no encontrado o sin cambios"
            })
        }

        res.json({
            message: "Producto actualizado parcialmente",
            imagen: req.file
                ? `/uploads/${req.file.filename}`
                : undefined
        })

    } catch (error) {
        return res.status(500).json({
            message: "Error al modificar producto",
            error: error.message
        })
    }
}


// eliminar producto - DELETE
export const deleteProductos = async (req, res) => {
    try {
        const [result] = await conmysql.query(
            'DELETE FROM productos WHERE prod_id=?',
            [req.params.id]
        )

        if (result.affectedRows === 0) {
            return res.status(404).json({
                message: "Producto no encontrado"
            })
        }

        res.json({
            message: "Producto eliminado correctamente"
        })

    } catch (error) {
        return res.status(500).json({
            message: "Error al eliminar producto",
            error: error.message
        })
    }
}
