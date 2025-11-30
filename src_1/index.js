"use strict";
require('../lib/date.js');
require('../src/global.js');

/**
 * Untuk manipulasi dateFormat secara global
 * @type Module dateformat|Module dateformat
 */
var dateFormat = require('dateformat');

/**
 * Untuk manipulasi object database
 * @type Module Models|Module Models
 */
var Models = require('../src/Models.js');

/**
 * Untuk fetch variabel serve di halaman ini
 * @type server
 */
var self = {};

/**
 * Untuk keperluan segala sesuatu tentang auction market
 * @param {type} global
 * @returns {undefined}
 */
(function (global) {
    var express = require('express');
    var bodyParser = require('body-parser');
    var http = require('http');
    var app = express();
    var server = http.createServer(app);
    var io = require('socket.io')(server);
    
    /**
     * Configuration app
     * @param {app} app
     * @returns {undefined}
     */
    (function (app) {
        app.use(bodyParser.urlencoded({
            extended: false
        }));

        app.use(function (req, res, next) {
            res.header("Access-Control-Allow-Origin", "*");
            res.header("Access-Control-Allow-Headers", "Origin, X-Requested-With, Content-Type, Accept");
            res.header('X-Powered-By', 'BanditCoding');
            next();
            req;
        });

        app.use(bodyParser.json());
    })(app);

    app.post('/peddle/registration/submit', function (req, res) {
        var pobj = (function () {
            var obj = {};
            obj.pid = req.body.pid;
            obj.eid = req.body.eid;
            obj.pphone = req.body.pphone;
            obj.alias = req.body.eid + '-' + req.body.pid;
            obj.pname = req.body.pname;
            return obj;
        })();

        Models.Participant.insert(pobj, function (lsi) {
            var participantId = Number(lsi);
            var obj = {
                participantId: participantId,
                status: (participantId > 0) ? 'ok' : 'fail'
            };
            res.send(obj);
        });
    });
    app.post('/peddle/registration/check', function (req, res) {
        Models.Participant.check(req.body.pid, req.body.eid, function (isRegistered) {
            res.send(isRegistered);
        });
    });
    app.post('/peddle/current', function (req, res) {
        Models.Peddle.getCurrent(function (peddle) {
            res.send(peddle);
        });
        
    });

    server.listen(8000, function () {

        console.log('Server peddle is listening on port %d', server.address().port);
    });

    self = server;

})(this);


