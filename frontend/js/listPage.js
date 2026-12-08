/**
 * database main list page initialization and search
 */

// runs once the DOM is ready
$(function () {
    // uses URLSearchParams object to get the parameters from the current url
    // searches everything after the ? for the type parameter
    const type = new URLSearchParams(location.search).get('type');
    // finds the config in ENTITIES that corresponds to the type parameter
    const cfg = ENTITIES[type];
    if (!cfg) { $('body').text('Unknown type: ' + type); return; }

    // sets page elements based on the config
    document.title = 'View ' + cfg.title;
    $('#pageTitle').text('View All ' + cfg.title);
    // sets the suggestion text in the search box to include the type of entity being viewed
    $('#search').attr('placeholder', `Search ${cfg.title.toLowerCase()}...`);

    // creates the table label row
    const $head = $('<tr>');
    // adds a header for each column in the config
    cfg.columns.forEach(c => $head.append($('<th>').text(c.label)));
    // resets the table header and adds the new header row
    $('#tbl thead').empty().append($head);

    let rows = [];

    // displays the rows, filtered by search value if provided
    function render(filter) {
        const f = (filter || '').toLowerCase();
        const $body = $('#tbl tbody').empty();

        // for each record, display if search is empty or if it matches filter
        rows.filter(record => !f || String(record[cfg.searchKey]).toLowerCase().includes(f))
            // for each record that displays
            .forEach(record => {
                // create a new row element and set the custom attribute to the details link
                const $tr = $('<tr class="clickable-row">').attr('data-href', cfg.viewUrl(record));
                // for each column, create a cell and populate it with the record's data
                cfg.columns.forEach(c => $tr.append($('<td>').text(c.value(record))));
                $body.append($tr);
            });
    }

    // loads the records from the API and renders them
    function load() {
        // queries the API
        $.getJSON(cfg.endpoint)
            // if successful, store the records and render the table
            .done(data => { rows = data; render($('#search').val()); })
            .fail(xhr => console.error('Failed to load:', xhr.status, xhr.responseText));
    }

    // initial load of the records
    load();

    // rerenders the table on input to the search box
    $(document).on('input', '#search', function () { render(this.value); });

    // navigates to the details page when a row is clicked
    $(document).on('click', '.clickable-row', function () {
        // if text is highlighted, do not navigate. allows to select text
        if (window.getSelection().toString()) return;
        // changes url to the details link of the clicked record
        location.href = $(this).data('href');
    });
});