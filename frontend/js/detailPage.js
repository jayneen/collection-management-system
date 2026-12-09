/**
 * individual record detail page
 */

$(function () {
    // deconstructs parameters from the current url
    const params = new URLSearchParams(location.search);
    const type = params.get('type');
    const uid = params.get('uid');
    const cfg = ENTITIES[type];


    if (!cfg || !uid) {
        $('#detailMsg').text('Missing or unknown type or uid.');
        return;
    }

    // sets page elements and loads buttons
    document.title = cfg.singular + ' Details';
    $('#detailTitle').text(cfg.singular + ' Details');
    $('#backLink').attr('href', `list.html?type=${type}`).text(`Back to All ${cfg.title}`);
    $('#editBtn').attr('href', `update.html?type=${type}&uid=${encodeURIComponent(uid)}`);
    $('#deleteBtn').on('click', function () {
        $('#delModal').modal('show');
    });

    let recordName = '';   // filled in once the record loads

    // if the record was updated and url contains saved state, show message
    if (params.get('saved')) {
        $('#detailMsg').empty().append(
            $('<div class="alert alert-info">').text(`Record has been successfully updated.`)
        );
        // removes the saved state in the url history without reloading the page
        history.replaceState(null, '', location.href.replace('&saved=1', ''));
    }

    $(document).on('click', '#confirmDel', function () {
        // sends a delete request to the backend. ex: DELETE games/12345
        $.ajax({ url: `${cfg.endpoint}/${encodeURIComponent(uid)}`, method: 'DELETE' })
            .done(() => { location.href = `list.html?type=${type}`; })
            .fail(xhr => {
                $('#delModal').modal('hide');
                $('#detailMsg').empty().append(
                    $('<div class="alert alert-warning">').text(xhr.responseJSON?.Error || 'Delete failed'));
            });
    });

    // sends request for the record on page load. ex: GET games/12345
    $.getJSON(`${cfg.endpoint}/${encodeURIComponent(uid)}`)
        // renders data if successful
        .done(function (data) {
            // handles the response being a single object or a one-item array
            const row = Array.isArray(data) ? data[0] : data;
            if (!row) { $('#detailMsg').text('Record not found.'); return; }

            // resets the table and adds a row for each field containing a label and a value
            const $body = $('#viewTable tbody').empty();
            (cfg.fields).forEach(f => {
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