'use strict';

/**
 * Manipulasi object global
 */
(function () {
    String.prototype.replaceAll = function (search, replacement) {
        var target = this;
        return target.split(search).join(replacement);
    };

})();

/**
 * Logging
 * @param {type} global
 * @returns {undefined}
 */
(function (global) {
    // cli.js
    var low = require('lowdb');
    var db = low('db.json');

    db.defaults({log: [], error: []}).write();

    global.writelog = function (obj) {
        db.get('log').push(obj).write();
    };
    global.errorlog = function (obj) {
        var err = {
            on: dateFormat(new Date(), "yyyy-mm-dd HH:MM:ss"),
            val: obj
        };
        db.get('error').push(err).write();
    };


})(this);