var isSafari = false;
// if safari but not chrome
if (navigator.userAgent.toLowerCase().indexOf("safari") != -1) {
	if (navigator.userAgent.toLowerCase().indexOf("chrome") == -1) {
		isSafari = true;
	}
}

/*
// Campaign scripts for tracking pixels and wrappers
var campaignVars = {};
campaignVars.prefix = '';
function setStaticPrefix(prefix) {
    // All uses of the prefix provide their own initial "/"
    if (prefix.charAt(prefix.length-1) == '/') {
        prefix = prefix.substr(0, prefix.length-1);
    }
    campaignVars.prefix = prefix;
}
*/

/*
// when tutorial completed (pass login name for transaction ID) we removed the tutorial
function tutorialCompleted(transactionID) {
	sendTrackingPixel("http://a2g-secure.com/p.ashx?a=16442&e=992&t=poptropica");
}*/

// Client 1x1 pixel tracking for games and specialized ads that can't do their own tracking
// Can't call getURL on these directly from Flash due to security.
// Argument is full URL of a 1x1 image.  The image is never displayed, just loaded.
// This is not used. sendTrackingPixels is used for all cases now.
function sendTrackingPixel(URLtoTrigger) {
	if (!window.dcpix) window.dcpix = new Array();
	var i = window.dcpix.length;
	window.dcpix[i] = new Image();
	window.dcpix[i].src = URLtoTrigger + "&popcb=" + Math.random();
}

// Sometimes we want to invoke more than one tracking pixel from the same page.
// IE 6 only performs the last getURL on a page.  Provide a way to track multiple
// pixels from a single javascript: URL.
// Argument is array of full URLs of 1x1 images.  The image is never displayed, just loaded.
function sendTrackingPixels(urls) {
	for (var i = 0; i < urls.length; i++) {
		var URLtoTrigger = urls[i];
		// if moat ad
		if (URLtoTrigger.indexOf("moatad") != -1) {
			var moatScript = document.createElement("script");
			moatScript.type = "text/javascript";
			moatScript.src = URLtoTrigger;
			document.body.appendChild(moatScript);
		} else if (URLtoTrigger.indexOf("pop://no.script?") == 0) {
			// if no script for moat
			var moatNoScript = document.createElement("noscript");
			moatNoScript.className = URLtoTrigger.substring(16);
			document.body.appendChild(moatNoScript);
		} else {
			if (!window.dcpix) window.dcpix = new Array();
			var j = window.dcpix.length;
			window.dcpix[j] = new Image();
			window.dcpix[j].src = URLtoTrigger + "&popcb=" + Math.random();
		}
	}
}

// Tracking pixel when registration is completed
function completedRegistration(transactionID) {
	var iframeElement = document.createElement("iframe");
	iframeElement.src = "https://a2g-secure.com/p.ashx?o=18794&e=991&t=" + transactionID + "&popcb=" + Math.random();
	iframeElement.width = "1";
	iframeElement.height = "1";
	iframeElement.frameborder = "0";
	document.body.appendChild(iframeElement);
	sendTrackingPixel("https://server.cpmstar.com/action.aspx?advertiserid=6625&gif=1");
	sendTrackingPixel("https://reader215.go2cloud.org/aff_l?offer_id=170");
	sendTrackingPixel("https://reader215.go2cloud.org/aff_l?offer_id=94");
	sendTrackingPixel("https://tracking.casreader215.com/aff_l?offer_id=171");
	sendTrackingPixel("https://tracking.casreader215.com/aff_l?offer_id=96");
}

// show video overlay with campaign name, video URL, locked video flag, video controls flag
function showVideoOverlay(campaignName, url, bits) {
	// get locked, controls, isAd, suppressSponsorButton booleans
	var locked = ((bits & 1) === 1);
	var controls = ((bits & 2) === 2);
	var isAd = ((bits & 4) === 4);
	var suppressSponsorButton = ((bits & 8) === 8);
	
	// show video overlay
	document.getElementById("videoOverlay").style.visibility = "visible";

	// show/hide close button based on locked
	var buttonState = "visible";
	if (locked) {
		buttonState = "hidden";
	}
	document.getElementById("video_close").style.visibility = buttonState;
	
	// show/hide progress bar based on controls
	buttonState = "visible";
	if (controls) {
		buttonState = "hidden";
	}
	document.getElementById("progress_bar").style.visibility = buttonState;

	// show/hide advertisement text based whether it is not an ad
	buttonState = "visible";
	if (!isAd) {
		buttonState = "hidden";
	}
	document.getElementById("video_ad").style.visibility = buttonState;

	// show/hide sponsor button based on suppress sponsor button
	buttonState = "visible";
	if (suppressSponsorButton) {
		buttonState = "hidden";
	}
	document.getElementById("video_sponsor").style.visibility = buttonState;
	
	// show/hide video unmute button based on safari and controls
	buttonState = "hidden";
	if ((isSafari) && (!controls)) {
		buttonState = "visible";
	}
	document.getElementById("video_unmute").style.visibility = buttonState;
	
	// get video
	var popVideo = document.getElementById("popVideo");
	
	// enable/disable controls
	popVideo.controls = controls;
	
	// mute if safari
	if (isSafari) {
		popVideo.muted = true;
	}
	
	popVideo.src = url;
	// play video
	popVideo.play();
	
	// when video completes
	popVideo.onended = function() {
		// clear time update
		popVideo.ontimeupdate = null;
		// clear source
		popVideo.src = "";
		// reset progress bar
		document.getElementById("bar").width = 0;
		// hide close button
		document.getElementById("video_close").style.visibility = "hidden";
		// hide sponsor button
		document.getElementById("video_sponsor").style.visibility = "hidden";
		// hide video bottom
		document.getElementById("video_ad").style.visibility = "hidden";
		// hide video unmute button
		document.getElementById("video_unmute").style.visibility = "hidden";
		// hide video overlay
		document.getElementById("videoOverlay").style.visibility = "hidden";
		// notify game that video has ended
		document.getElementById("haxeContent").videoComplete();
	};
	// if no controls then update our custom progress bar
	if (!controls) {
		// progress bar update
		popVideo.ontimeupdate = function() {
			document.getElementById("bar").width = popVideo.currentTime / popVideo.duration * newWidth;
		}
	} else {
		// if controls then track play/pause/seek
		popVideo.onplaying = function(){
			var seconds = popVideo.currentTime.toFixed(0);
			if (typeof(brainEventTracker) != "undefined") {
				brainEventTracker.addEvent({
					event: 'VideoPlay', campaign: campaignName, cluster: 'VideoOverlay', scene: 'Flash', choice: seconds
				});		
			}
		}
		popVideo.onpause = function() {
			var seconds = popVideo.currentTime.toFixed(0);
			if (typeof(brainEventTracker) != "undefined") {
				brainEventTracker.addEvent({
					event: 'VideoPause', campaign: campaignName, cluster: 'VideoOverlay', scene: 'Flash', choice: seconds
				});
			}
		}
		popVideo.onseeked = function() {
			var seconds = popVideo.currentTime.toFixed(0);
			if (typeof(brainEventTracker) != "undefined") {
				brainEventTracker.addEvent({
					event: 'VideoSkip', campaign: campaignName, cluster: 'VideoOverlay', scene: 'Flash', choice: seconds
				});
			}
		}
	}
}

function videoSponsor() {
	// notify game that sponsor button has been clicked
	document.getElementById("haxeContent").videoSponsor();
}

function videoClose() {
	var popVideo = document.getElementById("popVideo");
	// clear source
	popVideo.src = "";
	// clear time update
	popVideo.ontimeupdate = null;
	// reset progress bar
	document.getElementById("bar").width = 0;
	// hide close button
	document.getElementById("video_close").style.visibility = "hidden";
	// hide sponsor button
	document.getElementById("video_sponsor").style.visibility = "hidden";
	// hide video bottom panel
	document.getElementById("video_ad").style.visibility = "hidden";
	// hide video unmute button
	document.getElementById("video_unmute").style.visibility = "hidden";
	// hide video overlay
	document.getElementById("videoOverlay").style.visibility = "hidden";
	// notify game that video has been closed
	document.getElementById("haxeContent").videoClose();
}

function unmuteVideo() {
	if (isSafari) {
		var popVideo = document.getElementById("popVideo");
		popVideo.muted = false;
		document.getElementById("video_unmute").style.visibility = "hidden";
	}
}

function showQuiz(id) {
	document.getElementById("quiz").style.visibility = "visible";
	document.getElementById("quiz_close").style.visibility = "visible";
	document.getElementById("quiz_frame").src = "https://quiz.tryinteract.com/#/" + id + "/q/1?method=iframe"
}

function closeQuiz(id) {
	document.getElementById("haxeContent").closeQuiz();
	document.getElementById("quiz_close").style.visibility = "hidden";
	document.getElementById("quiz").style.visibility = "hidden";
	document.getElementById("quiz_frame").src = "";
}