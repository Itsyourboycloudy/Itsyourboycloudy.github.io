const desktop = document.querySelector('#desktop');
const tasks = document.querySelector('#tasks');
let order = 1;

function activate(win) {
    for (const pane of desktop.querySelectorAll('.window')) {
        pane.classList.toggle('active', pane === win);
    }
    win.style.zIndex = ++order;
    for (const task of tasks.children) {
        task.setAttribute('aria-pressed', String(task.dataset.window === win.id));
    }
}

function fit(win, left, top) {
    win.style.left = Math.max(0, Math.min(left, desktop.clientWidth - win.offsetWidth)) + 'px';
    win.style.top = Math.max(0, Math.min(top, desktop.clientHeight - win.offsetHeight)) + 'px';
}

for (const shortcut of document.querySelectorAll('.shortcut')) {
    const win = document.getElementById(shortcut.dataset.open);
    const bar = win.querySelector('.titlebar');
    const task = document.createElement('button');
    task.dataset.window = win.id;
    task.setAttribute('aria-label', shortcut.textContent.trim());
    task.title = shortcut.textContent.trim();
    task.setAttribute('aria-controls', win.id);
    task.setAttribute('aria-expanded', 'false');
    task.setAttribute('aria-pressed', 'false');
    task.append(shortcut.querySelector('img').cloneNode(true));
    tasks.append(task);
    if (shortcut.hidden) task.hidden = true;
    task.onclick = () => shortcut.click();
    shortcut.onclick = () => {
        if (win.hidden) {
            const offset = tasks.querySelectorAll('[aria-expanded=true]').length * 20;
            win.hidden = false;
            task.hidden = false;
            fit(win, desktop.clientWidth * .22 + offset, desktop.clientHeight * .06 + offset);
            task.setAttribute('aria-expanded', 'true');
            shortcut.setAttribute('aria-expanded', 'true');
        }
        activate(win);
        win.focus();
    };
    win.onpointerdown = () => activate(win);
    win.onfocusin = () => activate(win);
    win.querySelector('.close').onclick = () => {
        win.hidden = true;
        if (shortcut.hidden) task.hidden = true;
        win.querySelectorAll('video').forEach(video => video.pause());
        task.setAttribute('aria-expanded', 'false');
        task.setAttribute('aria-pressed', 'false');
        shortcut.setAttribute('aria-expanded', 'false');
        const next = [...desktop.querySelectorAll('.window:not([hidden])')].sort((a,b) => b.style.zIndex - a.style.zIndex)[0];
        if (next) next.focus();
        else shortcut.focus();
    };
    bar.onpointerdown = event => {
        if (event.button !== 0 || event.target.closest('button') || matchMedia('(max-width:600px)').matches) return;
        const dx = event.clientX - win.offsetLeft;
        const dy = event.clientY - win.offsetTop;
        bar.setPointerCapture(event.pointerId);
        bar.onpointermove = move => fit(win, move.clientX - dx, move.clientY - dy);
        bar.onlostpointercapture = () => { bar.onpointermove = null; };
    };
}
window.addEventListener('resize', () => {
    for (const win of desktop.querySelectorAll('.window:not([hidden])')) fit(win, win.offsetLeft, win.offsetTop);
});

const projectFolder = document.querySelector('#projects .sheet');
const projectGrid = projectFolder.querySelector('.project-grid');
projectFolder.addEventListener('click', event => {
    const icon = event.target.closest('[data-detail]');
    if (icon) {
        const detail = document.getElementById(icon.dataset.detail);
        projectGrid.hidden = true;
        detail.hidden = false;
        projectFolder.scrollTop = 0;
        detail.querySelector('h2').focus();
    }
    if (event.target.closest('.project-back')) {
        const detail = event.target.closest('.project-detail');
        detail.querySelectorAll('video').forEach(video => video.pause());
        detail.hidden = true;
        projectGrid.hidden = false;
        projectGrid.querySelector('[data-detail="' + detail.id + '"]').focus();
    }
});

document.querySelector('#about-portrait').addEventListener('click', () => {
    document.querySelector('.shortcut[data-open="portrait"]').click();
});


const artViewer = document.querySelector('#art-viewer');
const preview = document.querySelector('#art-preview');
const artLauncher = document.querySelector('[data-open="art-viewer"]');
let lastArtwork;
for (const img of projectFolder.querySelectorAll('.project-detail img')) {
    const title = img.closest('figure')?.querySelector('figcaption')?.textContent || img.alt;
    const link = img.closest('a');
    const control = link || document.createElement('button');
    if (!link) {
        img.before(control);
        control.append(img);
    }
    control.classList.add('open-art');
    control.setAttribute('aria-label', 'Enlarge ' + title);
    control.setAttribute('aria-haspopup', 'dialog');
    control.addEventListener('click', event => {
        if (link && (event.ctrlKey || event.metaKey || event.shiftKey)) return;
        event.preventDefault();
        lastArtwork = control;
        document.querySelector('#art-title').textContent = img.id === 'comic-page' ? img.alt : title;
        preview.alt = img.alt || title;
        preview.classList.toggle('pixel-art', !!img.closest('.pixel'));
        preview.src = img.src;
        artLauncher.click();
    });
}
const closeArt = artViewer.querySelector('.close');
closeArt.addEventListener('click', () => {
    preview.removeAttribute('src');
    if (lastArtwork?.getClientRects().length) lastArtwork.focus({preventScroll:true});
});
artViewer.addEventListener('keydown', event => {
    if (event.key === 'Escape') closeArt.click();
});

const comicPage = document.querySelector('#comic-page');
const storySelect = document.querySelector('#comic-story');
const comicControls = document.querySelector('.comic-controls');
const stories = {
    wizard: Array.from({length:10}, (_,i) => i+1),
    thief: ['1-1','1-2','1-3', ...Array.from({length:12}, (_,i) => i+2)]
};
let currentPanel = 0;
function showPanel(index) {
    const story = storySelect.value;
    const panels = stories[story];
    currentPanel = Math.max(0, Math.min(index, panels.length-1));
    comicPage.src = 'Projects/Superposition/' + story + '-' + panels[currentPanel] + '.jpg';
    comicPage.alt = storySelect.selectedOptions[0].text + ', panel ' + (currentPanel+1);
    comicPage.parentElement.setAttribute('aria-label','Enlarge ' + comicPage.alt);
    document.querySelector('#comic-count').textContent = (currentPanel+1) + ' / ' + panels.length;
    comicControls.querySelector('[data-page="-1"]').disabled = currentPanel === 0;
    comicControls.querySelector('[data-page="1"]').disabled = currentPanel === panels.length-1;
}
storySelect.addEventListener('change', () => showPanel(0));
for (const button of comicControls.querySelectorAll('[data-page]')) {
    button.addEventListener('click', () => showPanel(currentPanel + Number(button.dataset.page)));
}
showPanel(0);

const comicVideos = document.querySelectorAll('#detail-comic video');
for (const video of comicVideos) {
    video.addEventListener('play', () => {
        for (const other of comicVideos) if (other !== video) other.pause();
    });
}
