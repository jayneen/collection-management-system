$(function () {
    const params = new URLSearchParams(location.search);
    const type = params.get('type');
    const uid = params.get('uid');
    const cfg = ENTITIES[type];

    if (!cfg || !cfg.updateFields || !uid) {
        $('#update-msg').text('Missing or unknown type or uid.');
        return;
    }

    const label = cfg.singular || cfg.title;
    document.title = `Update ${label}`;
    $('#pageTitle').text(`Update ${label} Record`);
    $('#backLink').attr('href', `detail.html?type=${type}&uid=${encodeURIComponent(uid)}`)
        .text(`Back to ${cfg.title} Entry`);

    // Build the form from the config
    const ready = [];
    cfg.updateFields.forEach(f => {
        const $group = buildField(f);
        $('#fields').append($group);
        if ($group.data('ready')) ready.push($group.data('ready'));
    });

    // Fill in the current values once the dropdown options exist
    $.when(...ready).done(function () {
        $.getJSON(`${cfg.endpoint}/${encodeURIComponent(uid)}`)
            .done(function (data) {
                const r = Array.isArray(data) ? data[0] : data;
                if (!r) { $('#update-msg').text('Record not found.'); return; }

                $('#recordName').text(r[cfg.nameKey] ?? '');
                cfg.updateFields.forEach(f => writeField(f, r[f.key]));
            })
            .fail(xhr => $('#update-msg').text(xhr.responseJSON?.Error || 'Could not load this record.'));
    });

    $('#update-form').on('submit', function (e) {
        e.preventDefault();
        const body = { uid };
        cfg.updateFields.forEach(f => { body[f.name] = readField(f); });

        $.ajax({
            url: cfg.endpoint, method: 'PUT', contentType: 'application/json',
            data: JSON.stringify(body)
        })
            .done(() => {
                location.href = `detail.html?type=${type}&uid=${encodeURIComponent(uid)}&saved=1`;
            })
            .fail(xhr => $('#update-msg')
                .text('Error occurred: ' + (xhr.responseJSON?.Error || 'Could not reach the server')));
    });
});