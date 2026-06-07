let currentTool = 'select'; 
let isDrawing = false;
let currentElement = null;  
let startPoint = { x: 0, y: 0 };
let selectedElementId = null; 

let canvas;
let lineToolBtn;
let selectToolBtn;
let circleToolBtn;
let deleteBtn; 


window.addEventListener('DOMContentLoaded', () => {
    canvas = document.getElementById('sketch-canvas');
    lineToolBtn = document.getElementById('line-tool-btn');
    selectToolBtn = document.getElementById('select-tool-btn');
    circleToolBtn = document.getElementById('circle-tool-btn');
    deleteBtn = document.getElementById('delete-btn'); 

    if (lineToolBtn) lineToolBtn.addEventListener('click', () => setTool('line'));
    if (selectToolBtn) selectToolBtn.addEventListener('click', () => setTool('select'));
    if (circleToolBtn) circleToolBtn.addEventListener('click', () => setTool('circle'));
    if (deleteBtn) deleteBtn.addEventListener('click', deleteSelectedElement);

    initCanvasEvents();
    updateButtonStyles();
});


window.addEventListener('keydown', (event) => {
    if (event.target.tagName === 'INPUT' || event.target.tagName === 'TEXTAREA') return;

    const key = event.key.toLowerCase();
    
    if (key === 'l') {
        event.preventDefault(); 
        setTool('line');     
    } else if (key === 'v') {
        event.preventDefault();
        setTool('select');
    } else if (key === 'c') {
        event.preventDefault();
        setTool('circle'); 
    } 
    else if (event.key === 'Delete' || event.key === 'Backspace') {
        event.preventDefault();
        deleteSelectedElement(); 
    }
});


function setTool(toolName) {
    currentTool = toolName;
    
    if (currentTool !== 'select') {
        removeSelectionHighlight();
    }
    
    if (canvas) {
        canvas.style.cursor = currentTool === 'select' ? 'default' : 'crosshair';
    }
    updateButtonStyles();
}

function updateButtonStyles() {
    if (!lineToolBtn || !selectToolBtn || !circleToolBtn) return;

    lineToolBtn.style.backgroundColor = '';
    selectToolBtn.style.backgroundColor = '';
    circleToolBtn.style.backgroundColor = '';

    if (currentTool === 'line') lineToolBtn.style.backgroundColor = 'rgb(83, 82, 84)';
    else if (currentTool === 'select') selectToolBtn.style.backgroundColor = 'rgb(83, 82, 84)';
    else if (currentTool === 'circle') circleToolBtn.style.backgroundColor = 'rgb(83, 82, 84)';
}

function initCanvasEvents() {
    if (!canvas) return;
    canvas.addEventListener('mousedown', handleMouseDown);
    canvas.addEventListener('mousemove', handleMouseMove);
    canvas.addEventListener('mouseup', handleMouseUp);
    canvas.addEventListener('click', handleCanvasClick);
}


function handleMouseDown(event) {
    if (currentTool === 'select') return;

    isDrawing = true;
    startPoint = getMouseCoordinates(event);

    const picker = document.getElementById('line-color-picker');
    const selectedColor = picker ? picker.value : '#333333';
    const elementId = 'elem_' + Date.now(); 

    if (currentTool === 'line') {
        currentElement = document.createElementNS('http://www.w3.org/2000/svg', 'line');
        currentElement.setAttribute('x1', startPoint.x);
        currentElement.setAttribute('y1', startPoint.y);
        currentElement.setAttribute('x2', startPoint.x); 
        currentElement.setAttribute('y2', startPoint.y);
        currentElement.setAttribute('stroke', selectedColor);
        currentElement.setAttribute('stroke-width', '5');
        currentElement.setAttribute('stroke-linecap', 'round');
    } 
    else if (currentTool === 'circle') {
        currentElement = document.createElementNS('http://www.w3.org/2000/svg', 'circle');
        currentElement.setAttribute('cx', startPoint.x);
        currentElement.setAttribute('cy', startPoint.y);
        currentElement.setAttribute('r', '0'); 
        currentElement.setAttribute('fill', 'none'); 
        currentElement.setAttribute('stroke', selectedColor);
        currentElement.setAttribute('stroke-width', '5');
    }

    if (currentElement) {
        currentElement.setAttribute('id', elementId);
        currentElement.setAttribute('class', 'selectable-element');
        canvas.appendChild(currentElement);
    }
}

function handleMouseMove(event) {
    if (!isDrawing || !currentElement) return;

    const currentPoint = getMouseCoordinates(event);

    if (currentTool === 'line') {
        currentElement.setAttribute('x2', currentPoint.x);
        currentElement.setAttribute('y2', currentPoint.y);
    } 
    else if (currentTool === 'circle') {
        const dx = currentPoint.x - startPoint.x;
        const dy = currentPoint.y - startPoint.y;
        const radius = Math.sqrt(dx * dx + dy * dy); 
        currentElement.setAttribute('r', radius);
    }
}

function handleMouseUp() {
    if (isDrawing) {
        isDrawing = false;
        currentElement = null; 
    }
}


function handleCanvasClick(event) {
    if (currentTool !== 'select') return;

    const clickedElement = event.target.closest('.selectable-element');

    if (clickedElement) {
        selectedElementId = clickedElement.getAttribute('id');
        applySelectionHighlight(clickedElement);
        window.focus(); 
    } else {
        removeSelectionHighlight();
    }
}

function applySelectionHighlight(element) {
    removeSelectionHighlight();

    const tagName = element.tagName.toLowerCase();
    let highlight;

    if (tagName === 'line') {
        highlight = document.createElementNS('http://www.w3.org/2000/svg', 'line');
        highlight.setAttribute('x1', element.getAttribute('x1'));
        highlight.setAttribute('y1', element.getAttribute('y1'));
        highlight.setAttribute('x2', element.getAttribute('x2'));
        highlight.setAttribute('y2', element.getAttribute('y2'));
        highlight.setAttribute('stroke-linecap', 'round');
    } 
    else if (tagName === 'circle') {
        highlight = document.createElementNS('http://www.w3.org/2000/svg', 'circle');
        highlight.setAttribute('cx', element.getAttribute('cx'));
        highlight.setAttribute('cy', element.getAttribute('cy'));
        highlight.setAttribute('r', element.getAttribute('r'));
        highlight.setAttribute('fill', 'none');
    }

    if (highlight) {
        highlight.setAttribute('id', 'selection-overlay');
        highlight.setAttribute('stroke', '#0078d7'); 
        highlight.setAttribute('stroke-width', parseInt(element.getAttribute('stroke-width')) + 4);
        highlight.setAttribute('opacity', '0.5');
        highlight.style.pointerEvents = 'none'; 
        canvas.appendChild(highlight);
    }
}

function removeSelectionHighlight() {
    selectedElementId = null;
    const oldOverlay = document.getElementById('selection-overlay');
    if (oldOverlay) oldOverlay.remove();
}


function deleteSelectedElement() {
    if (!selectedElementId) return;

    const elementToDelete = document.getElementById(selectedElementId);
    if (elementToDelete) {
        elementToDelete.remove(); 
    }
    removeSelectionHighlight(); 
}

function getMouseCoordinates(event) {
    const rect = canvas.getBoundingClientRect();
    return {
        x: event.clientX - rect.left,
        y: event.clientY - rect.top
    };
}