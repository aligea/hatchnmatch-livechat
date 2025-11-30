"use strict";
require('../lib/date.js');
var dateFormat = require('dateformat');
var lastChatId = 0;
var global = this;

var low = require('lowdb');
var db = low('db.json');

global.writelog = function (obj) {
    db.defaults({log: []})
            .write();

    db.get('log')
            .push(obj)
            .write();
};

function DbFunction() {
    var mysql = require('mysql');
    var dbConfig = {
        host: "hatchmarket.southeastasia.cloudapp.azure.com",
        user: "mysqluser",
        password: "LMIJdb1Mk1juZgdd",
        database: "dbhatcher"
    };

    this.insertChat = function (obj, callback) {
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
    this.loadChatHistory = function (callback) {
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
}

function HatchMarketServer() {
    var self = this;
    var express = require('express');
    var http = require('http');
    var dirtyWords = require('../lib/dirtywords.json');

    this.app = express();
    this.server = http.createServer(self.app);
    this.io = require('socket.io')(self.server);
    this.connectCounter = 0;
    this.lastChatId = 0;
    this.dbFn = new DbFunction();

    this.clients = [];
    this.onlineClient = function () {
        //var clients = self.io.sockets.clients();
        //console.log('Total client: ' + clients.length);

        console.log('Total client: ' + self.clients.length);
        //self.io.sockets.emit('online', connectCounter);
    };
    this.checkDiryWords = function (text) {
        var rgx = new RegExp(dirtyWords.join("|"), "gi");
        return text.replace(rgx, "****");
    };

    this.sio_on_connect = function (socket) {
        //-- saat pertamax connect maka ambil di history chat
        self.dbFn.loadChatHistory(function (result) {
            socket.emit('history', result);
        });
        socket.on('message', self.sio_on_message);
        socket.on('disconnect', self.sio_on_disconnect);

        socket.pid = Number(socket.handshake.query.pid);
        self.clients.push(socket.pid);

        // self.connectCounter++;
        self.onlineClient();

    };
    this.sio_on_message = function (data) {
        var obj = Object(data);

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
        obj.ctext = self.checkDiryWords(obj.ctext);

        self.dbFn.insertChat(obj, function (xdata) {
            self.io.sockets.emit('message', xdata);
        });
    };
    this.sio_on_disconnect = function () {
        //self.connectCounter--;

        /*
         var temp = [];
         for (var i = 0; i < self.clients.length; i++) {
         if (self.clients[i].pid !== this.pid) {
         temp.push(self.clients[i]);
         }
         }
         self.clients = temp;
         */

        var idx = self.clients.indexOf(this.pid);
        self.clients.splice(idx, 1);
        self.onlineClient();
    };

    this.io.on('connection', self.sio_on_connect);
}


module.exports = new HatchMarketServer();



