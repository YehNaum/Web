const output = document.getElementById('console-output');

// Зберігаємо оригінальні методи браузерної консолі
const originalLog = console.log;
const originalWarn = console.warn;
const originalError = console.error;


// Перехоплюємо console.log()
console.log = function (...args) {
    originalLog.apply(console, args);
    printToConsole('log', args);
};

// Перехоплюємо console.warn()
console.warn = function (...args) {
    originalWarn.apply(console, args);
    printToConsole('warn', args);
};

// Перехоплюємо console.error()
console.error = function (...args) {
    originalError.apply(console, args);
    printToConsole('error', args);
};

// Перевірка роботи
console.log('Resume page loaded');
console.warn('This is a warning example');
console.error('This is an error example');
