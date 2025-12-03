const express = require('express');
const router = express.Router();
const pug = require('pug');
const db = require('./db');

router.get('/', (req, res) => {
    pug.renderFile('./views/system/index.pug', { session: req.session }, (err, html)=>{
        if (err){
            console.log(err);
            return
        }
        console.log(req.session.user)
        req.session.error = '';
        res.send(html);
    });
});

module.exports = router;