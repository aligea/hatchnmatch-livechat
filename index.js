"use strict";
var HM = require('./src/Main');
var Schedule = require('./src/Scheduling');

function onServerReady() {
    Schedule.Ticking();
    console.log('Server is listening on port %d', HM.server.address().port);
}

HM.server.listen(8080, onServerReady);