
const express = require('express');
const cors = require('cors');
const pool = require('./config/db');
const tarefasRoute = require('./routes/tarefasRoute');

require('dotenv').config();

const app = express();

// Middlewares
app.use(cors());
app.use(express.json());

// Rota inicial
app.get('/', (req, res) => {
    res.send('API TaskFlow funcionando!');
});

// Teste do banco
app.get('/api/test-db', async (req, res) => {
    try {
        const resultado = await pool.query(
            'SELECT NOW() AS horario'
        );

        res.json({
            mensagem: 'Banco de dados conectado!',
            horario: resultado.rows[0].horario
        });

    } catch (error) {
        console.error(error);
        res.status(500).json({
            erro: 'Não foi possível conectar ao banco.'
        });
    }
});

// Rotas das tarefas
app.use('/api/tarefas', tarefasRoute);

const PORT = process.env.PORT || 3001;

app.listen(PORT, () => {
    console.log(`Servidor rodando na porta ${PORT}`);
});
