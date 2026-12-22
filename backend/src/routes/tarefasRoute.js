
const express = require('express');
const router = express.Router();

const pool = require('../config/db');

// 1. LISTAR TODAS AS TAREFAS
router.get('/', async (req, res) => {
    try {
        const resultado = await pool.query(
            'SELECT * FROM tarefas ORDER BY id DESC'
        );

        res.json(resultado.rows);

    } catch (error) {
        console.error(error);
        res.status(500).json({ erro: 'Erro ao buscar tarefas.' });
    }
});

// 2. BUSCAR UMA TAREFA PELO ID
router.get('/:id', async (req, res) => {
    try {
        const { id } = req.params;

        const resultado = await pool.query(
            'SELECT * FROM tarefas WHERE id = $1',
            [id]
        );

        if (resultado.rows.length === 0) {
            return res.status(404).json({
                erro: 'Tarefa não encontrada.'
            });
        }

        res.json(resultado.rows[0]);

    } catch (error) {
        console.error(error);
        res.status(500).json({ erro: 'Erro ao buscar tarefa.' });
    }
});

// 3. CADASTRAR UMA TAREFA

// 3. CADASTRAR UMA TAREFA
router.post('/', async (req, res) => {
    try {
        const { titulo, descricao, concluida } = req.body;

        if (!titulo || !titulo.trim()) {
            return res.status(400).json({
                erro: 'O título é obrigatório.'
            });
        }

        const resultado = await pool.query(
            `INSERT INTO tarefas (titulo, descricao, concluida)
             VALUES ($1, $2, $3)
             RETURNING *`,
            [
                titulo.trim(),
                descricao || null,
                concluida ?? false
            ]
        );

        res.status(201).json(resultado.rows[0]);

    } catch (error) {
        console.error(error);

        res.status(500).json({
            erro: 'Erro ao cadastrar tarefa.'
        });
    }
});


// 4. EDITAR UMA TAREFA
router.put('/:id', async (req, res) => {
    try {
        const { id } = req.params;
        const { titulo, descricao, concluida } = req.body;

        if (!titulo || !titulo.trim()) {
            return res.status(400).json({
                erro: 'O título é obrigatório.'
            });
        }

        const resultado = await pool.query(
            `UPDATE tarefas
             SET titulo = $1,
                 descricao = $2,
                 concluida = $3
             WHERE id = $4
             RETURNING *`,
            [titulo.trim(), descricao || null, concluida, id]
        );

        if (resultado.rows.length === 0) {
            return res.status(404).json({
                erro: 'Tarefa não encontrada.'
            });
        }

        res.json(resultado.rows[0]);

    } catch (error) {
        console.error(error);
        res.status(500).json({ erro: 'Erro ao editar tarefa.' });
    }
});

// 5. EXCLUIR UMA TAREFA
router.delete('/:id', async (req, res) => {
    try {
        const { id } = req.params;

        const resultado = await pool.query(
            'DELETE FROM tarefas WHERE id = $1 RETURNING *',
            [id]
        );

        if (resultado.rows.length === 0) {
            return res.status(404).json({
                erro: 'Tarefa não encontrada.'
            });
        }

        res.json({
            mensagem: 'Tarefa excluída com sucesso!'
        });

    } catch (error) {
        console.error(error);
        res.status(500).json({ erro: 'Erro ao excluir tarefa.' });
    }
});

module.exports = router;
