var originalLog = console.log.bind(console);
var originalWarn = console.warn.bind(console);
var originalError = console.error.bind(console);

function printToConsole(type, args) {
    var output = document.getElementById('console-output');

    if (!output) {
        return;
    }

    var line = document.createElement('div');
    line.className = 'console-' + type;

    line.textContent = '[' + type + '] ' + args.map(String).join(' ');
    output.appendChild(line);
}

console.log = function () {
    var args = Array.prototype.slice.call(arguments);
    originalLog.apply(console, args);
    printToConsole('log', args);
};

console.warn = function () {
    var args = Array.prototype.slice.call(arguments);
    originalWarn.apply(console, args);
    printToConsole('warn', args);
};

console.error = function () {
    var args = Array.prototype.slice.call(arguments);
    originalError.apply(console, args);
    printToConsole('error', args);
};

function initializeSectionToggles() {
    var arrows = document.querySelectorAll('.toggle-arrow');

    arrows.forEach(function (arrow) {
        arrow.addEventListener('click', function () {
            var section = arrow.closest('.resume-section');

            if (!section) {
                return;
            }

            var content = section.querySelector('.section-content');

            if (!content) {
                return;
            }

            content.classList.toggle('hidden');
            arrow.classList.toggle('rotated');

            var isExpanded = arrow.getAttribute('aria-expanded') === 'true';
            arrow.setAttribute('aria-expanded', String(!isExpanded));
        });
    });
}

function createTextElement(tagName, text, className) {
    var element = document.createElement(tagName);
    element.textContent = text === undefined || text === null ? '' : text;

    if (className) {
        element.className = className;
    }

    return element;
}

function clearContainer(container) {
    if (!container) {
        return;
    }

    while (container.firstChild) {
        container.removeChild(container.firstChild);
    }
}


function renderExperience(experience) {
    var container = document.getElementById('experienceList');
    clearContainer(container);

    experience.forEach(function (job) {
        var item = document.createElement('article');
        item.className = 'experience-item';

        var title = createTextElement(
            'h3',
            job.position + ' - ' + job.period
        );

        var companyText = job.company;
        if (job.location) {
            companyText += ' / ' + job.location;
        }

        var company = createTextElement('p', companyText);
        var description = createTextElement('p', job.description);

        item.appendChild(title);
        item.appendChild(company);
        item.appendChild(description);
        container.appendChild(item);
    });
}

function renderEducation(education) {
    var container = document.getElementById('educationList');
    clearContainer(container);

    education.forEach(function (record) {
        var item = document.createElement('div');
        item.className = 'education-item';

        var period = createTextElement('p', record.period, 'date');
        var degree = createTextElement('h3', record.degree);
        var institution = createTextElement('p', record.institution);

        item.appendChild(period);
        item.appendChild(degree);
        item.appendChild(institution);
        container.appendChild(item);
    });
}

function renderSimpleList(containerId, items) {
    var container = document.getElementById(containerId);
    clearContainer(container);

    items.forEach(function (itemText) {
        var listItem = createTextElement('li', itemText);
        container.appendChild(listItem);
    });
}

function renderPage(data) {
    var nameElement = document.getElementById('personName');
    nameElement.textContent = data.firstName + ' ' + data.lastName;

    document.getElementById('personProfession').textContent = data.profession;
    document.getElementById('profileText').textContent = data.profile;

    renderExperience(data.experience);
    renderEducation(data.education);
    renderSimpleList('skillsList', data.skills);
    renderSimpleList('languagesList', data.languages);

    console.log('Resume data rendered successfully');
}

function loadData() {
    var errorMessage = document.getElementById('errorMessage');

    fetch('data.json')
        .then(function (response) {
            if (!response.ok) {
                throw new Error('HTTP error: ' + response.status);
            }

            return response.json();
        })
        .then(function (data) {
            renderPage(data);
            errorMessage.textContent = '';
        })
        .catch(function (error) {
            errorMessage.textContent =
                'Не вдалося завантажити дані резюме. Перевірте локальний сервер і data.json.';

            console.error('Помилка завантаження data.json:', error);
        });
}


document.addEventListener('DOMContentLoaded', function () {
    initializeSectionToggles();
    loadData();

    console.log('Resume page loaded');
});
