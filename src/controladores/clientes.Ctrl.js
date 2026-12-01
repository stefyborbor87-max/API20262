import {conmysql} from '../bd.js'

//listar los clientes "select * from clientes"

export const getClientes=async(req,res)=>{
    try {
        const [result]=await conmysql.query('select * from clientes')
        res.json({
            total: result.length,
            data:result
        })
    }catch (error){
        return res.status(500).json({message: "error en el servidor"})
    }
}

//buscar por id
export const getClientesXID=async(req,res)=>{
    try {
        const [result]=await conmysql.query('select * from clientes where cli_id=?',[req.params.id])
        res.json({
            total: result.length,
            data:result
        })
    }catch (error){
        return res.status(500).json({message: "error en el servidor"})
    }
}

// insertar clientes
export const postClientes = async (req, res) => {
    try {
        const {
            cli_identificacion,
            cli_nombre,
            cli_correo,
            cli_telefono,
            cli_direccion,
            cli_ciudad,
            cli_pais
        } = req.body

        const [result] = await conmysql.query(
            `INSERT INTO clientes
            (cli_identificacion, cli_nombre, cli_correo,
            cli_telefono, cli_direccion, cli_ciudad, cli_pais)
            VALUES (?, ?, ?, ?, ?, ?, ?)`,
            [
                cli_identificacion,
                cli_nombre,
                cli_correo,
                cli_telefono,
                cli_direccion,
                cli_ciudad,
                cli_pais
            ]
        )

        res.status(201).json({
            message: "Cliente insertado correctamente",
            id: result.insertId
        })

    } catch (error) {
        return res.status(500).json({
            message: "Error al insertar cliente",
            error: error.message
        })
    }
}


// modificar cliente - PUT
export const putClientes = async (req, res) => {
    try {
        const {
            cli_identificacion,
            cli_nombre,
            cli_correo,
            cli_telefono,
            cli_direccion,
            cli_ciudad,
            cli_pais
        } = req.body

        const [result] = await conmysql.query(
            `UPDATE clientes SET
            cli_identificacion=?,
            cli_nombre=?,
            cli_correo=?,
            cli_telefono=?,
            cli_direccion=?,
            cli_ciudad=?,
            cli_pais=?
            WHERE cli_id=?`,
            [
                cli_identificacion,
                cli_nombre,
                cli_correo,
                cli_telefono,
                cli_direccion,
                cli_ciudad,
                cli_pais,
                req.params.id
            ]
        )

        if (result.affectedRows === 0) {
            return res.status(404).json({
                message: "Cliente no encontrado"
            })
        }

        res.json({
            message: "Cliente modificado correctamente"
        })

    } catch (error) {
        return res.status(500).json({
            message: "Error al modificar cliente",
            error: error.message
        })
    }
}


// modificar parcialmente cliente - PATCH
export const patchClientes = async (req, res) => {
    try {
        const camposPermitidos = [
            'cli_identificacion',
            'cli_nombre',
            'cli_correo',
            'cli_telefono',
            'cli_direccion',
            'cli_ciudad',
            'cli_pais'
        ]

        const datos = Object.keys(req.body)
            .filter(campo => camposPermitidos.includes(campo))

        if (datos.length === 0) {
            return res.status(400).json({
                message: "No hay campos válidos para modificar"
            })
        }

        const valores = datos.map(campo => req.body[campo])

        const sql = `UPDATE clientes SET
            ${datos.map(campo => `${campo}=?`).join(', ')}
            WHERE cli_id=?`

        valores.push(req.params.id)

        const [result] = await conmysql.query(sql, valores)

        if (result.affectedRows === 0) {
            return res.status(404).json({
                message: "Cliente no encontrado o sin cambios"
            })
        }

        res.json({
            message: "Cliente actualizado parcialmente"
        })

    } catch (error) {
        return res.status(500).json({
            message: "Error al modificar cliente",
            error: error.message
        })
    }
}



// eliminar cliente - DELETE
export const deleteClientes = async (req, res) => {
    try {
        const [result] = await conmysql.query(
            'DELETE FROM clientes WHERE cli_id=?',
            [req.params.id]
        )

        if (result.affectedRows === 0) {
            return res.status(404).json({
                message: "Cliente no encontrado"
            })
        }

        res.json({
            message: "Cliente eliminado correctamente"
        })

    } catch (error) {
        return res.status(500).json({
            message: "Error al eliminar cliente",
            error: error.message
        })
    }
}
