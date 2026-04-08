const express = require('express'); // Biblioteca para criar o servidor web
const app = express(); // Criando uma aplicação Express
const mongoose = require('mongoose'); // Biblioteca para conectar ao MongoDB
const bycrypt = require('bcrypt'); // Biblioteca para hash de senhas
const jsonwebtoken = require('jsonwebtoken'); // Biblioteca para criar e verificar tokens JWT
const jwtSecret = "segredosupersecreto"; // Chave secreta para assinar os tokens JWT




const CadastrarAdmin = async () => {
    const existe = await Usuario.findOne({ nome: "joao" });
    if (existe) return; // já existe, não cria de novo

    const senhaPura = "123456";
    const senhaHash = await bycrypt.hash(senhaPura, 10);
    const admin = new Usuario({ nome: "joao", senhaHash });
    await admin.save();
}
// Conectando ao banco de dados MongoDB
mongoose.connect('mongodb://localhost:27017/autenticacaouser')
    .then(() => {
        console.log('MongoDB conectado')
        CadastrarAdmin();
    })
    .catch(err => console.error('Erro ao conectar no MongoDB:', err.message)); 





// Criando o molde do Usuário
const Usuario = mongoose.model('Usuario', {
    nome: String,
    senhaHash: String,
    corFavorita: String 
});


// O "tradutor" que permite ao Express ler o formulário HTML e criar o req.body
app.use(express.urlencoded({ extended: true }));

// Rota para exibir o index
app.get('/index', function(req, res) {
    res.sendFile(__dirname + "/index.html");
});

// Rota para exibir o formulário de login
app.get('/login', function(req, res) {
    res.sendFile(__dirname + "/login.html");
});

// Rota para exibir o formulário de cadastro
app.get('/cadastro', function(req, res){
    res.sendFile(__dirname + "/cadastro.html");
})

// Rota para processar o formulário de login
app.post('/login', async function(req, res) {

    // Pegando a senha do formulário
    const {senha} = req.body;

    // Pegando o usuário do banco de dados
    const usuario = await Usuario.findOne({nome: req.body.usuario});

    // Verificando se o usuário existe e se a senha está correta
    if (usuario){
        const senhaBate = await bycrypt.compare(senha, usuario.senhaHash);

        if (senhaBate){

            await Usuario.findOneAndUpdate( 
            {nome: req.body.usuario}, 
            {corFavorita: req.body.corFavorita} 
            );

            // Gerando um token JWT para o usuário autenticado expirando em 1 hora
            const token = jsonwebtoken.sign({id: usuario._id}, jwtSecret, {expiresIn: '1h'});
            res.json({ 
                    sucesso: true,
                    cor: req.body.corFavorita,
                    token: token
            });
        }
        else {
            res.json({sucesso: false, mensagem: "Senha incorreta!"});
        }

    }
    else { res.json({sucesso: false, mensagem: "Usuário não encontrado!"}); }

});

// comando para iniciar o servidor
app.listen(3000, function() {
    console.log("Sevidor iniciado com sucesso na porta 3000");
});