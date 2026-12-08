/** 
 * menu button handlers 
 */

// Quit button closes the app
$(document).on('click', '#quitBtn', function () {
    window.close();
});

// View button navigates to the games list page
$(document).on('click', '#viewBtn', function () {
    window.location.href = 'list.html?type=games';
});

// Update button checks for updates and installs if confirmed
// does not freeze due to "async" and "await"
$(document).on('click', '#updateBtn', async function () {
    // sets msg text and keeps reference
    const $msg = $('#updateMsg').text('Checking for updates...');
    try {
        // uses contextBridge from update.js through main
        const info = await window.appApi.checkForUpdates();
        // if no update is available, show message and clear after 1 second
        if (!info.available) {
            $msg.text(`You're up to date (version ${info.current}).`);
            setTimeout(() => $msg.text(''), 1000);
            return;
        }
        // if update is available, ask user to confirm installation
        if (confirm(`Version ${info.version} is available. Install now? The app will restart and your data is kept.`)) {
            $msg.text('Downloading update...');
            // uses installUpdate from update.js
            await window.appApi.installUpdate();   // the app quits and relaunches itself
        } else {
            // if user cancels, show message and clear after 1 second
            $msg.text('Update cancelled.');
            setTimeout(() => $msg.text(''), 1000);
        }
    } catch (err) {
        $msg.text('Update failed: ' + err.message);
    }
});