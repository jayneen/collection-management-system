$(function () {
    const type = new URLSearchParams(location.search).get('type');
    const entity = ENTITIES[type];
    const cfg = entity?.add;

    if (!cfg) {
        const addable = Object.keys(ENTITIES).filter(k => ENTITIES[k].add);
        $('#create-msg').text(`Unknown type: ${type}. Try: ${addable.join(', ')}`);
        return;
    }

    document.title = cfg.title;
    $('#pageTitle').text(cfg.title);
    $('#submitBtn').text(cfg.submitLabel);

    function buildForm() {
        const $fields = $('#fields').empty();
        cfg.fields.forEach(f => $fields.append(buildField(f)));
    }

    function show(kind, text) {
        $('#create-msg').empty()
            .append($('<div class="alert">').addClass('alert-' + kind).text(text));
    }

    buildForm();

    $('#create-form').on('submit', function (e) {
        e.preventDefault();

        const data = {};
        cfg.fields.forEach(f => {
            const value = readField(f);
            data[f.name] = cfg.arrays && !Array.isArray(value) ? [value] : value;
        });
        const name = $('#f_' + cfg.nameField).val();

        $.ajax({
            url: cfg.endpoint,
            method: 'POST',
            contentType: 'application/json',
            data: JSON.stringify(data)
        })
            .done(() => {
                show('success', 'A copy of ' + entity.singular + ' has been added.');
                buildForm();
                window.scrollTo({ top: 0, behavior: 'smooth' });
            })
            .fail(xhr => show('danger',
                'Error occurred: ' + (xhr.responseJSON?.Error || 'Could not reach the server')));
    });
});