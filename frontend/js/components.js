/**
 * component loader. fetches html and signals when all are loaded for smooth rendering
 */

// runs when the DOM is ready
$(function () {
    // finds all elements with data-include attribute and runs once for each
    const loads = $('[data-include]').map(function () {
        const $el = $(this);
        // fetches the component url through a promise-like request from the element
        // and sets the returned html as the element's content
        return $.get($el.data('include')).done(html => $el.html(html));
        // returns the request to the map as an array element
    }).get();

    // when all load requests (passed as separate arguments) are done,
    // regardless of state, add a class to the body to signal
    // stored in window for other scripts to use
    window.componentsReady = $.when.apply($, loads).always(function () {
        $('body').addClass('components-loaded');
    });
});