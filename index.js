const express = require("express");
const app = express();
const bodyParser = require("body-parser");
const connection = require('./database/database');
const Pergunta = require("./database/Pergunta");
const Resposta = require("./database/Resposta");

//DB
connection.authenticate().then(() => {
    console.log("Conectado");
}).catch((erro) => {
    console.log(erro);
});

//View Engine
app.set('view engine', 'ejs');
app.use(express.static('public'));

//Body parser
app.use(bodyParser.urlencoded({extended: false}));
app.use(bodyParser.json());

//Rotas
app.get("/", function(req, res){
    Pergunta.findAll({ raw: true, order: [['id', 'DESC']] }).then((perguntas) =>{
        console.log(perguntas);
        res.render("index",{
            perguntas: perguntas
        });
    })
});

app.get("/perguntar", (req, res) =>{
    res.render("perguntar");
});

app.post("/salvarpergunta", (req, res) =>{
    let titulo = req.body.titulo;
    let descricao = req.body.descricao;
    Pergunta.create({
        titulo: titulo,
        descricao: descricao
    }).then(() => {
        console.log("Pergunta enviada com sucesso!");
        res.redirect("/")
    });
});

app.get("/pergunta/:id", (req, res) =>{
    let id = req.params.id;
    Pergunta.findOne({
        where: {id: id}
    }).then(pergunta => {
        if(pergunta != undefined){

            Resposta.findAll({
                where: {perguntaid: pergunta.id},
                order: [['id', 'DESC']]
            }).then(respostas => {
                res.render("pergunta", {
                    pergunta: pergunta,
                    respostas: respostas
                });
            });

        } else {
            res.redirect("/")
        }
    })
});

app.post("/salvaresposta", (req, res) =>{
    let corpo = req.body.corpo;
    let idpergunta = req.body.idpergunta;
    Resposta.create({
        corpo: corpo,
        perguntaid: idpergunta
    }).then(() =>{
        console.log("Resposta enviada com sucesso");
        res.redirect("/pergunta/"+idpergunta);
    });
});

app.listen(8080, () => {
    console.log("App rodando");
});