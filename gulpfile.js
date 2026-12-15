const fs = require('fs');
const { src, dest, watch, series, parallel } = require('gulp');

const fileInclude = require('gulp-file-include');
const sass = require('gulp-sass')(require('sass'));
const cssnano = require('gulp-cssnano');
const concat = require('gulp-concat');
const uglify = require('gulp-uglify');
const browserSync = require('browser-sync').create();

const paths = {
    html: 'src/app/*.html',
    components: 'src/app/components/**/*.html',
    scss: 'src/app/scss/**/*.scss',
    scssEntry: 'src/app/scss/style.scss',
    js: 'src/app/js/**/*.js',
    imgs: 'src/app/imgs/**/*',
    data: 'src/app/data.json',
    bootstrapCss: 'node_modules/bootstrap/dist/css/bootstrap.min.css',
    bootstrapJs: 'node_modules/bootstrap/dist/js/bootstrap.bundle.min.js',
    dist: 'dist',
    distCss: 'dist/css',
    distJs: 'dist/js',
    distImgs: 'dist/imgs'
};

// 1. Create dist directory
function createDist(cb) {
    fs.mkdirSync(paths.dist, { recursive: true });
    cb();
}

function bootstrapCSS() {
    return src(paths.bootstrapCss)
        .pipe(dest(paths.distCss));
}

function bootstrapJS() {
    return src(paths.bootstrapJs)
        .pipe(dest(paths.distJs));
}

// 2. HTML processing
function html() {
    return src(paths.html)
        .pipe(fileInclude({
            prefix: '@@',
            basepath: '@file'
        }))
        .pipe(dest(paths.dist));
}

// 3. Compile SCSS, combine into styles.css, and minify
function styles() {
    return src(paths.scssEntry)
        .pipe(sass().on('error', sass.logError))
        .pipe(concat('styles.css'))
        .pipe(cssnano())
        .pipe(dest(paths.distCss));
}

// 4. Combine and minify app JS files into app.min.js
function scripts() {
    return src(paths.js, { allowEmpty: true })
        .pipe(concat('scripts.min.js'))
        .pipe(uglify())
        .pipe(dest(paths.distJs));
}

// 5. Minify images
async function images() {
    const { default: sharpOptimizeImages } = await import('gulp-sharp-optimize-images');

    return src(paths.imgs, { encoding: false })
        .pipe(sharpOptimizeImages({
            jpg_to_jpg: { quality: 80, mozjpeg: true },
            png_to_png: { quality: 80 }
        }))
        .pipe(dest(paths.distImgs));
}

function copyData() {
    return src(paths.data)
        .pipe(dest(paths.dist));
}

// 6. BrowserSync
function serve(cb) {
    browserSync.init({
        server: {
            baseDir: paths.dist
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
    watch([paths.html, paths.components], series(html, reload));
    watch(paths.scss, series(styles, reload));
    watch(paths.js, series(scripts, reload));
    watch(paths.imgs, series(images, reload));
    watch(paths.data, series(copyData, reload));
}

// Build all tasks
const build = series(
    createDist,
    parallel(html, styles, scripts, images, bootstrapJS, bootstrapCSS, copyData)
);

// Export tasks
exports.html = html;
exports.styles = styles;
exports.scripts = scripts;
exports.images = images;
exports.copyData = copyData;
exports.bootstrapCSS = bootstrapCSS;
exports.bootstrapJS = bootstrapJS;
exports.build = build;
exports.default = series(
    build,
    serve,
    watcher
);
