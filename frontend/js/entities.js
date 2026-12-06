/**
 * configuration and fields for the different tables in the db
 * provides a list of entities and their properties
 **/

const ENTITIES = {
    // properties of physical copies of games
    games: {
        title: 'Games',
        singular: 'Game',
        endpoint: '/games', // api call
        nameKey: 'GameName',
        searchKey: 'GameName', // used for filtering in list view
        // columns for the table view
        columns: [
            { label: 'UID', value: r => r.UID },
            { label: 'Game Name', value: r => r.GameName },
            { label: 'Region', value: r => r.Region },
            { label: 'Condition', value: r => [r.Condition, r.SealOrCIB === 'Neither' ? '' : r.SealOrCIB].filter(Boolean).join(' ') },
            { label: 'Notes', value: r => r.Notes ?? '' }
        ],
        // fields for the detail view and forms
        fields: [
            { label: 'UID', value: r => r.UID },
            { label: 'Game Name', value: r => r.GameName },
            { label: 'Rating', value: r => r.Rating },
            { label: 'Region', value: r => r.Region },
            { label: 'Console Model', value: r => r.ModelName },
            { label: 'Series', value: r => r.Series },
            { label: 'Peripheral', value: r => r.PeripheralName },
            { label: 'Genres', value: r => r.Genres },
            { label: 'Condition', value: r => [r.Condition, r.SealOrCIB === 'Neither' ? '' : r.SealOrCIB].filter(Boolean).join(' ') },
            { label: 'Notes', value: r => r.Notes ?? '' }
        ],
        // updateable physical details
        updateFields: [
            { name: 'condition', label: 'Condition', type: 'select', optionsUrl: '/options/conditions', key: 'Condition' },
            { name: 'sealOrCIB', label: 'Seal or CIB', type: 'select', optionsUrl: '/options/sealorcibs', key: 'SealOrCIB' },
            { name: 'notes', label: 'Notes', type: 'textarea', key: 'Notes' }],
        // url for the detail view of a game
        viewUrl: r => `detail.html?type=games&uid=${encodeURIComponent(r.UID)}`
    },
    // properties of physical consoles
    consoles: {
        title: 'Consoles',
        singular: 'Console',
        endpoint: '/consoles', // api call
        nameKey: 'ModelName',
        searchKey: 'ModelName', // used for filtering in list view
        // columns for the table view
        columns: [
            { label: 'UID', value: r => r.UID },
            { label: 'Model', value: r => r.ModelName },
            { label: 'Region', value: r => r.Region },
            { label: 'Condition', value: r => [r.Condition, r.SealOrCIB === 'Neither' ? '' : r.SealOrCIB].filter(Boolean).join(' ') },
            { label: 'Modded', value: r => (r.isModded ? 'Yes' : 'No') },
            { label: 'Notes', value: r => r.Notes ?? '' }
        ],
        // fields for the detail view and forms
        fields: [
            { label: 'UID', value: r => r.UID },
            { label: 'Model', value: r => r.ModelName },
            { label: 'Region', value: r => r.Region },
            { label: 'Condition', value: r => [r.Condition, r.SealOrCIB === 'Neither' ? '' : r.SealOrCIB].filter(Boolean).join(' ') },
            { label: 'Seal / CIB', value: r => r.SealOrCIB },
            { label: 'Modded', value: r => (r.isModded ? 'Yes' : 'No') },
            { label: 'Notes', value: r => r.Notes ?? '' }
        ],
        // updateable physical details
        updateFields: [
            { name: 'condition', label: 'Condition', type: 'select', optionsUrl: '/options/conditions', key: 'Condition' },
            { name: 'sealOrCIB', label: 'Seal or CIB', type: 'select', optionsUrl: '/options/sealorcibs', key: 'SealOrCIB' },
            { name: 'notes', label: 'Notes', type: 'textarea', key: 'Notes' },
            { name: 'isModded', label: 'Modded', type: 'checkbox', key: 'isModded' }],
        // url for the detail view of a console
        viewUrl: r => `detail.html?type=consoles&uid=${encodeURIComponent(r.UID)}`
    }
};