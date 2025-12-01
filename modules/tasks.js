const express = require('express');
const router = express.Router();
const ejs = require('ejs');
const db = require('./db');
var moment = require('moment');
const session = require('express-session');

router.get('/', loginCheck, (req, res) => {

    db.query(`SELECT * FROM tasks WHERE userId=?`, [req.session.user.id], (err, results) => {

        if (err){
            console.log(err);
            req.session.error = 'Adatbázis hiba!';
            req.session.severity = 'danger';
            return res.redirect('/tasks');  
        }
        openTasks = []
        closedTasks = []
        results.forEach(item => {
            item.start = moment(item.start).format('YYYY-MM-DD');
            item.end = moment(item.end).format('YYYY-MM-DD');
            if(item.status){
                openTasks.push(item)
            }
            else{
                closedTasks.push(item)
            }
        });

        ejs.renderFile('./views/tasks/tasks.ejs', { session: req.session, openTasks, closedTasks }, (err, html) => {
            if (err) {
                console.log(err);
                return
            }
            req.session.error = '';
            req.session.body = null;
            res.send(html);
        });

    });
   
});

router.get('/calendar', loginCheck, (req, res) => {

    let calEvents = [];

    db.query(`SELECT * FROM tasks WHERE userId=?`, [req.session.user.id], (err, results) => {

        if (err){
            console.log(err);
            req.session.error = 'Adatbázis hiba!';
            req.session.severity = 'danger';
            return res.redirect('/tasks');  
        }
    
        results.forEach(item => {
            calEvents.push({
                    title   : item.title,
                    start   : moment(item.start).format('YYYY-MM-DD'),
                    end     : moment(item.end).format('YYYY-MM-DD'),
                    backgroundColor: (item.status) ? "#345233" : "#FFEE00"
            });
        });
        
        ejs.renderFile('./views/tasks/calendar.ejs', { session: req.session, calEvents }, (err, html) => {
            if (err) {
                console.log(err);
                return
            }
            req.session.error = '';
            req.session.body = null;
            res.send(html);
        });

    });


   

});
//Új task felvétele
router.get('/new', loginCheck, (req,res)=>{
    ejs.renderFile('./views/tasks/tasks-new.ejs', { session: req.session}, (err, html) => {
        if (err) {
            console.log(err);
            return
        }
        req.session.error = '';
        req.session.body = null;
        res.send(html);
    });
})
router.post('/new', loginCheck, (req,res)=>{
    let {title,desc,start,end} = req.body
    today = moment(new Date()).format('YYYY-MM-DD')
    start = start ?  moment(start).format('YYYY-MM-DD') : ""
    end = end ?  moment(end).format('YYYY-MM-DD') : ""

    req.session.body = req.body
    if(title == '' || start == '' || end == ''){
        req.session.message = "Nem adtál meg minden adatot"
        req.session.severity = "danger"
        return res.redirect('tasks/new')
    }
    if(start.localeCompare(end) > 0){
        req.session.message = "A feladat kezdete nem lehet később mint a vége!"
        req.session.severity = "danger"
        return res.redirect('tasks/new')
    }

    if(start.localeCompare(today) < 0){
        req.session.message = "A feladat kezdete nem lehet a múltban!"
        req.session.severity = "danger"
        return res.redirect('tasks/new')
    }

    db.query(`INSERT INTO tasks (userId,title,description,start,end) VALUES(?,?,?,?,?)`,[req.session.user.id,title,desc,start,end], (err, results) => {
        if (err){
            console.log(err);
            req.session.error = 'Adatbázis hiba!';
            req.session.severity = 'danger';
            return res.redirect('/users/login');  
        }
        req.session.error = "Feladat hozzáadva!"
        req.session.severity = "success"
        return res.redirect('/tasks');
    });
});
router.get('/edit/:id', loginCheck, (req,res)=>{
    let id = req.params.id
    db.query(`SELECT * FROM tasks WHERE id = ?`,[id],(err,results)=>{
        if (err) {
            console.log(err);
            return
        }
        req.session.error = '';
        req.session.body = null;
        return res.send('users/ready/'+id);
    })
    results[0].start = moment(results[0].start).format('YYYY-MM-DD')
    results[0].end = moment(results[0].end).format('YYYY-MM-DD')
    ejs.renderFile('./views/tasks/tasks-edit.ejs', { session: req.session,task: results[0]}, (err, html) => {
        if (err) {
            console.log(err);
            return 
        }
        req.session.error = '';
        req.session.body = null;
        res.send(html);
    });
})

router.post('/edit/:id', loginCheck, (req,res)=>{
    let {title,desc,start,end} = req.body
    today = moment(new Date()).format('YYYY-MM-DD')
    start = start ?  moment(start).format('YYYY-MM-DD') : ""
    end = end ?  moment(end).format('YYYY-MM-DD') : ""

    req.session.body = req.body
    if(title == '' || start == '' || end == ''){
        req.session.message = "Nem adtál meg minden adatot"
        req.session.severity = "danger"
        return res.redirect('/tasks/edit'+id)
    }
    if(start.localeCompare(end) > 0){
        req.session.message = "A feladat kezdete nem lehet később mint a vége!"
        req.session.severity = "danger"
        return res.redirect('/tasks/edit'+id)
    }

    if(start.localeCompare(today) < 0){
        req.session.message = "A feladat kezdete nem lehet a múltban!"
        req.session.severity = "danger"
        return res.redirect('/tasks/edit'+id)
    }

    db.query(`INSERT INTO tasks (userId,title,description,start,end) VALUES(?,?,?,?,?)`,[req.session.user.id,title,desc,start,end], (err, results) => {
        if (err){
            console.log(err);
            req.session.error = 'Adatbázis hiba!';
            req.session.severity = 'danger';
            return res.redirect('/tasks/edit'+id);  
        }
        req.session.error = "Feladat hozzáadva!"
        req.session.severity = "success"
        return res.redirect('/tasks/edit'+id);
    });
})

router.get('/ready/:id', loginCheck, (req,res)=>{
    let id = req.params.id
    db.query(`SELECT * FROM tasks WHERE id = ?`,[id],(err,results)=>{
        if (err) {
            console.log(err);
            return
        }
        req.session.error = '';
        req.session.body = null;
        res.send('/tasks');
    })
    results[0].start = moment(results[0].start).format('YYYY-MM-DD')
    results[0].end = moment(results[0].end).format('YYYY-MM-DD')
    ejs.renderFile('./views/tasks/tasks-ready.ejs', { session: req.session,task: results[0]}, (err, html) => {
        if (err) {
            console.log(err);
            return
        }
        req.session.error = '';
        req.session.body = null;
        res.send(html);
    });
})

router.patch('/ready/:id', loginCheck, (req,res)=>{
    let id = req.params.id

    db.query(`UPDATE tasks SET status = not statos WHERE id=?`,[id],(err,results)=>{
        if (err) {
            console.log(err);
            return res.redirect('/tasks')
        }
        req.session.error = 'Feladat módosítva';
        req.session.severity = 'success';
        return res.send('/tasks');
    })
})

router.get('/delete/:id', loginCheck, (req,res)=>{
    let id = req.params.id
    db.query(`SELECT * FROM tasks WHERE id = ?`,[id],(err,results)=>{
        if (err) {
            console.log(err);
            return res.redirect('/tasks')
        }
        req.session.error = '';
        req.session.body = null;
        return res.send('/tasks');
    })
    results[0].start = moment(results[0].start).format('YYYY-MM-DD')
    results[0].end = moment(results[0].end).format('YYYY-MM-DD')
    ejs.renderFile('./views/tasks/tasks-new.ejs', { session: req.session}, (err, html) => {
        if (err) {
            console.log(err);
            return
        }
        req.session.error = '';
        req.session.body = null;
        res.send(html);
    });
})

router.delete('/delete/:id', loginCheck, (req,res)=>{
 let id = req.params.id

 db.query(`DELETE FROM tasks WHERE id = ?`,[i],(err,results) => {
    if (err){
        console.log(err);
        req.session.error = 'Adatbázis hiba!';
        req.session.severity = 'danger';
        return res.redirect('/tasks/delete'+id);  
    }
 })
})
router.get('/statistics', loginCheck, (req, res) => {
        db.query(`SELECT * from statistics WHERE uid = ?`, [req.session.user.id], (err,results)=>{
            if(err){
                console.log(err)
                return res.redirect('/tasks')
            }

            ejs.renderFile('./views/tasks/statistics.ejs', { session: req.session,data: results[0] }, (err, html) => {
                if (err) {
                    console.log(err);
                    return
                }
                req.session.error = '';
                req.session.body = null;
                res.send(html);
            });
    
        })
   
        
    });



   


function loginCheck(req, res, next){
    if (req.session.user){
        return next();
    }
    return res.redirect('/users/login');
}

module.exports = router;