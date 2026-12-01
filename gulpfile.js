const fs = require('fs');
const { src, dest, watch, series, parallel } = require('gulp');

const fileInclude = require('gulp-file-include');
const sass = require('gulp-sass')(require('sass'));
const cssnano = require('gulp-cssnano');
const concat = require('gulp-concat');
const uglify = require('gulp-uglify');
const browserSync = require('browser-sync').create();

const { pipeline } = require('node:stream/promises');

// 1. Create dist directory
function createDist(cb) {
    fs.mkdirSync('dist', { recursive: true });
    cb();
}

// 2. HTML processing
function html() {
    return src('src/app/*.html')
        .pipe(fileInclude({
            prefix: '@@',
            basepath: '@file'
        }))
        .pipe(dest('dist'));
}

// 3. SCSS compilation and CSS minification
function styles() {
    return src('src/app/scss/**/*.scss')
        .pipe(sass().on('error', sass.logError))
        .pipe(cssnano())
        .pipe(dest('dist/css'));
}

// 4. JavaScript concatenation and minification
function scripts() {
    return src('src/app/js/**/*.js')
        .pipe(concat('app.min.js'))
        .pipe(uglify())
        .pipe(dest('dist/js'));
}

// 5. Image optimization
async function images() {
    const { default: imagemin } = await import('gulp-imagemin');

    await pipeline(
        src('src/app/imgs/**/*', { allowEmpty: true }),
        imagemin(),
        dest('dist/imgs')
    );
}

// 6. BrowserSync
function serve(cb) {
    browserSync.init({
        server: {
            baseDir: 'dist'
        },
        port: 3000,
        open: true
    });

    cb();
}

// Reload browser
function reload(cb) {
    browserSync.reload();
    cb();
}

// 7. Watcher
function watcher() {
    watch('src/app/*.html', series(html, reload));
    watch('src/app/components/**/*.html', series(html, reload));
    watch('src/app/scss/**/*.scss', series(styles, reload));
    watch('src/app/js/**/*.js', series(scripts, reload));
    watch('src/app/imgs/**/*', series(images, reload));
}

function bootstrapCSS() {
    return src('node_modules/bootstrap/dist/css/bootstrap.min.css')
        .pipe(dest('dist/css'));
}

function bootstrapJS() {
    return src('node_modules/bootstrap/dist/js/*.min.js')
        .pipe(dest('dist/js'));
}

// Build all tasks
const build = series(
    createDist,
    parallel(html, styles, scripts, images, bootstrapCSS, bootstrapJS)
);

// Export tasks
exports.default = createDist;
exports.html = html;
exports.styles = styles;
exports.scripts = scripts;
exports.images = images;
exports.bootstrapCSS = bootstrapCSS;
exports.bootstrapJS = bootstrapJS;
exports.build = build;

exports.default = series(
    build,
    serve,
    watcher
);

