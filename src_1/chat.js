"use strict";
require('../lib/date.js');
var dateFormat = require('dateformat');
var self = {};

(function Reporting(global) {
    var events = require('events');
    var eventEmitter = new events.EventEmitter();
    var mysql = require('mysql');
    var dbConfig = {
        host: "hatchmarket.southeastasia.cloudapp.azure.com",
        user: "mysqluser",
        password: "LMIJdb1Mk1juZgdd",
        database: "dbhatcher"
    };

    var Reporting = function () {
        var date1 = (function () {
            var date = Date.parse('-1 days');
            var result = 'y-m-d 00:00:00';

            result = result.replace('y', date.getFullYear());
            result = result.replace('m', ('0' + (date.getMonth() + 1)).slice(-2));
            result = result.replace('d', ('0' + (date.getDate())).slice(-2));

            return result;
        })();
        /*
         var date2 = (function () {
         
         var date = Date.parse('today');
         var result = 'y-m-d 00:00:00';
         
         result = result.replace('y', date.getFullYear());
         result = result.replace('m', ('0' + (date.getMonth() + 1)).slice(-2));
         result = result.replace('d', ('0' + (date.getDate())).slice(-2));
         
         return result;
         })();
         */

        var date2 = dateFormat(new Date(), "yyyy-mm-dd HH:MM:ss");

        var report = {
            datelog: date1,
            t_p: null,
            t_m: null,
            t_n: null,
            t_g: null,
            t_s: null,
            c_p: null,
            t_p_i: null,
            t_p_a: null,
			t_hnm: null
        };

        var _insertReport = function () {
            for (var prop in report) {
                if (report[prop] === null) {
                    return;
                }
            }

            var connection = mysql.createConnection(dbConfig);
            connection.connect();
            connection.query("INSERT INTO reporting SET ?", report, function (error, res) {
                if (error) {
                    console.log(error);
                    return;
                }
                console.log('Last insert ID:', res.insertId);
                report = {
                    datelog: date1,
                    t_p: null,
                    t_m: null,
                    t_n: null,
                    t_g: null,
                    t_s: null,
                    c_p: null,
                    t_p_i: null,
                    t_p_a: null,
					t_hnm: null
                };
            });
            connection.end();
        };

        eventEmitter.on('fetched', _insertReport);

        (function _player() {
            /**
             * All
             * @returns {undefined}
             */
            (function () {
                var connection = mysql.createConnection(dbConfig);
                var sql = "SELECT COUNT(A.id) as total FROM player A WHERE A.tester = '0' AND A.lastlog >= '@date1' AND A.lastlog < '@date2' ";

                sql = sql.replace('@date1', date1);
                sql = sql.replace('@date2', date2);

                connection.connect();
                connection.query(sql, function (error, rows, fields) {
                    if (error) {
                        console.log(error);
                        return;
                    }
                    report.t_p = Number(rows[0].total);
                    eventEmitter.emit('fetched');
                });
                connection.end();
            })();

            /**
             * Android
             */
            (function () {
                var connection = mysql.createConnection(dbConfig);
                var sql = "SELECT COUNT(A.id) as total \n\
                    FROM player A \n\
                    WHERE A.tester = '0' AND A.platform='Android' AND A.lastlog >= '@date1' AND A.lastlog < '@date2' ";

                sql = sql.replace('@date1', date1);
                sql = sql.replace('@date2', date2);

                connection.connect();
                connection.query(sql, function (error, rows, fields) {
                    if (error) {
                        console.log(error);
                        return;
                    }
                    report.t_p_a = Number(rows[0].total);
                    eventEmitter.emit('fetched');
                });
                connection.end();
            })();

            /**
             * iOS
             */
            (function () {
                var connection = mysql.createConnection(dbConfig);
                var sql = "SELECT COUNT(A.id) as total \n\
                    FROM player A \n\
                    WHERE A.tester = '0' AND A.platform='iOS' AND A.lastlog >= '@date1' AND A.lastlog < '@date2' ";

                sql = sql.replace('@date1', date1);
                sql = sql.replace('@date2', date2);

                connection.connect();
                connection.query(sql, function (error, rows, fields) {
                    if (error) {
                        console.log(error);
                    }
                    report.t_p_i = Number(rows[0].total);
                    eventEmitter.emit('fetched');
                });
                connection.end();
            })();

        })();

        (function _minigame() {
            var connection = mysql.createConnection(dbConfig);
            var sql = "SELECT COUNT(A.id) as total \n\
            FROM player A \n\
            WHERE A.tester = '0' AND A.mg_log >= '@date1' AND A.mg_log < '@date2' ";

            sql = sql.replace('@date1', date1);
            sql = sql.replace('@date2', date2);

            connection.connect();
            connection.query(sql, function (error, rows, fields) {
                if (error) {
                    console.log(error);
                    return;
                }
                report.t_m = Number(rows[0].total);
                eventEmitter.emit('fetched');
            });
            connection.end();
        })();
		(function _hatchnmatch() {
            var connection = mysql.createConnection(dbConfig);
            var sql = "SELECT COUNT(A.id) as total \n\
            FROM player A \n\
            WHERE A.tester = '0' AND A.hnm_log >= '@date1' AND A.hnm_log < '@date2' ";

            sql = sql.replace('@date1', date1);
            sql = sql.replace('@date2', date2);

            connection.connect();
            connection.query(sql, function (error, rows, fields) {
                if (error) {
                    console.log(error);
                    return;
                }
                report.t_hnm = Number(rows[0].total);
                eventEmitter.emit('fetched');
            });
            connection.end();
        })();
        (function newPlayer() {
            var connection = mysql.createConnection(dbConfig);
            var sql = "SELECT COUNT(A.id) as total \n\
            FROM player A \n\
            WHERE A.tester = 0 AND A.registered >= '@date1' AND A.registered < '@date2'";

            sql = sql.replace('@date1', date1);
            sql = sql.replace('@date2', date2);

            connection.connect();
            connection.query(sql, function (error, rows) {
                if (error) {
                    console.log(error);
                    return;
                }
                report.t_n = Number(rows[0].total);
                eventEmitter.emit('fetched');
            });
            connection.end();
        })();
        (function golden() {
            var connection = mysql.createConnection(dbConfig);
            var sql = "SELECT COUNT(A.id) as total \n\
            FROM eggcode A INNER JOIN player B ON A.player_id = B.id \n\
            WHERE A.hatched_on >= '@date1' AND A.hatched_on <= '@date2' \n\
            AND B.tester = '0' AND A.eggclass = 'golden' ";

            sql = sql.replace('@date1', date1);
            sql = sql.replace('@date2', date2);

            connection.connect();
            connection.query(sql, function (error, rows, fields) {
                if (error) {
                    console.log(error);
                }
                report.t_g = Number(rows[0].total);
                eventEmitter.emit('fetched');
            });
            connection.end();
        })();
        (function silver() {
            var connection = mysql.createConnection(dbConfig);
            var sql = "SELECT COUNT(A.id) as total \n\
            FROM eggcode A INNER JOIN player B ON A.player_id = B.id \n\
            WHERE A.hatched_on >= '@date1' AND A.hatched_on <= '@date2' \n\
            AND B.tester = '0' AND A.eggclass = 'silver' ";

            sql = sql.replace('@date1', date1);
            sql = sql.replace('@date2', date2);

            connection.connect();
            connection.query(sql, function (error, rows, fields) {
                if (error) {
                    console.log(error);
                    return;
                }
                report.t_s = Number(rows[0].total);
                eventEmitter.emit('fetched');
            });
            connection.end();
        })();
        (function countPurchasing() {
            var connection = mysql.createConnection(dbConfig);
            var sql = "SELECT COUNT(A.id) as total \n\
            FROM diamondpurchased A INNER JOIN player B ON A.player_id = B.id \n\
            WHERE A.transon >= '@date1' AND A.transon <= '@date2' \n\
            AND B.tester = '0' ";

            sql = sql.replace('@date1', date1);
            sql = sql.replace('@date2', date2);

            connection.connect();
            connection.query(sql, function (error, rows, fields) {
                if (error) {
                    console.log(error);
                    return;
                }
                report.c_p = Number(rows[0].total);
                eventEmitter.emit('fetched');
            });
            connection.end();
        })();
    };
    var Trophies = function () {

        /**
         * 1 top coin
         */
        (function () {
            var callback = function (data) {
                var trophy = (function () {
                    var header = [
                        {field: 'username', alias: 'Player'},
                        {field: 'coins', alias: 'Coin'}
                    ];
                    var trophy = {
                        tanggal: dateFormat(new Date(), "yyyy-mm-dd HH:MM:ss"),
                        nama: 'trophy-1',
                        judul: 'Top Coins',
                        data: JSON.stringify(data),
                        header: JSON.stringify(header)
                    };
                    return trophy;
                })();
                var connection = mysql.createConnection(dbConfig);
                var sql = 'INSERT INTO trophy SET ?';

                connection.connect();
                connection.query(sql, trophy, function (error, res) {
                    if (error) {
                        console.log(error);
                        return;
                    }
                    console.log(trophy.judul + '-Last insert ID:', res.insertId);
                });

                connection.end();
            };
            var connection = mysql.createConnection(dbConfig);
            var sql = "select username, coins \n\
		from player \n\
		where tester='0' \n\
		order by coins desc limit 5";
            connection.connect();
            connection.query(sql, function (error, rows, fields) {
                if (error) {
                    console.log(error);
                    return;
                }

                callback(rows);
            });
            connection.end();

        })();

        /**
         * 2 top active hatcher
		 * terlalu berat query nya, sementara gak diaktifkan.
         */
		 /*
        (function () {
            var callback = function (data) {
                var trophy = (function () {
                    var header = [
                        {field: 'username', alias: 'Player'},
                        {field: 'total_hatched', alias: 'Hatching'}
                    ];
                    var trophy = {
                        tanggal: dateFormat(new Date(), "yyyy-mm-dd HH:MM:ss"),
                        nama: 'trophy-2',
                        judul: 'The Best Hatcher (' + dateFormat(new Date, 'mmm-yyyy') + ')',
                        data: JSON.stringify(data),
                        header: JSON.stringify(header)
                    };
                    return trophy;
                })();
                var connection = mysql.createConnection(dbConfig);
                var sql = 'INSERT INTO trophy SET ?';

                connection.connect();
                connection.query(sql, trophy, function (error, res) {
                    if (error) {
                        console.log(error);
                        return;
                    }
                    console.log(trophy.judul + '-Last insert ID:', res.insertId);
                });

                connection.end();
            };
            var connection = mysql.createConnection(dbConfig);
            var $startMonth = dateFormat(new Date(), "yyyy-mm-01 00:00:00");
            var $endMonth = (function () {
                var n = 1;
                var d1 = n.months().fromNow();
                var limitdate = dateFormat(d1, "yyyy-mm-01 00:00:00");
                return limitdate;
            })();

            //var $endMonth = date('Y-m-d 00:00:00', strtotime($startMonth.' + 1 months'));
            var sql = "SELECT DISTINCT A.id, A.username, \n\
                ( \n\
                        SELECT COUNT(B.id) \n\
                        FROM eggcode B \n\
                        WHERE B.player_id = A.id \n\
                        AND B.hatched_on >= '$startMonth' AND B.hatched_on < '$endMonth' \n\
                ) as total_hatched \n\
                FROM player A \n\
                WHERE A.tester = '0' \n\
                ORDER by total_hatched DESC \n\
                limit 5";
            sql = sql.replace('$startMonth', $startMonth);
            sql = sql.replace('$endMonth', $endMonth);
            connection.connect();
            connection.query(sql, function (error, rows, fields) {
                if (error) {
                    console.log(error);
                    return;
                }

                callback(rows);
            });
            connection.end();

        })();
		*/
       
	   /**
         * 3 'Top Envi Point'
         */
        (function () {
            var callback = function (data) {
                var trophy = (function () {
                    var header = [
                        {field: 'username', alias: 'Player'},
                        {field: 'envi_point', alias: 'EP'}
                    ];
                    var trophy = {
                        tanggal: dateFormat(new Date(), "yyyy-mm-dd HH:MM:ss"),
                        nama: 'trophy-3',
                        judul: 'Top Envi Point',
                        data: JSON.stringify(data),
                        header: JSON.stringify(header)
                    };
                    return trophy;
                })();
                var connection = mysql.createConnection(dbConfig);
                var sql = 'INSERT INTO trophy SET ?';

                connection.connect();
                connection.query(sql, trophy, function (error, res) {
                    if (error) {
                        console.log(error);
                        return;
                    }
                    console.log(trophy.judul + '-Last insert ID:', res.insertId);
                });

                connection.end();
            };
            var connection = mysql.createConnection(dbConfig);
            var sql = 'SELECT username, envi_point \n\
		FROM player \n\
		WHERE tester="0" \n\
		ORDER BY envi_point DESC, coins DESC \n\
		LIMIT 5';
            connection.connect();
            connection.query(sql, function (error, rows, fields) {
                if (error) {
                    console.log(error);
                    return;
                }

                callback(rows);
            });
            connection.end();

        })();

        /**
         * 4 Top Eggcode
         */
        (function () {
            var callback = function (data) {
                var trophy = (function () {
                    var header = [
                        {field: 'username', alias: 'Player'},
                        {field: 'code', alias: 'Eggcode'},
                        {field: 'used_by_hatcher', alias: 'HATCHED'}
                    ];
                    var trophy = {
                        tanggal: dateFormat(new Date(), "yyyy-mm-dd HH:MM:ss"),
                        nama: 'trophy-4',
                        judul: 'Top Eggcode',
                        data: JSON.stringify(data),
                        header: JSON.stringify(header)
                    };
                    return trophy;
                })();
                var connection = mysql.createConnection(dbConfig);
                var sql = 'INSERT INTO trophy SET ?';

                connection.connect();
                connection.query(sql, trophy, function (error, res) {
                    if (error) {
                        console.log(error);
                        return;
                    }
                    console.log(trophy.judul + '-Last insert ID:', res.insertId);
                });

                connection.end();
            };
            var connection = mysql.createConnection(dbConfig);
            var sql = "SELECT player.username, eggcode.used_by_hatcher, eggcode.code \n\
		FROM eggcode INNER JOIN player on player.id = eggcode.player_id \n\
		WHERE player.tester='0' AND eggcode.dead_on > '$now' AND eggcode.is_still_alive = 1 \n\
		ORDER BY eggcode.used_by_hatcher DESC, coins DESC \n\
		LIMIT 5";
            connection.connect();
            connection.query(sql, function (error, rows, fields) {
                if (error) {
                    console.log(error);
                    return;
                }

                //-- masking eggcode
                for (var i = 0; i < rows.length; i++) {
                    rows[i].code = String(rows[i].code).substr(0, 5) + '***';
                }

                callback(rows);
            });
            connection.end();

        })();

        /**
         * 5 Top Coin Farming
         */
        (function () {
            var callback = function (data) {
                var trophy = (function () {
                    var header = [
                        {field: 'username', alias: 'Player'},
                        {field: 'c_f', alias: 'Coin'}
                    ];
                    var trophy = {
                        tanggal: dateFormat(new Date(), "yyyy-mm-dd HH:MM:ss"),
                        nama: 'trophy-5',
                        judul: 'Top Coin Farming',
                        data: JSON.stringify(data),
                        header: JSON.stringify(header)
                    };
                    return trophy;
                })();
                var connection = mysql.createConnection(dbConfig);
                var sql = 'INSERT INTO trophy SET ?';

                connection.connect();
                connection.query(sql, trophy, function (error, res) {
                    if (error) {
                        console.log(error);
                        return;
                    }
                    console.log(trophy.judul + '-Last insert ID:', res.insertId);
                });

                connection.end();
            };
            var connection = mysql.createConnection(dbConfig);
            var sql = "SELECT username, c_f \n\
		FROM player \n\
		WHERE tester = '0' \n\
		ORDER BY c_f DESC, coins DESC \n\
		LIMIT 5";
            connection.connect();
            connection.query(sql, function (error, rows, fields) {
                if (error) {
                    console.log(error);
                    return;
                }
                callback(rows);
            });
            connection.end();

        })();

        /**
         * 6 Best Time Score
         */
        (function () {
            var callback = function (data) {
                var trophy = (function () {
                    var header = [
                        {field: 'username', alias: 'Player'},
                        {field: 'score', alias: 'Time'}
                    ];
                    var trophy = {
                        tanggal: dateFormat(new Date(), "yyyy-mm-dd HH:MM:ss"),
                        nama: 'trophy-6',
                        judul: 'Best Time Score',
                        data: JSON.stringify(data),
                        header: JSON.stringify(header)
                    }
                    return trophy;
                })();
                var connection = mysql.createConnection(dbConfig);
                var sql = 'INSERT INTO trophy SET ?';

                connection.connect();
                connection.query(sql, trophy, function (error, res) {
                    if (error) {
                        console.log(error);
                        return;
                    }
                    console.log(trophy.judul + '-Last insert ID:', res.insertId);
                });

                connection.end();
            };
            var connection = mysql.createConnection(dbConfig);
            var sql = "SELECT DISTINCT A.player_id, B.username, \n\
                ( \n\
                    SELECT Z.timescore \n\
                    FROM minigamescore Z \n\
                    WHERE Z.player_id = A.player_id \n\
                    ORDER BY Z.timescore ASC \n\
                    LIMIT 1 \n\
                ) as score \n\
                FROM minigamescore A INNER JOIN player B ON A.player_id = B.id \n\
                WHERE B.tester = 0 \n\
                ORDER BY score ASC \n\
                LIMIT 5";
            var maskingTime = function (num) {
                var t = Number(num) * 1000;
                var seconds = Math.floor((t / 1000) % 60);
                var minutes = Math.floor((t / 1000 / 60) % 60);
                var result = ('0' + minutes).slice(-2) + ':' + ('0' + seconds).slice(-2);

                return result;
            };
            connection.connect();
            connection.query(sql, function (error, rows, fields) {
                if (error) {
                    console.log(error);
                    return;
                }

                //-- masking time
                for (var i = 0; i < rows.length; i++) {
                    rows[i].score = maskingTime(rows[i].score);
                }

                //-- add fake user
                var sisa = 5 - rows.length;
                for (var i = 0; i < sisa; i++) {
                    rows.push({player_id: '-', username: '-', score: '-'});
                }
                callback(rows);
            });
            connection.end();

        })();


    };

    var interval;
    var oneHour = 60 * (60 * 1000);
    var Ticking = function () {
        interval = setInterval(function () {
            var date = new Date();
            if (Number(date.getHours()) === 0) {
                Reporting();
                Trophies();
            }
            console.log(date);
        }, oneHour);
    };

    global.Trophies = Trophies;
    global.Ticking = Ticking;
    global.Reporting = Reporting;
})(this);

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

