/**
 * update record page initialization
 */

$(function () {
    // deconstructs parameters from the current url
    const params = new URLSearchParams(location.search);
    const type = params.get('type');
    const uid = params.get('uid');
    const cfg = ENTITIES[type];

    if (!cfg || !cfg.updateFields || !uid) {
        $('#update-msg').text('Missing or unknown type or uid.');
        return;
    }

    // sets page elements and loads button
    const label = cfg.singular || cfg.title;
    document.title = `Update ${label}`;
    $('#pageTitle').text(`Update ${label} Record`);
    $('#backLink').attr('href', `detail.html?type=${type}&uid=${encodeURIComponent(uid)}`)
        .text(`Back to ${cfg.title} Entry`);

    // Build the form from the config
    const ready = [];
    cfg.updateFields.forEach(field => {
        // returns a jQuery object using buildField() from formBuilder.js
        const $group = buildField(field);
        $('#fields').append($group);
        // checks for 'ready' flag from formBuilder.js for dropdown loads
        if ($group.data('ready')) ready.push($group.data('ready'));
    });

    // Fill in the current values once the dropdown options exist
    // spreads the array into arguments and recombines them when all are done
    $.when(...ready).done(function () {
        // request to backend. ex: GET games/12345
        $.getJSON(`${cfg.endpoint}/${encodeURIComponent(uid)}`)
            .done(function (data) {
                // handles the response being a single object or a one-item array
                const r = Array.isArray(data) ? data[0] : data;
                if (!r) { $('#update-msg').text('Record not found.'); return; }

                // display name and populate fields with existing data
                $('#recordName').text(r[cfg.nameKey]);
                cfg.updateFields.forEach(field => writeField(field, r[field.key]));
            })
            .fail(xhr => $('#update-msg').text(xhr.responseJSON?.Error
                || 'Could not load this record.'));
    });

    // handles form submission
    $('#update-form').on('submit', function (e) {
        // prevents reload
        e.preventDefault();
        // builds the request body with the updated field values 
        // using readField() from formBuilder.js
        const reqBody = {};
        cfg.updateFields.forEach(field => { reqBody[field.name] = readField(field); });

        // builds the request to the backend. ex: PUT games/12345
        $.ajax({
            url: `${cfg.endpoint}/${encodeURIComponent(uid)}`,
            method: 'PUT',
            contentType: 'application/json',
            data: JSON.stringify(reqBody)
        })
            // on success redirect to the detail page for the record 
            // with 'saved=1' in url to handle the update message
            .done(() => {
                location.href = `detail.html?type=${type}&uid=${encodeURIComponent(uid)}&saved=1`;
            })
            .fail(xhr => $('#update-msg')
                .text('Error occurred: ' + (xhr.responseJSON?.Error || 'Could not reach the server')));
    });
});