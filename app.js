const canvas = document.getElementById('canvas');
const connections = document.getElementById('connections');
const nodeTemplate = document.getElementById('node-template');

const titleInput = document.getElementById('title-input');
const notesInput = document.getElementById('notes-input');
const colorInput = document.getElementById('color-input');
const mapTitleInput = document.getElementById('map-title-input');
const mapTitleDisplay = document.getElementById('map-title');
const workspace = document.getElementById('workspace');

const addChildBtn = document.getElementById('add-child-btn');
const addSiblingBtn = document.getElementById('add-sibling-btn');
const deleteBtn = document.getElementById('delete-btn');
const centerBtn = document.getElementById('center-btn');
const exportBtn = document.getElementById('export-btn');
const importInput = document.getElementById('import-input');

const H_SPACING = 260;
const V_SPACING = 140;
const ROOT_X = 780;
const ROOT_Y = 520;

const defaultMap = {
  title: 'Product launch plan',
  rootId: 'root',
  nodes: {
    root: { id: 'root', parentId: null, title: 'Launch strategy', notes: 'Define the core story and align every team.', color: '#7c3aed', side: 'center' },
    research: { id: 'research', parentId: 'root', title: 'Customer research', notes: 'Interviews, market sizing, and segmentation.', color: '#2563eb', side: 'left' },
    product: { id: 'product', parentId: 'root', title: 'Product readiness', notes: 'Finalize onboarding, pricing, and roadmap scope.', color: '#7c3aed', side: 'right' },
    messaging: { id: 'messaging', parentId: 'root', title: 'Messaging', notes: 'Positioning, launch page copy, and sales scripts.', color: '#ec4899', side: 'right' },
    campaign: { id: 'campaign', parentId: 'root', title: 'Launch campaign', notes: 'Coordinate lifecycle emails, events, and PR.', color: '#14b8a6', side: 'left' },
    qa: { id: 'qa', parentId: 'product', title: 'QA checklist', notes: 'Regression pass and analytics validation.', color: '#f59e0b', side: 'right' },
    enablement: { id: 'enablement', parentId: 'messaging', title: 'Sales enablement', notes: 'Battlecards, demos, and objection handling.', color: '#ef4444', side: 'right' },
    timeline: { id: 'timeline', parentId: 'campaign', title: 'Timeline', notes: 'Content calendar and countdown milestones.', color: '#10b981', side: 'left' },
  },
};

let mapState = structuredClone(defaultMap);
let selectedId = mapState.rootId;

function nodeList() {
  return Object.values(mapState.nodes);
}

function childNodes(parentId) {
  return nodeList().filter((node) => node.parentId === parentId);
}

function descendants(id) {
  return childNodes(id).flatMap((child) => [child.id, ...descendants(child.id)]);
}

function generateId(prefix = 'topic') {
  return `${prefix}-${crypto.randomUUID().slice(0, 8)}`;
}

function computeLayout() {
  const positions = {};
  positions[mapState.rootId] = { x: ROOT_X, y: ROOT_Y };

  const rootChildren = childNodes(mapState.rootId);
  ['left', 'right'].forEach((side) => {
    const branch = rootChildren.filter((node) => node.side === side);
    layoutColumn(branch, mapState.rootId, 1, side, positions);
  });

  return positions;
}

function layoutColumn(nodes, parentId, depth, side, positions) {
  if (!nodes.length) {
    return;
  }

  const parentPosition = positions[parentId];
  const totalSpan = (nodes.length - 1) * V_SPACING;
  let currentY = parentPosition.y - totalSpan / 2;

  nodes.forEach((node) => {
    const xDirection = side === 'left' ? -1 : 1;
    positions[node.id] = {
      x: parentPosition.x + xDirection * H_SPACING,
      y: currentY,
    };

    const children = childNodes(node.id).map((child) => ({ ...child, side }));
    layoutColumn(children, node.id, depth + 1, side, positions);
    currentY += V_SPACING;
  });
}

function render() {
  const positions = computeLayout();
  canvas.innerHTML = '';
  connections.innerHTML = '';

  nodeList().forEach((node) => {
    const fragment = nodeTemplate.content.cloneNode(true);
    const element = fragment.querySelector('.topic-node');
    const heading = fragment.querySelector('h3');
    const paragraph = fragment.querySelector('p');

    heading.textContent = node.title;
    paragraph.textContent = node.notes || 'No notes yet.';

    element.dataset.id = node.id;
    element.style.left = `${positions[node.id].x}px`;
    element.style.top = `${positions[node.id].y}px`;
    element.style.setProperty('--node-color', node.color);

    if (node.id === selectedId) {
      element.classList.add('selected');
    }

    element.addEventListener('click', () => selectNode(node.id));
    element.addEventListener('focus', () => selectNode(node.id));

    canvas.appendChild(fragment);
  });

  nodeList().forEach((node) => {
    if (!node.parentId) {
      return;
    }

    const parentPos = positions[node.parentId];
    const nodePos = positions[node.id];
    const path = document.createElementNS('http://www.w3.org/2000/svg', 'path');

    const isLeft = nodePos.x < parentPos.x;
    const startX = parentPos.x + (isLeft ? 8 : 220);
    const startY = parentPos.y + 42;
    const endX = nodePos.x + (isLeft ? 220 : 8);
    const endY = nodePos.y + 42;
    const curve = Math.abs(endX - startX) * 0.45;

    path.setAttribute('d', `M ${startX} ${startY} C ${startX + (isLeft ? -curve : curve)} ${startY}, ${endX + (isLeft ? curve : -curve)} ${endY}, ${endX} ${endY}`);
    path.setAttribute('class', 'connection');
    path.setAttribute('stroke', mapState.nodes[node.parentId].color || '#7c3aed');
    connections.appendChild(path);
  });

  syncInspector();
}

function syncInspector() {
  const node = mapState.nodes[selectedId];
  titleInput.value = node.title;
  notesInput.value = node.notes;
  colorInput.value = node.color;
  mapTitleInput.value = mapState.title;
  mapTitleDisplay.textContent = mapState.title;
}

function selectNode(nodeId) {
  selectedId = nodeId;
  render();
}

function addChild() {
  const parent = mapState.nodes[selectedId];
  const id = generateId();
  const siblingCount = childNodes(parent.id).length;
  const inheritedSide = parent.parentId ? parent.side : siblingCount % 2 === 0 ? 'right' : 'left';

  mapState.nodes[id] = {
    id,
    parentId: parent.id,
    title: 'New topic',
    notes: 'Capture the supporting idea here.',
    color: parent.color,
    side: inheritedSide,
  };

  selectedId = id;
  render();
}

function addSibling() {
  const current = mapState.nodes[selectedId];
  if (!current.parentId) {
    addChild();
    return;
  }

  const id = generateId();
  mapState.nodes[id] = {
    id,
    parentId: current.parentId,
    title: 'Sibling topic',
    notes: 'Expand the branch with another thought.',
    color: current.color,
    side: current.side,
  };
  selectedId = id;
  render();
}

function deleteNode() {
  if (selectedId === mapState.rootId) {
    return;
  }

  const toDelete = [selectedId, ...descendants(selectedId)];
  toDelete.forEach((id) => delete mapState.nodes[id]);
  selectedId = mapState.rootId;
  render();
}

function centerMap() {
  workspace.scrollTo({
    left: ROOT_X - workspace.clientWidth / 2 + 110,
    top: ROOT_Y - workspace.clientHeight / 2,
    behavior: 'smooth',
  });
}

function navigate(direction) {
  const positions = computeLayout();
  const currentPos = positions[selectedId];
  const candidates = nodeList().filter((node) => node.id !== selectedId);

  let filtered;
  if (direction === 'left') filtered = candidates.filter((node) => positions[node.id].x < currentPos.x);
  if (direction === 'right') filtered = candidates.filter((node) => positions[node.id].x > currentPos.x);
  if (direction === 'up') filtered = candidates.filter((node) => positions[node.id].y < currentPos.y);
  if (direction === 'down') filtered = candidates.filter((node) => positions[node.id].y > currentPos.y);

  if (!filtered?.length) {
    return;
  }

  filtered.sort((a, b) => {
    const aPos = positions[a.id];
    const bPos = positions[b.id];
    const aDistance = Math.hypot(aPos.x - currentPos.x, aPos.y - currentPos.y);
    const bDistance = Math.hypot(bPos.x - currentPos.x, bPos.y - currentPos.y);
    return aDistance - bDistance;
  });

  selectNode(filtered[0].id);
}

function exportMap() {
  const blob = new Blob([JSON.stringify(mapState, null, 2)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = `${mapState.title.toLowerCase().replace(/\s+/g, '-') || 'mind-map'}.json`;
  link.click();
  URL.revokeObjectURL(url);
}

function importMap(file) {
  const reader = new FileReader();
  reader.onload = () => {
    try {
      const data = JSON.parse(reader.result);
      if (!data.rootId || !data.nodes || !data.nodes[data.rootId]) {
        throw new Error('Invalid map data');
      }
      mapState = data;
      selectedId = mapState.rootId;
      render();
      centerMap();
    } catch (error) {
      alert('Unable to import map JSON.');
    }
  };
  reader.readAsText(file);
}

addChildBtn.addEventListener('click', addChild);
addSiblingBtn.addEventListener('click', addSibling);
deleteBtn.addEventListener('click', deleteNode);
centerBtn.addEventListener('click', centerMap);
exportBtn.addEventListener('click', exportMap);

mapTitleInput.addEventListener('input', (event) => {
  mapState.title = event.target.value || 'Untitled map';
  syncInspector();
});

titleInput.addEventListener('input', (event) => {
  mapState.nodes[selectedId].title = event.target.value || 'Untitled topic';
  render();
});

notesInput.addEventListener('input', (event) => {
  mapState.nodes[selectedId].notes = event.target.value;
  render();
});

colorInput.addEventListener('input', (event) => {
  mapState.nodes[selectedId].color = event.target.value;
  render();
});

importInput.addEventListener('change', (event) => {
  const [file] = event.target.files;
  if (file) {
    importMap(file);
  }
});

document.addEventListener('keydown', (event) => {
  const target = event.target;
  const isTyping = ['INPUT', 'TEXTAREA'].includes(target.tagName);
  if (event.key === 'Tab') {
    event.preventDefault();
    addChild();
    return;
  }

  if (event.key === 'Enter' && !isTyping) {
    event.preventDefault();
    addSibling();
    return;
  }

  if (event.key === 'Delete' && !isTyping) {
    deleteNode();
    return;
  }

  const arrows = {
    ArrowLeft: 'left',
    ArrowRight: 'right',
    ArrowUp: 'up',
    ArrowDown: 'down',
  };

  if (!isTyping && arrows[event.key]) {
    event.preventDefault();
    navigate(arrows[event.key]);
  }
});

render();
centerMap();
