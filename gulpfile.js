var gulp = require('gulp');
var gls = require('gulp-live-server');
gulp.task('serve', function () {

    var server = gls('app.js', undefined, 8000);
    server.start();

    //use gulp.watch to trigger server actions(notify, start or stop)
    gulp.watch(['src/**/*.js'], function (file) {
        server.notify.apply(server, [file]);
    });
});