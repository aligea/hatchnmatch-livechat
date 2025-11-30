"use strict";
require('../lib/date.js');
var dateFormat = require('dateformat');
var self = {};

(function (global) {
    var express = require('express');
    var http = require('http');
    var app = express();

    // var WebSocket = require('ws');
    var dirtyWords = require('../lib/dirtywords.json');
    var server = http.createServer(app);
    var io = require('socket.io')(server);
    var connectCounter = 0;
    var lastChatId = 0;
    var dbFn = (function () {
        var self = {};
        var mysql = require('mysql');
        var dbConfig = {
            host: "hatchmarket.southeastasia.cloudapp.azure.com",
            user: "mysqluser",
            password: "LMIJdb1Mk1juZgdd",
            database: "dbhatcher"
        };

        self.insertChat = function (obj, callback) {
            var connection = mysql.createConnection(dbConfig);
            var sql = 'INSERT INTO chatting SET ?';

            /*
             var sql = "INSERT INTO chatting \n\
             (pid, cuser, ctext) \n\
             VALUES \n\
             ('@pid', '@cuser', '@ctext') ";
             
             sql = sql.replace('@pid', obj.pid);
             sql = sql.replace('@cuser', obj.cuser);
             sql = sql.replace('@ctext', obj.ctext.toString());
             */
            connection.connect();
            connection.query(sql, obj, function (error, res) {
                if (error) {
                    console.log(error);
                    return;
                }

                var result = Object(obj);
                result.id = res.insertId;
                result.cdate = dateFormat(new Date(), "HH:MM");

                lastChatId = Number(res.insertId);

                callback(result);

                //console.log('Last insert ID:', res.insertId);
            });
            connection.end();
        };
        self.loadChatHistory = function (callback) {
            var d1 = (2).hours().ago();
            var limitdate = dateFormat(d1, "yyyy-mm-dd HH:MM:ss");
            var connection = mysql.createConnection(dbConfig);
            var sql = "SELECT id, pid, cdate, ctext,cuser, DATE_FORMAT(cdate,'%H:%i')as cdate \n\
            FROM chatting \n\
            WHERE cdate >='@date' \n\
            ORDER BY id DESC \n\
            LIMIT 50";

            sql = sql.replace('@date', limitdate);
            //console.log(sql);

            connection.connect();
            connection.query(sql, function (error, rows, fields) {
                if (error) {
                    console.log(error);
                    return;
                }

                var result = [];
                for (var i = 0; i < rows.length; i++) {
                    var oid = Number(rows[i].id);
                    if (oid > lastChatId) {
                        lastChatId = oid;
                    }

                    result.push(rows[i]);
                }
				/*
                var sysMsg = {
                    id: lastChatId + 1,
                    pid: 0,
                    cdate: '',
                    ctext: 'Harap menggunakan bahasa dan perkataan yang sopan saat mengobrol',
                    cuser: '[System]'
                };
                result.push(sysMsg);
                result.push({
                    id: lastChatId + 1,
                    pid: 0,
                    cdate: '',
                    ctext: "Awali dengan '#' untuk penandaan special kata/frase eggcode. Contoh '#FREECODE' ",
                    cuser: '[System]'
                });
				*/
                result.push({
                    id: lastChatId + 1,
                    pid: 0,
                    cdate: '',
                    ctext: "Get started with '#' for tagging eggcode. Example '#FREECODE' ",
                    cuser: '[System]'
                });
				callback(result);
            });
            connection.end();
        };
        return self;
    })();
    var onlineClient = function () {
        console.log('Total client: ' + connectCounter);
        io.sockets.emit('online', connectCounter);
    };
    var checkDiryWords = function (text) {
        var rgx = new RegExp(dirtyWords.join("|"), "gi");
        return text.replace(rgx, "****");
    };
    
    app.get('/notif', function (req, res) {
        if (req.query.text) {
            var sysMsg = {
                id: lastChatId,
                pid: 0,
                cdate: dateFormat(new Date(), "HH:MM"),
                ctext: req.query.text,
                cuser: '[System]'
            };
            io.sockets.emit('message', sysMsg);
        }

        res.send('Total client: ' + connectCounter);
    });
    app.post('/register', function (req, res) {
        // var a = req.params('sessid');

    });

    io.on('connection', function (socket) {
        socket.on('disconnect', function () {
            connectCounter--;
            onlineClient();
        });
        socket.on('message', function (data) {
            var obj = Object(data);
            var callback = function (data) {
                io.sockets.emit('message', data);
            };

            obj.ctext = (function mysql_real_escape_string(str) {
                return str.replace(/[\0\x08\x09\x1a\n\r"'\\\%]/g, function (char) {
                    switch (char) {
                        case "\0":
                            return "\\0";
                        case "\x08":
                            return "\\b";
                        case "\x09":
                            return "\\t";
                        case "\x1a":
                            return "\\z";
                        case "\n":
                            return "\\n";
                        case "\r":
                            return "\\r";
                        case "\"":
                        case "'":
                        case "\\":
                        case "%":
                            return "\\" + char; // prepends a backslash to backslash, percent,
                            // and double/single quotes
                    }
                });
            })(obj.ctext);
            obj.ctext = checkDiryWords(obj.ctext);

            dbFn.insertChat(obj, callback);
        });

        //-- saat pertamax connect maka ambil di history chat
        dbFn.loadChatHistory(function (result) {
            socket.emit('history', result);
        });

        connectCounter++;
        onlineClient();

        //console.log(socket.handshake.query);
        //global.writelog(socket.handshake.query);
    });

    server.listen(8080, function () {
        global.Ticking();
        dbFn.loadChatHistory(function () {});
        console.log('Server chit chat is listening on port %d', server.address().port);
    });

})(this);

(function (global) {
    // cli.js
    var low = require('lowdb');
    var db = low('db.json');



    global.writelog = function (obj) {
        db.defaults({log: []})
                .write();

        db.get('log')
                .push(obj)
                .write();
    };

})(this);

