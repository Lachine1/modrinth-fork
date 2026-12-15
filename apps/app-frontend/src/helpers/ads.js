// This fork ships without ads: every helper is a no-op retained only so
// existing imports keep resolving. The Rust ads plugin is likewise inert
// and never creates its webview.
export async function init_ads_window() {}

let adsWindowHoldUpdate = Promise.resolve()

async function update_ads_window_hold() {
	return await adsWindowHoldUpdate
}

export async function take_ads_window_hold() {
	return await update_ads_window_hold()
}

export async function release_ads_window_hold() {
	return await update_ads_window_hold()
}

export async function hide_ads_window() {}

export async function should_show_ads_consent_popup() {
	return false
}

export async function perform_ads_consent_action() {}

export async function open_ads_consent_preferences() {}

export async function record_ads_click() {}

export async function open_ads_link() {}

export async function get_ads_debug_state() {
	return null
}
