$(document).on('click', '#quitBtn', function () {
    window.close();
});

$(document).on('click', '#viewBtn', function () {
    window.location.href = 'list.html?type=games';
});

$(document).on('click', '#updateBtn', async function () {
    const $msg = $('#updateMsg').text('Checking for updates...');
    try {
        const info = await window.appApi.checkForUpdates();
        if (!info.available) {
            $msg.text(`You're up to date (version ${info.current}).`);
            setTimeout(() => $msg.text(''), 1000);
            return;
        }
        if (confirm(`Version ${info.version} is available. Install now? The app will restart and your data is kept.`)) {
            $msg.text('Downloading update...');
            await window.appApi.installUpdate();   // the app quits and relaunches itself
        } else {
            $msg.text('Update cancelled.');
            setTimeout(() => $msg.text(''), 1000);
        }
    } catch (err) {
        $msg.text('Update failed: ' + err.message);
    }
});