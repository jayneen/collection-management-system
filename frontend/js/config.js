/**
 * table and data field definitions
 * returns ENTITIES, a map of entity types to their display and form definitions
 */

// helper converter for condition/sealOrCIB display text
const conditionText = r =>
    [r.Condition, r.SealOrCIB === 'Neither' ? '' : r.SealOrCIB].filter(Boolean).join(' ');

// ---------- 1. Fields ----------
// all attributes in the database with their display text and form type
// label: display text   
// key: property name in the API response
// show: custom display
// input: form control settings
const FIELDS = {
    uid: { label: 'UID', key: 'UID' },
    gameName: { label: 'Game Name', key: 'GameName', input: { type: 'select', optionsUrl: '/options/gamenames' } },
    modelName: { label: 'Model', key: 'ModelName', input: { type: 'select', optionsUrl: '/options/consoles' } },
    upc: { label: 'UPC', input: { type: 'number', placeholder: 'Enter the UPC' } },
    releaseDate: { label: 'Release Date', input: { type: 'date' } },
    rating: { label: 'Rating', key: 'Rating', input: { type: 'select', optionsUrl: '/options/ratings' } },
    series: { label: 'Series', key: 'Series', input: { type: 'multi', optionsUrl: '/options/series' } },
    genre: { label: 'Genre', key: 'Genres', input: { type: 'multi', optionsUrl: '/options/genres' } },
    consoles: { label: 'Console', input: { type: 'multi', optionsUrl: '/options/consoles' } },
    peripheral: { label: 'Peripheral', key: 'PeripheralName' },
    region: { label: 'Region', key: 'Region', input: { type: 'text', suggestions: '/options/regions', placeholder: 'Enter a region' } },
    condition: { label: 'Condition', key: 'Condition', show: conditionText, input: { type: 'select', optionsUrl: '/options/conditions' } },
    sealOrCIB: { label: 'Seal or CIB', key: 'SealOrCIB', input: { type: 'select', optionsUrl: '/options/sealorcibs' } },
    notes: { label: 'Notes', key: 'Notes', input: { type: 'textarea', placeholder: 'Enter notes here...' } },
    isModded: { label: 'Modded', key: 'isModded', show: r => (r.isModded ? 'Yes' : 'No'), input: { type: 'checkbox' } },
    consolePublisher: { label: 'Console Publisher', input: { type: 'text', suggestions: '/options/consolepublishers', placeholder: 'Enter a publisher' } }
};

// 'region' or { id: 'region', label: 'Other label', input: { placeholder: '...' } }
function resolve(list) {
    return list.map(item => {
        const { id, ...over } = typeof item === 'string' ? { id: item } : item;
        const base = FIELDS[id];
        if (!base) throw new Error(`Unknown field "${id}"`);
        // an override that sets a new type replaces the base input; otherwise it is merged
        const input = over.input?.type ? over.input : { ...base.input, ...over.input };
        return { id, ...base, ...over, input };
    });
}

const display = f => ({ label: f.label, value: f.show ?? (r => r[f.key] ?? '') });
const formField = f => ({ name: f.id, label: f.label, ...f.input });

// ---------- 2. Entities ----------
// defines the tables and all their fields
// columns: fields to show in the table view
// detail: fields to show on the detail page
// update: modifiable fields in the update form
// add: fields in add form
const ENTITY_DEFS = {
    games: {
        // physical copies of games
        title: 'Games', singular: 'Game', endpoint: '/games', nameField: 'gameName',
        columns: ['uid', 'gameName', 'region', 'condition', 'notes'],
        detail: ['uid', 'gameName', 'rating', 'region', { id: 'modelName', label: 'Console Model' },
            'series', 'peripheral', { id: 'genre', label: 'Genres' }, 'condition', 'notes'],
        update: ['condition', 'sealOrCIB', 'notes'],
        add: {
            fields: ['gameName', 'region', 'condition', 'sealOrCIB', 'notes']
        }
    },
    gameNames: {
        // the catalog of game titles
        title: 'Game Names', singular: 'Game Name', endpoint: '/games/gamenames', nameField: 'gameName',
        add: {
            arrays: true,                      // this route expects every value wrapped in an array
            fields: [{ id: 'gameName', input: { type: 'text', suggestions: '/options/gamenames', placeholder: 'Enter a game name' } },
                'upc', 'releaseDate', 'rating', 'series', 'genre', 'consoles']
        }
    },
    consoles: {
        // physical consoles
        title: 'Consoles', singular: 'Console', endpoint: '/consoles', nameField: 'modelName',
        columns: ['uid', 'modelName', 'region', 'condition', 'isModded', 'notes'],
        detail: ['uid', 'modelName', 'region', 'condition', { id: 'sealOrCIB', label: 'Seal / CIB' }, 'isModded', 'notes'],
        update: ['condition', 'sealOrCIB', 'notes', 'isModded'],
        add: {
            fields: [{ id: 'modelName', label: 'Console Model' }, 'region', 'condition', 'sealOrCIB', 'isModded']
        }
    },
    consoleModels: {
        // the catalog of console models
        title: 'Console Models', singular: 'Console Model', endpoint: '/consoles/consolemodels', nameField: 'modelName',
        add: {
            arrays: true,
            fields: [{ id: 'modelName', label: 'Model Name', input: { type: 'text', suggestions: '/options/consoles', placeholder: 'Enter a model name' } },
                'consolePublisher']
        }
    }
};

// Expand the compact definitions into the shapes the pages read.
// Only the views a table defines are built; the rest are simply absent.
const ENTITIES = Object.fromEntries(Object.entries(ENTITY_DEFS).map(([type, d]) => {
    const nameKey = FIELDS[d.nameField].key;
    const e = {
        title: d.title, singular: d.singular, endpoint: d.endpoint,
        nameKey, searchKey: nameKey,
        viewUrl: r => `detail.html?type=${type}&uid=${encodeURIComponent(r.UID)}`
    };
    if (d.columns) e.columns = resolve(d.columns).map(display);
    if (d.detail) e.fields = resolve(d.detail).map(display);
    if (d.update) e.updateFields = resolve(d.update).map(f => ({ ...formField(f), key: f.key }));
    if (d.add) {
        const a = d.add;
        e.add = {
            endpoint: d.endpoint,
            nameField: d.nameField,
            title: a.title ?? `Add a ${d.singular}`,
            submitLabel: a.submitLabel ?? `Add ${d.singular}`,
            arrays: !!a.arrays,
            fields: resolve(a.fields).map(formField)
        };
    }
    return [type, e];
}));