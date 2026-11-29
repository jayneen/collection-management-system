$(function () {
    const params = new URLSearchParams(location.search);
    const type = params.get('type');
    const uid = params.get('uid');
    const cfg = ENTITIES[type];


    if (!cfg || !uid) {
        $('#detailMsg').text('Missing or unknown type or uid.');
        return;
    }

    document.title = cfg.singular + ' Details';
    $('#detailTitle').text(cfg.singular + ' Details');
    $('#backLink').attr('href', `list.html?type=${type}`).text(`Back to All ${cfg.title}`);
    $('#editBtn').attr('href', `update.html?type=${type}&uid=${encodeURIComponent(uid)}`);

    let recordName = '';   // filled in once the record loads

    if (params.get('saved')) {
        $('#detailMsg').empty().append(
            $('<div class="alert alert-info">').text(`Record has been successfully updated.`)
        );
        history.replaceState(null, '', location.href.replace('&saved=1', ''));   // a refresh won't show it again
    }

    $('#deleteBtn').on('click', function () {
        $('#delModal').modal('show');
    });

    $(document).on('click', '#confirmDel', function () {
        $.ajax({ url: `${cfg.endpoint}/${encodeURIComponent(uid)}`, method: 'DELETE' })
            .done(() => { location.href = `list.html?type=${type}`; })
            .fail(xhr => {
                $('#delModal').modal('hide');
                $('#detailMsg').empty().append(
                    $('<div class="alert alert-warning">').text(xhr.responseJSON?.Error || 'Delete failed'));
            });
    });

    $.getJSON(`${cfg.endpoint}/${encodeURIComponent(uid)}`)
        .done(function (data) {
            const row = Array.isArray(data) ? data[0] : data;   // works whether the API returns one object or a one-item array
            if (!row) { $('#detailMsg').text('Record not found.'); return; }

            const $body = $('#viewTable tbody').empty();
            (cfg.fields || cfg.columns).forEach(f => {
                $body.append($('<tr>').append(
                    $('<td>').text(f.label),
                    $('<td>').text(f.value(row))
                ));
            });
        })
        .fail(function (xhr) {
            $('#detailMsg').text(xhr.responseJSON?.Error || 'Could not load this record.');
        });
});