'use strict';
require('../lib/date.js');
require('../src/global.js');

/**
 * Untuk manipulasi dateFormat secara global
 * @type Module dateformat|Module dateformat
 */
var dateFormat = require('dateformat');

/**
 * 
 * @type ModelsAnonym$1|ModelsAnonym$0
 * @param {boolean} isProduction 
 */
var dbConfig = (function (isProduction) {
    if (isProduction) {
        return {
            host: "hatchmarket.southeastasia.cloudapp.azure.com",
            user: "mysqluser",
            password: "LMIJdb1Mk1juZgdd",
            database: "dbhatcher"
        };
    } else {
        return {
            host: "localhost",
            user: "root",
            password: "",
            database: "dbhatcher"
        };
    }
})(false);

var Models = (function (global) {
    var mysql = require('mysql');
    var models = {};

    models.Peddle = (function () {
        var self = {};

        /**
         * Fetch current peddle event data
         * @param {type} callback
         * @returns {array} result object
         */
        self.getCurrent = function (callback) {
            var connection = mysql.createConnection(dbConfig);
            var sql = (function () {
                /* var text = "SELECT * \n\
                 FROM peddleevent \n\
                 WHERE reg_start < '@now' AND start_on > '@now' \n\
                 LIMIT 1";
                 
                 text = text.replaceAll('@now', dateFormat(new Date(), "yyyy-mm-dd HH:MM:ss"));*/
                var text = 'SELECT * FROM peddleevent WHERE isactive = 1 ORDER BY start_on ASC LIMIT 1';

                return text;
            })();
            connection.connect();
            connection.query(sql, function (error, rows, fields) {
                if (error) {
                    console.log(error);
                    return;
                }
                var row = Object(rows[0]);
                callback(row);
            });
            connection.end();
        };
        return self;
    })();
    models.Participant = (function () {
        var self = {};

        /**
         * Untuk mengecek apakah si player sudah daftar event
         * @param {int} pid
         * @param {int} eid
         * @param {function} callback
         * @returns {promise}
         */
        self.check = function (pid, eid, callback) {
            var connection = mysql.createConnection(dbConfig);
            var sql = (function () {
                var text = "SELECT id \n\
                    FROM peddleparticipant \n\
                    WHERE pid = '@pid' AND eid = '@eid' \n\
                    LIMIT 1";

                text = text.replaceAll('@pid', pid);
                text = text.replaceAll('@eid', eid);

                return text;
            })();

            connection.connect();
            connection.query(sql, function (error, rows, fields) {
                if (error) {
                    console.log(error);
                    return;
                }
                var row = (rows.length > 0) ? true : false;
                callback(row);
            });
            connection.end();
        };

        /**
         * Untuk insert record baru pendaftaran event
         * @param {object} pobj
         * @param {function} callback
         * @returns {undefined}
         */
        self.insert = function (pobj, callback) {
            var pid = Number(pobj.pid);
            var execInsertParticipant = function () {
                var updatePlayer = function (cbfn) {
                    var connection = mysql.createConnection(dbConfig);
                    connection.connect();
                    connection.query("UPDATE player SET coins = coins - 50 WHERE id = ?", [pobj.pid], function (error, res) {
                        if (error) {
                            global.errorlog(error);
                            return callback(false);
                        }
                        cbfn();
                    });
                    connection.end();
                };
                var connection = mysql.createConnection(dbConfig);
                connection.connect();
                connection.query("INSERT INTO peddleparticipant SET ?", pobj, function (error, res) {
                    if (error) {
                        global.errorlog(error);
                        callback(0);
                        return;
                    }
                    var cbfn = function () {
                        console.log(res.insertId);
                        callback(res.insertId);
                    };
                    updatePlayer(cbfn);
                });
                connection.end();
            };

            //-- validating coin player
            Models.Player.getPlayer(pid, function (player) {
                var playerObj = Object(player);
                var cb = function (peddle) {
                    var peddleObj = Object(peddle);
                    if (Number(peddleObj.fee) > Number(playerObj.coins)) {
                        return callback(0);
                    } else {
                        execInsertParticipant();
                    }
                };

                Models.Peddle.getCurrent(cb);
            });

        };

        return self;
    })();
    models.Player = (function () {
        var self = {};
        self.getPlayer = function (pid, callback) {
            var connection = mysql.createConnection(dbConfig);
            var sql = (function () {
                var text = "SELECT * \n\
                    FROM player \n\
                    WHERE id = '@pid' \n\
                    LIMIT 1";

                text = text.replaceAll('@pid', pid);

                return text;
            })();

            connection.connect();
            connection.query(sql, function (error, rows, fields) {
                if (error) {
                    console.log(error);
                    return;
                }
                var row = Object(rows[0]);
                callback(row);
            });
            connection.end();
        };

        return self;
    })();

    return models;
})(this);

module.exports = Models;

