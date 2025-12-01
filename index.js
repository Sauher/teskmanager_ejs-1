require('dotenv').config();
const express = require('express');
var session = require('express-session');
const app = express();
const port = process.env.PORT || 3000;

// middlewares
app.use(express.json());
app.use(express.urlencoded({extended: true}));
app.use('/assets', express.static('assets'));
app.use(session({
    secret: process.env.SESSION_SECRET
}));

// routes
const core = require('./modules/core');
app.use('/', core);

const users = require('./modules/users');
app.use('/users', users);

const tasks = require('./modules/tasks');
app.use('/tasks', tasks);


// listening
app.listen(port, ()=>{
    console.log(`Server listening on port ${port}...`);
});