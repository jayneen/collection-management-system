$(function () {
    const type = new URLSearchParams(location.search).get('type');
    const cfg = ENTITIES[type];
    if (!cfg) { $('body').text('Unknown type: ' + type); return; }

    document.title = 'View ' + cfg.title;
    $('#pageTitle').text('View All ' + cfg.title);
    $('#search').attr('placeholder', `Search ${cfg.title.toLowerCase()}...`);

    // Header row from config
    const $head = $('<tr>');
    cfg.columns.forEach(c => $head.append($('<th>').text(c.label)));
    $('#tbl thead').empty().append($head);

    let rows = [];

    function render(filter) {
        const f = (filter || '').toLowerCase();
        const $body = $('#tbl tbody').empty();

        rows.filter(r => !f || String(r[cfg.searchKey]).toLowerCase().includes(f))
            .forEach(r => {
                const $tr = $('<tr class="clickable-row">').attr('data-href', cfg.viewUrl(r));
                cfg.columns.forEach(c => $tr.append($('<td>').text(c.value(r))));
                $body.append($tr);
            });
    }

    function load() {
        $.getJSON(cfg.endpoint)
            .done(data => { rows = data; render($('#search').val()); })
            .fail(xhr => console.error('Failed to load:', xhr.status, xhr.responseText));
    }


    load();

    $(document).on('input', '#search', function () { render(this.value); });

    $(document).on('click', '.clickable-row', function () {
        if (window.getSelection().toString()) return;   // lets people select text without navigating
        location.href = $(this).data('href');
    });
});